import { expect, test } from '@playwright/test';

const VIEWPORTS = [
  { name: '320x568', width: 320, height: 568 },
  { name: '360x800', width: 360, height: 800 },
  { name: '375x667', width: 375, height: 667 },
  { name: '768x1024', width: 768, height: 1024 },
  { name: '844x390', width: 844, height: 390 },
  { name: '1280x720', width: 1280, height: 720 },
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1920x1080', width: 1920, height: 1080 },
  { name: '3840x2160', width: 3840, height: 2160 },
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
    test(`fits ${vp.name} without horizontal overflow across all routes`, async ({ page }) => {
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
      const { default: AxeBuilder } = await import('@axe-core/playwright');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(results.violations).toEqual([]);
    });
  }

  test('passes axe-core WCAG 2.2 AA checks on / language chooser fallback and keeps content when JS fails', async ({
    page,
  }) => {
    const { default: AxeBuilder } = await import('@axe-core/playwright');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.route('**/*.js', (route) => route.abort());
    await page.goto('/');
    await expect(page.locator('a[href="/es/"]')).toBeVisible();
    await expect(page.locator('a[href="/en/"]')).toBeVisible();
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations).toEqual([]);

    await page.goto('/es/');
    await expect(page.locator('#about-title')).toBeVisible();
  });
});
