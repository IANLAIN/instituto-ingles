import { devices, expect, test } from '@playwright/test';
import { withBase } from '../../src/i18n/routing';

const VIEWPORTS = [
  { name: '320x568', width: 320, height: 568 },
  { name: '360x800', width: 360, height: 800 },
  { name: '375x667', width: 375, height: 667 },
  { name: '414x896', width: 414, height: 896 },
  { name: '768x1024', width: 768, height: 1024 },
  { name: '844x390', width: 844, height: 390 },
  { name: '1024x768', width: 1024, height: 768 },
  { name: '1280x720', width: 1280, height: 720 },
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1920x1080', width: 1920, height: 1080 },
  { name: '2560x1440', width: 2560, height: 1440 },
  { name: '3840x2160', width: 3840, height: 2160 },
] as const;

const LOCALIZED_ROUTES = [
  withBase('/es/'),
  withBase('/es/cursos/'),
  withBase('/es/contacto/'),
  withBase('/en/'),
  withBase('/en/courses/'),
  withBase('/en/contact/'),
] as const;

const NOT_FOUND_ROUTE = withBase('/alignment-missing/');
const ALL_ROUTES = [...LOCALIZED_ROUTES, withBase('/'), NOT_FOUND_ROUTE];

test.describe('responsive viewports and WCAG 2.2 AA accessibility', () => {
  for (const vp of VIEWPORTS) {
    test(`centers content and fits ${vp.name} across all routes`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      for (const path of ALL_ROUTES) {
        await page.goto(path);
        const layout = await page.evaluate(() => {
          const clientWidth = document.documentElement.clientWidth;
          const containers = [...document.querySelectorAll<HTMLElement>('.container-page')].map(
            (element) => {
              const rect = element.getBoundingClientRect();
              const style = getComputedStyle(element);
              const paddingLeft = Number.parseFloat(style.paddingLeft);
              const paddingRight = Number.parseFloat(style.paddingRight);
              return {
                selector: element.className,
                outerLeft: rect.left,
                outerRight: clientWidth - rect.right,
                contentLeft: rect.left + paddingLeft,
                contentRight: clientWidth - rect.right + paddingRight,
                paddingLeft,
                paddingRight,
              };
            },
          );
          const fullWidthBlocks = [
            ...document.querySelectorAll<HTMLElement>(
              'header, main, footer, section.bg-blue, section.bg-neutral, .program-row--children',
            ),
          ].map((element) => {
            const rect = element.getBoundingClientRect();
            return { selector: element.tagName.toLowerCase(), left: rect.left, right: rect.right };
          });
          const visibleContentOutside = [
            ...document.querySelectorAll<HTMLElement>(
              'main h1, main h2, main h3, main p, main a, main button, main img, footer p, footer a, footer button',
            ),
          ]
            .filter((element) => {
              const style = getComputedStyle(element);
              const rect = element.getBoundingClientRect();
              const slide = element.closest('.photo-carousel__slide');
              return (
                style.display !== 'none' &&
                style.visibility !== 'hidden' &&
                Number(style.opacity) > 0.05 &&
                rect.width > 1 &&
                rect.height > 1 &&
                (!slide || slide.getAttribute('data-position') === 'active')
              );
            })
            .filter((element) => {
              const rect = element.getBoundingClientRect();
              return rect.left < -1 || rect.right > clientWidth + 1;
            })
            .map((element) => `${element.tagName.toLowerCase()} ${element.textContent?.trim()}`);
          return {
            scrollWidth: document.documentElement.scrollWidth,
            clientWidth,
            viewportMeta: document.querySelector('meta[name=viewport]')?.getAttribute('content'),
            containers,
            fullWidthBlocks,
            visibleContentOutside,
          };
        });

        expect(layout.scrollWidth, `${path} overflowed at ${vp.name}`).toBeLessThanOrEqual(
          layout.clientWidth,
        );
        expect(layout.viewportMeta, `${path} is missing the viewport meta at ${vp.name}`).toContain(
          'width=device-width',
        );
        for (const container of layout.containers) {
          expect(
            Math.abs(container.outerLeft - container.outerRight),
            `${path} outer container ${container.selector} is off-center at ${vp.name}`,
          ).toBeLessThanOrEqual(1);
          expect(
            Math.abs(container.contentLeft - container.contentRight),
            `${path} content container ${container.selector} is off-center at ${vp.name}`,
          ).toBeLessThanOrEqual(1);
          expect(
            container.paddingRight,
            `${path} container ${container.selector} has asymmetric right padding at ${vp.name}`,
          ).toBeLessThanOrEqual(container.paddingLeft + 1);
        }
        for (const block of layout.fullWidthBlocks) {
          expect(
            block.left,
            `${path} ${block.selector} starts off-screen at ${vp.name}`,
          ).toBeGreaterThanOrEqual(-1);
          expect(
            block.right,
            `${path} ${block.selector} ends off-screen at ${vp.name}`,
          ).toBeLessThanOrEqual(layout.clientWidth + 1);
        }
        expect(
          layout.visibleContentOutside,
          `${path} has visible content outside the viewport at ${vp.name}`,
        ).toEqual([]);
      }
    });
  }

  test('keeps content aligned on iPhone, Pixel and iPad device profiles', async ({
    browser,
    browserName,
  }) => {
    test.skip(browserName !== 'chromium', 'Playwright mobile emulation is Chromium-only');

    for (const name of ['iPhone 13', 'Pixel 7', 'iPad (gen 7)']) {
      const profile = devices[name];
      if (!profile) throw new Error(`Unknown Playwright device profile: ${name}`);
      const context = await browser.newContext({
        viewport: profile.viewport,
        deviceScaleFactor: profile.deviceScaleFactor,
        isMobile: profile.isMobile,
        hasTouch: profile.hasTouch,
      });
      const page = await context.newPage();

      for (const path of ALL_ROUTES) {
        await page.goto(path);
        const alignment = await page.evaluate(() => {
          const width = document.documentElement.clientWidth;
          return [...document.querySelectorAll<HTMLElement>('.container-page')].map((element) => {
            const rect = element.getBoundingClientRect();
            const style = getComputedStyle(element);
            return Math.abs(
              rect.left +
                Number.parseFloat(style.paddingLeft) -
                (width - rect.right + Number.parseFloat(style.paddingRight)),
            );
          });
        });
        expect(
          alignment.every((difference) => difference <= 1),
          `${name} ${path}`,
        ).toBe(true);
      }

      await context.close();
    }
  });

  for (const path of [...LOCALIZED_ROUTES, NOT_FOUND_ROUTE]) {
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
    await page.goto(withBase('/'));
    await expect(page.locator(`a[href="${withBase('/es/')}"]`)).toBeVisible();
    await expect(page.locator(`a[href="${withBase('/en/')}"]`)).toBeVisible();
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations).toEqual([]);

    await page.goto(withBase('/es/'));
    await expect(page.locator('#about-title')).toBeVisible();
  });
});
