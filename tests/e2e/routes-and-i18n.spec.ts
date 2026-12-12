import { expect, test, type Page } from '@playwright/test';
import { SITE_URL } from '../../src/data/site';
import { withBase } from '../../src/i18n/routing';

const ALL_ROUTES = [
  {
    path: withBase('/es/'),
    lang: 'es',
    title: 'Instituto de Inglés | Inicio',
    h1: 'Instituto de Inglés',
  },
  {
    path: withBase('/es/cursos/'),
    lang: 'es',
    title: 'Instituto de Inglés | Cursos',
    h1: 'Cursos de inglés desde el nivel básico (A1) hasta el avanzado (C1)',
  },
  {
    path: withBase('/es/contacto/'),
    lang: 'es',
    title: 'Instituto de Inglés | Contacto',
    h1: null,
  },
  {
    path: withBase('/en/'),
    lang: 'en',
    title: 'Instituto de Inglés | Home',
    h1: 'Instituto de Inglés',
  },
  {
    path: withBase('/en/courses/'),
    lang: 'en',
    title: 'Instituto de Inglés | Courses',
    h1: 'English courses from basic (A1) to advanced (C1) level',
  },
  {
    path: withBase('/en/contact/'),
    lang: 'en',
    title: 'Instituto de Inglés | Contact',
    h1: null,
  },
] as const;

function trackConsoleAndNetworkIssues(page: Page): string[] {
  const issues: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error' || msg.type() === 'warning') {
      issues.push(`${msg.type()}: ${msg.text()}`);
    }
  });
  page.on('pageerror', (err) => issues.push(`pageerror: ${err.message}`));
  page.on('response', (res) => {
    if (res.status() >= 400) issues.push(`http ${String(res.status())}: ${res.url()}`);
  });
  return issues;
}

test.describe('routes, titles, favicons, structured data and i18n behavior', () => {
  for (const route of ALL_ROUTES) {
    test(`renders ${route.path} with exact title, OG, favicons, JSON-LD and zero console/network issues`, async ({
      page,
    }) => {
      const errors = trackConsoleAndNetworkIssues(page);
      await page.setViewportSize({ width: 1440, height: 900 });
      const response = await page.goto(route.path);
      expect(response?.status()).toBe(200);
      await expect(page).toHaveTitle(route.title);
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', route.title);
      await expect(page.locator('html')).toHaveAttribute('lang', route.lang);
      if (route.h1) {
        const headingSelector =
          route.path === withBase('/es/') || route.path === withBase('/en/') ? '#hero-title' : 'h1';
        await expect(page.locator(headingSelector)).toHaveText(route.h1);
      } else {
        await expect(page.locator('h1')).toHaveCount(0);
      }

      await expect(page.locator('[data-menu-toggle]')).toBeHidden();
      await expect(page.locator('#site-menu')).toBeVisible();
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        `${SITE_URL}${route.path}`,
      );
      await expect(page.locator(`link[rel="icon"][href="${withBase('/favicon.ico')}"]`)).toHaveCount(1);
      await expect(
        page.locator(`link[rel="apple-touch-icon"][href="${withBase('/apple-touch-icon.png')}"]`),
      ).toHaveCount(1);
      await expect(
        page.locator(`link[rel="manifest"][href="${withBase('/site.webmanifest')}"]`),
      ).toHaveCount(1);

      const jsonLd = JSON.parse(
        (await page.locator('script[type="application/ld+json"]').textContent()) ?? '{}',
      ) as Record<string, unknown>;
      expect(jsonLd['@type']).toBe('EducationalOrganization');
      expect(jsonLd['foundingDate']).toBe('1994');
      expect(jsonLd['email']).toBe('instituto.aeiweb@gmail.com');
      expect(jsonLd['telephone']).toEqual(['+573165365863', '+576022138596']);
      expect(jsonLd['logo']).toBe(`${SITE_URL}${withBase('/favicon-512x512.png')}`);

      await expect
        .poll(() =>
          page.locator('img[src]').evaluateAll((imgs) =>
            imgs
              .filter((img) => (img as HTMLImageElement).loading === 'eager')
              .every((img) => {
                const image = img as HTMLImageElement;
                return image.complete && image.naturalWidth > 0;
              }),
          ),
        )
        .toBe(true);

      const brokenImages = await page.locator('img[src]').evaluateAll((imgs) =>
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

  test('renders Home introduction and official licenses', async ({ page }) => {
    await page.goto(withBase('/es/'));
    await expect(page.locator('#hero-title')).toHaveClass(/sr-only/);
    await expect(page.locator('main')).toContainText('¡Tu futuro empieza ya!');
    await expect(page.locator('main')).toContainText('Estudia inglés con nosotros');
    await expect(page.locator('main')).toContainText('¿Quiénes somos?');
    await expect(page.locator('main')).toContainText('0857');
    await expect(page.locator('main')).toContainText('699');
    await expect(page.locator('main')).toContainText(
      'Secretaría de Educación de Cartago, Valle del Cauca',
    );
  });
});
