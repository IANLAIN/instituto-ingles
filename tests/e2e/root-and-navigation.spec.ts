import { expect, test } from '@playwright/test';
import { withBase } from '../../src/i18n/routing';

test('operates the mobile menu with Escape and switches language preserving section', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto(withBase('/es/'));
  const toggle = page.locator('[data-menu-toggle]');
  await expect(toggle).toBeVisible();
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');

  await toggle.click();
  await page.locator(`#site-menu a[href="${withBase('/es/cursos/')}"]`).click();
  await expect(page).toHaveURL(new RegExp(`${withBase('/es/cursos/')}$`));
  await page.locator('a[data-locale-link="en"]').click();
  await expect(page).toHaveURL(new RegExp(`${withBase('/en/courses/')}$`));
  expect(await page.evaluate(() => window.localStorage.getItem('preferred-locale'))).toBe('en');
});

test('serves root icons, detects locale and renders 404, sitemap and robots under base', async ({
  browser,
  request,
}) => {
  const enContext = await browser.newContext({ locale: 'en-US' });
  const enPage = await enContext.newPage();
  await enPage.goto(withBase('/'));
  await expect(enPage).toHaveURL(new RegExp(`${withBase('/en/')}$`));
  await enPage.evaluate(() => window.localStorage.setItem('preferred-locale', 'es'));
  await enPage.goto(withBase('/'));
  await expect(enPage).toHaveURL(new RegExp(`${withBase('/es/')}$`));
  await enContext.close();

  const noJsContext = await browser.newContext({ javaScriptEnabled: false });
  const rootPage = await noJsContext.newPage();
  await rootPage.goto(withBase('/'));
  await expect(rootPage).toHaveTitle('Instituto de Inglés | Inicio');
  await expect(rootPage.locator(`link[rel="icon"][href="${withBase('/favicon.ico')}"]`)).toHaveCount(1);
  const rootSchemas = await rootPage
    .locator('script[type="application/ld+json"]')
    .evaluateAll((els) =>
      els.map((el) => (JSON.parse(el.textContent ?? '{}') as { '@type': string })['@type']),
    );
  expect(rootSchemas).toEqual(['WebSite', 'EducationalOrganization']);

  const notFoundRes = await rootPage.goto(withBase('/non-existent-route/'));
  expect(notFoundRes?.status()).toBe(404);
  await expect(rootPage).toHaveTitle('Instituto de Inglés | Página no encontrada');
  await noJsContext.close();

  for (const asset of [
    withBase('/favicon.ico'),
    withBase('/favicon-48x48.png'),
    withBase('/favicon-96x96.png'),
    withBase('/favicon-192x192.png'),
    withBase('/favicon-512x512.png'),
    withBase('/apple-touch-icon.png'),
    withBase('/site.webmanifest'),
    withBase('/sitemap-index.xml'),
  ]) {
    expect((await request.get(asset)).status(), `${asset} did not return 200`).toBe(200);
  }
  const robots = await (await request.get(withBase('/robots.txt'))).text();
  expect(robots).toContain(`Allow: ${withBase('/')}`);
  expect(robots).not.toContain('Disallow:');
});
