import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';

const ROOT = process.cwd();
const DIST = join(ROOT, 'dist');
const ROUTES = ['/es/', '/es/cursos/', '/es/contacto/', '/en/', '/en/courses/', '/en/contact/'];
const ICON_LINKS = [
  'href="/favicon.ico"',
  'href="/favicon-48x48.png"',
  'href="/favicon-96x96.png"',
  'href="/favicon-192x192.png"',
  'href="/favicon-512x512.png"',
  'href="/apple-touch-icon.png"',
  'href="/site.webmanifest"',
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
    { path: '/favicon.ico', type: 'image/x-icon' },
    { path: '/favicon-48x48.png', type: 'image/png' },
    { path: '/favicon-96x96.png', type: 'image/png' },
    { path: '/favicon-192x192.png', type: 'image/png' },
    { path: '/favicon-512x512.png', type: 'image/png' },
    { path: '/apple-touch-icon.png', type: 'image/png' },
    { path: '/site.webmanifest', type: 'application/manifest+json' },
  ];

  for (const asset of assets) {
    const response = await request.get(asset.path);
    expect(response.status(), asset.path).toBe(200);
    expect(response.headers()['content-type']?.split(';')[0], asset.path).toBe(asset.type);
  }
});

test('declares all stable icons at the root and on the 404 response', async ({ page, request }) => {
  const root = await request.get('/');
  expect(root.status()).toBe(200);
  expectIconLinks(await root.text());

  const missing = await page.goto('/route-used-to-check-the-404-page/');
  expect(missing?.status()).toBe(404);
  expectIconLinks(await page.content());
});

test('resolves every internal link and keeps sitemap locale alternates', async ({ page, request }) => {
  const checked = new Set<string>();
  for (const route of ROUTES) {
    await page.goto(route);
    expectIconLinks(await page.content());
    const links = await page
      .locator('a[href^="/"]')
      .evaluateAll((anchors) => anchors.map((anchor) => (anchor as HTMLAnchorElement).href));
    for (const link of links) {
      const url = new URL(link);
      if (checked.has(url.pathname)) continue;
      checked.add(url.pathname);
      const response = await request.get(url.pathname);
      expect(response.status(), `${route} links to ${url.pathname}`).toBe(200);
    }
  }

  const index = await request.get('/sitemap-index.xml');
  expect(index.status()).toBe(200);
  const sitemap = await request.get('/sitemap-0.xml');
  expect(sitemap.status()).toBe(200);
  const xml = await sitemap.text();
  expect(xml).toContain('hreflang="es"');
  expect(xml).toContain('hreflang="en"');
  expect(xml).toContain('hreflang="x-default"');
});

test('keeps generated markup and bundles free of local file paths', () => {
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
    await page.goto('/es/');
    await expect(page.locator('[data-menu-toggle]')).toBeHidden();
    await expect(page.locator('#site-menu')).toBeVisible();
    await expect(page.locator('#site-menu a')).toHaveCount(3);
    await expect(page.locator('#site-menu a').first()).toBeVisible();
  });
});
