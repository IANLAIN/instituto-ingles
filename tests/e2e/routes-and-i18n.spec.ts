import { expect, test, type Page } from '@playwright/test';

const ALL_ROUTES = [
  { path: '/es/', lang: 'es', h1: 'Instituto de Inglés' },
  { path: '/es/cursos/', lang: 'es', h1: 'Cursos' },
  { path: '/es/contacto/', lang: 'es', h1: 'Contacto' },
  { path: '/en/', lang: 'en', h1: 'Instituto de Inglés' },
  { path: '/en/courses/', lang: 'en', h1: 'Courses' },
  { path: '/en/contact/', lang: 'en', h1: 'Contact' },
] as const;

function trackConsoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));
  return errors;
}

test.describe('routes, navigation, SEO and i18n behavior', () => {
  for (const route of ALL_ROUTES) {
    test(`renders ${route.path} with SEO metadata, images and zero console errors`, async ({ page }) => {
      const errors = trackConsoleErrors(page);
      const response = await page.goto(route.path);
      expect(response?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', route.lang);
      await expect(page.locator('h1')).toHaveText(route.h1);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        `https://example.com${route.path}`,
      );
      await expect(page.locator('link[rel="alternate"][hreflang="es"]')).toHaveCount(1);
      await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveCount(1);
      await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
        'href',
        'https://example.com/',
      );

      const jsonLd = await page.locator('script[type="application/ld+json"]').textContent();
      expect(JSON.parse(jsonLd ?? '{}')['@type']).toBe('EducationalOrganization');

      const brokenImages = await page
        .locator('img')
        .evaluateAll((imgs) =>
          imgs
            .filter(
              (img) =>
                !(img as HTMLImageElement).complete || (img as HTMLImageElement).naturalWidth === 0,
            )
            .map((img) => img.getAttribute('src')),
        );
      expect(brokenImages).toEqual([]);
      expect(errors).toEqual([]);
    });
  }

  test('navigates across sections, operates mobile menu with Escape and switches language preserving section', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/es/');

    const toggle = page.locator('[data-menu-toggle]');
    await expect(toggle).toBeVisible();
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');

    await toggle.click();
    await page.locator('#site-menu a[href="/es/cursos/"]').click();
    await expect(page).toHaveURL(/\/es\/cursos\/$/);

    await page.locator('a[data-locale-link="en"]').click();
    await expect(page).toHaveURL(/\/en\/courses\/$/);
    const stored = await page.evaluate(() => window.localStorage.getItem('preferred-locale'));
    expect(stored).toBe('en');
  });

  test('detects device language on /, respects stored manual preference and never redirects localized URLs', async ({
    browser,
  }) => {
    const enContext = await browser.newContext({ locale: 'en-US' });
    const enPage = await enContext.newPage();
    await enPage.goto('/');
    await expect(enPage).toHaveURL(/\/en\/$/);

    // Direct entry to a Spanish route from an English device must NOT redirect.
    await enPage.goto('/es/contacto/');
    await expect(enPage).toHaveURL(/\/es\/contacto\/$/);

    // Stored manual preference wins over device language.
    await enPage.evaluate(() => window.localStorage.setItem('preferred-locale', 'es'));
    await enPage.goto('/');
    await expect(enPage).toHaveURL(/\/es\/$/);
    await enContext.close();

    const frContext = await browser.newContext({ locale: 'fr-FR' });
    const frPage = await frContext.newPage();
    await frPage.goto('/');
    await expect(frPage).toHaveURL(/\/es\/$/);
    await frContext.close();
  });

  test('shows links to both languages on / without JavaScript and serves robots, sitemap and 404', async ({
    browser,
    request,
  }) => {
    const noJsContext = await browser.newContext({ javaScriptEnabled: false });
    const page = await noJsContext.newPage();
    await page.goto('/');
    await expect(page.locator('a[href="/es/"]')).toBeVisible();
    await expect(page.locator('a[href="/en/"]')).toBeVisible();
    await noJsContext.close();

    const robots = await request.get('/robots.txt');
    expect(robots.status()).toBe(200);
    expect(await robots.text()).toContain('Sitemap: https://example.com/sitemap-index.xml');

    const sitemap = await request.get('/sitemap-index.xml');
    expect(sitemap.status()).toBe(200);

    const missing = await request.get('/non-existent-route');
    expect(missing.status()).toBe(404);
  });
});
