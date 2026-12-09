import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { SITE_URL } from '../../src/data/site';
import { withBase } from '../../src/i18n/routing';

const ROOT = process.cwd();
const DIST = join(ROOT, 'dist');
const ROUTES = [
  withBase('/es/'),
  withBase('/es/cursos/'),
  withBase('/es/contacto/'),
  withBase('/en/'),
  withBase('/en/courses/'),
  withBase('/en/contact/'),
];
const ICON_LINKS = [
  `href="${withBase('/favicon.ico')}"`,
  `href="${withBase('/favicon-48x48.png')}"`,
  `href="${withBase('/favicon-96x96.png')}"`,
  `href="${withBase('/favicon-192x192.png')}"`,
  `href="${withBase('/favicon-512x512.png')}"`,
  `href="${withBase('/apple-touch-icon.png')}"`,
  `href="${withBase('/site.webmanifest')}"`,
];

function filesUnder(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? filesUnder(path) : [path];
  });
}

function expectIconLinks(markup: string): void {
  for (const link of ICON_LINKS) expect(markup).toContain(link);
}

test('serves generated icons and manifest with expected HTTP media types', async ({ request }) => {
  const assets = [
    { path: withBase('/favicon.ico'), types: ['image/x-icon', 'image/vnd.microsoft.icon'] },
    { path: withBase('/favicon-48x48.png'), types: ['image/png'] },
    { path: withBase('/favicon-96x96.png'), types: ['image/png'] },
    { path: withBase('/favicon-192x192.png'), types: ['image/png'] },
    { path: withBase('/favicon-512x512.png'), types: ['image/png'] },
    { path: withBase('/apple-touch-icon.png'), types: ['image/png'] },
    {
      path: withBase('/site.webmanifest'),
      types: ['application/manifest+json', 'application/json'],
    },
  ];

  for (const asset of assets) {
    const response = await request.get(asset.path);
    expect(response.status(), asset.path).toBe(200);
    const contentType = response.headers()['content-type']?.split(';')[0] ?? '';
    expect(asset.types, `${asset.path} had unexpected type ${contentType}`).toContain(contentType);
  }
});

test('declares all stable icons at the root and on the 404 response', async ({ page, request }) => {
  const root = await request.get(withBase('/'));
  expect(root.status()).toBe(200);
  expectIconLinks(await root.text());

  const missing = await page.goto(withBase('/route-used-to-check-the-404-page/'));
  expect(missing?.status()).toBe(404);
  expectIconLinks(await page.content());
});

test('resolves every internal link under base and keeps sitemap locale alternates', async ({
  page,
  request,
}) => {
  const checked = new Set<string>();
  for (const route of ROUTES) {
    await page.goto(route);
    expectIconLinks(await page.content());
    const links = await page
      .locator('a[href^="/"]')
      .evaluateAll((anchors) => anchors.map((anchor) => (anchor as HTMLAnchorElement).href));
    for (const link of links) {
      const url = new URL(link);
      expect(
        url.pathname.startsWith(withBase('/')),
        `${route} contains unprefixed link ${url.pathname}`,
      ).toBe(true);
      if (checked.has(url.pathname)) continue;
      checked.add(url.pathname);
      const response = await request.get(url.pathname);
      expect(response.status(), `${route} links to ${url.pathname}`).toBe(200);
    }
  }

  const index = await request.get(withBase('/sitemap-index.xml'));
  expect(index.status()).toBe(200);
  const sitemap = await request.get(withBase('/sitemap-0.xml'));
  expect(sitemap.status()).toBe(200);
  const xml = await sitemap.text();
  expect(xml).toContain(`${SITE_URL}${withBase('/es/')}`);
  expect(xml).toContain('hreflang="es"');
  expect(xml).toContain('hreflang="en"');
  expect(xml).toContain('hreflang="x-default"');
});

test('keeps generated markup and bundles free of local file paths', () => {
  test.skip(!existsSync(DIST), 'Skipped when running against remote PLAYWRIGHT_ORIGIN without dist/');
  const textFiles = filesUnder(DIST).filter((path) => /\.(?:html|css|js)$/.test(path));
  expect(textFiles.length).toBeGreaterThan(0);
  for (const file of textFiles) {
    const contents = readFileSync(file, 'utf8');
    expect(contents, file).not.toMatch(/file:\/\/\/|\/home\/[^/]+\/|\/tmp\//);
    expect(contents, file).not.toMatch(/import\.meta\.url/);
  }
});

test.describe('with JavaScript disabled', () => {
  test.use({ javaScriptEnabled: false });

  test('keeps mobile navigation links visible without the menu script', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto(withBase('/es/'));
    await expect(page.locator('[data-menu-toggle]')).toBeHidden();
    await expect(page.locator('#site-menu')).toBeVisible();
    await expect(page.locator('#site-menu a')).toHaveCount(3);
    await expect(page.locator('#site-menu a').first()).toBeVisible();
  });
});
