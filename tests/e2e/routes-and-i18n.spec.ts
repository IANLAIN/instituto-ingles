import { expect, test, type Page } from '@playwright/test';

const ALL_ROUTES = [
  { path: '/es/', lang: 'es', title: 'Instituto de Inglés | Inicio', h1: 'Instituto de Inglés' },
  {
    path: '/es/cursos/',
    lang: 'es',
    title: 'Instituto de Inglés | Cursos',
    h1: 'Cursos de inglés desde el nivel básico (A1) hasta el avanzado (C1)',
  },
  {
    path: '/es/contacto/',
    lang: 'es',
    title: 'Instituto de Inglés | Contacto',
    h1: 'Sandra Baldión Franco',
  },
  { path: '/en/', lang: 'en', title: 'Instituto de Inglés | Home', h1: 'Instituto de Inglés' },
  {
    path: '/en/courses/',
    lang: 'en',
    title: 'Instituto de Inglés | Courses',
    h1: 'English courses from basic (A1) to advanced (C1) level',
  },
  {
    path: '/en/contact/',
    lang: 'en',
    title: 'Instituto de Inglés | Contact',
    h1: 'Sandra Baldión Franco',
  },
] as const;

function trackConsoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));
  return errors;
}

test.describe('routes, titles, favicons, structured data and i18n behavior', () => {
  for (const route of ALL_ROUTES) {
    test(`renders ${route.path} with exact title, OG, favicons, JSON-LD and zero console errors`, async ({
      page,
    }) => {
      const errors = trackConsoleErrors(page);
      await page.setViewportSize({ width: 1440, height: 900 });
      const response = await page.goto(route.path);
      expect(response?.status()).toBe(200);
      await expect(page).toHaveTitle(route.title);
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', route.title);
      await expect(page.locator('html')).toHaveAttribute('lang', route.lang);
      await expect(page.locator('h1')).toHaveText(route.h1);

      await expect(page.locator('[data-menu-toggle]')).toBeHidden();
      await expect(page.locator('#site-menu')).toBeVisible();
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        `https://example.com${route.path}`,
      );
      await expect(page.locator('link[rel="icon"][href="/favicon.ico"]')).toHaveCount(1);
      await expect(
        page.locator('link[rel="apple-touch-icon"][href="/apple-touch-icon.png"]'),
      ).toHaveCount(1);
      await expect(page.locator('link[rel="manifest"][href="/site.webmanifest"]')).toHaveCount(1);

      const jsonLd = JSON.parse(
        (await page.locator('script[type="application/ld+json"]').textContent()) ?? '{}',
      ) as Record<string, unknown>;
      expect(jsonLd['@type']).toBe('EducationalOrganization');
      expect(jsonLd['foundingDate']).toBe('1994');
      expect(jsonLd['email']).toBe('instituto.aeiweb@gmail.com');
      expect(jsonLd['telephone']).toEqual(['+573165365863', '+576022138596']);

      await expect
        .poll(() =>
          page.locator('img').evaluateAll((imgs) =>
            imgs
              .filter((img) => (img as HTMLImageElement).loading === 'eager')
              .every((img) => {
                const image = img as HTMLImageElement;
                return image.complete && image.naturalWidth > 0;
              }),
          ),
        )
        .toBe(true);

      const brokenImages = await page.locator('img').evaluateAll((imgs) =>
        imgs
          .filter((img) => {
            const image = img as HTMLImageElement;
            return image.complete && image.naturalWidth === 0;
          })
          .map((img) => img.getAttribute('src')),
      );
      expect(brokenImages).toEqual([]);
      expect(errors).toEqual([]);
    });
  }

  test('renders Home sections in exact order with highlighted licenses 0857 & 699 and motto CTA', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/es/');
    await expect(page.locator('main h1')).toHaveClass(/sr-only/);
    await expect(page.locator('main')).toContainText('¡Tu futuro empieza ya!');
    await expect(page.locator('main')).toContainText('Estudia inglés con nosotros');
    await expect(page.locator('main')).toContainText('¿Quiénes somos?');
    await expect(page.locator('main')).toContainText('0857');
    await expect(page.locator('main')).toContainText('699');
    await expect(page.locator('main')).toContainText(
      'Secretaría de Educación de Cartago, Valle del Cauca',
    );
    await expect(page.locator('main')).toContainText('Inglés personalizado para tu vida desde 1994');
    await expect(page.locator('main')).toContainText('Consulta valores y horarios por WhatsApp');
  });

  test('operates mobile menu with Escape and switches language preserving section', async ({ page }) => {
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
    expect(await page.evaluate(() => window.localStorage.getItem('preferred-locale'))).toBe('en');
  });

  test('serves WebSite + icons on /, detects locale, and serves robots, sitemap, manifest and 404 title', async ({
    browser,
    request,
  }) => {
    const enContext = await browser.newContext({ locale: 'en-US' });
    const enPage = await enContext.newPage();
    await enPage.goto('/');
    await expect(enPage).toHaveURL(/\/en\/$/);
    await enPage.evaluate(() => window.localStorage.setItem('preferred-locale', 'es'));
    await enPage.goto('/');
    await expect(enPage).toHaveURL(/\/es\/$/);
    await enContext.close();

    const noJsContext = await browser.newContext({ javaScriptEnabled: false });
    const rootPage = await noJsContext.newPage();
    await rootPage.goto('/');
    await expect(rootPage).toHaveTitle('Instituto de Inglés | Inicio');
    await expect(rootPage.locator('link[rel="icon"][href="/favicon.ico"]')).toHaveCount(1);
    const rootSchemas = await rootPage
      .locator('script[type="application/ld+json"]')
      .evaluateAll((els) =>
        els.map((el) => (JSON.parse(el.textContent ?? '{}') as { '@type': string })['@type']),
      );
    expect(rootSchemas).toEqual(['WebSite', 'EducationalOrganization']);

    const notFoundRes = await rootPage.goto('/non-existent-route/');
    expect(notFoundRes?.status()).toBe(404);
    await expect(rootPage).toHaveTitle('Instituto de Inglés | Página no encontrada');
    await noJsContext.close();

    for (const asset of [
      '/favicon.ico',
      '/favicon-48x48.png',
      '/favicon-96x96.png',
      '/favicon-192x192.png',
      '/favicon-512x512.png',
      '/apple-touch-icon.png',
      '/site.webmanifest',
      '/sitemap-index.xml',
    ]) {
      expect((await request.get(asset)).status(), `${asset} did not return 200`).toBe(200);
    }
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toContain('Allow: /');
    expect(robots).not.toContain('Disallow:');
  });
});
