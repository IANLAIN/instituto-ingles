import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const VIEWPORTS = [
  { name: '320px', width: 320, height: 568 },
  { name: '375px', width: 375, height: 667 },
  { name: '768px', width: 768, height: 1024 },
  { name: '1024px', width: 1024, height: 768 },
  { name: '1440px', width: 1440, height: 900 },
  { name: '1920px', width: 1920, height: 1080 },
  { name: '2560px', width: 2560, height: 1440 },
  { name: '3840px', width: 3840, height: 2160 },
  { name: 'mobile-landscape', width: 667, height: 375 },
] as const;

const LOCALIZED_ROUTES = [
  '/es/',
  '/es/cursos/',
  '/es/contacto/',
  '/en/',
  '/en/courses/',
  '/en/contact/',
] as const;

test.describe('responsive viewports and WCAG 2.2 AA accessibility', () => {
  for (const vp of VIEWPORTS) {
    test(`fits ${vp.name} (${vp.width}x${vp.height}) without horizontal overflow across all routes`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      for (const path of LOCALIZED_ROUTES) {
        await page.goto(path);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth,
        );
        expect(overflow, `${path} overflowed horizontally at ${vp.name}`).toBe(false);
      }
    });
  }

  for (const path of [...LOCALIZED_ROUTES, '/404']) {
    test(`passes axe-core WCAG 2.2 AA checks on ${path}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(results.violations).toEqual([]);
    });
  }

  test('passes axe-core WCAG 2.2 AA checks on / language chooser fallback', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.route('**/*.js', (route) => route.abort());
    await page.goto('/');
    await expect(page.locator('a[href="/es/"]')).toBeVisible();
    await expect(page.locator('a[href="/en/"]')).toBeVisible();
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });
});
