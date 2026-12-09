import { expect, test } from '@playwright/test';
import { withBase } from '../../src/i18n/routing';

test.describe('matte palette and children program styling', () => {
  for (const viewport of [
    { name: 'mobile', width: 375, height: 812 },
    { name: 'desktop', width: 1440, height: 900 },
  ]) {
    test(`keeps the children treatment isolated and responsive on ${viewport.name}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto(withBase('/en/courses/'));

      const children = page.locator('.program-row--children');
      const adultProgram = page.locator('.program-row--reverse');
      const details = await children.evaluate((row) => {
        const heading = row.querySelector('h3');
        const copy = row.querySelector('.program-copy');
        const gallery = row.querySelector('.program-gallery');
        const frame = row.querySelector('.photo-carousel__slide[data-position="active"]');
        const frameStyle = frame ? getComputedStyle(frame) : undefined;
        const copyBox = copy?.getBoundingClientRect();
        const galleryBox = gallery?.getBoundingClientRect();

        return {
          background: getComputedStyle(row, '::before').backgroundColor,
          backgroundBleeds: (() => {
            const background = getComputedStyle(row, '::before');
            const left =
              row.getBoundingClientRect().left +
              Number.parseFloat(background.left) -
              Number.parseFloat(background.width) / 2;
            const width = Number.parseFloat(background.width);
            return left <= 1 && left + width >= window.innerWidth - 1;
          })(),
          fontFamily: heading ? getComputedStyle(heading).fontFamily : '',
          fontWeight: heading ? getComputedStyle(heading).fontWeight : '',
          frameBorder: frameStyle?.borderTopWidth,
          frameRadius: frameStyle?.borderTopLeftRadius,
          frameShadow: frameStyle?.boxShadow,
          copyBeforeGallery: Boolean(copyBox && galleryBox && copyBox.top < galleryBox.top),
          decorationCount: row.querySelectorAll('.children-wave, .children-shape').length,
        };
      });

      expect(details.background).toBe('rgb(251, 239, 196)');
      expect(details.backgroundBleeds).toBe(true);
      expect(details.fontFamily.toLowerCase()).toContain('nunito variable');
      expect(details.fontWeight).toBe('800');
      expect(details.frameBorder).toBe('8px');
      expect(details.frameRadius).toBe('14px');
      expect(details.frameShadow).toContain('rgb(5, 39, 121)');
      expect(details.copyBeforeGallery).toBe(viewport.width < 768);
      expect(details.decorationCount).toBe(5);
      await expect(adultProgram).not.toHaveClass(/program-row--children/);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(overflow).toBe(false);
    });
  }

  test('removes hover movement when reduced motion is requested', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(withBase('/en/courses/'));
    const activeSlide = page.locator(
      '.program-row--children .photo-carousel__slide[data-position="active"]',
    );
    await activeSlide.hover();

    const motion = await activeSlide.evaluate((slide) => ({
      transform: getComputedStyle(slide).transform,
      transition: getComputedStyle(slide).transitionDuration,
      reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
      carouselMode: slide.closest('[data-photo-carousel]')?.getAttribute('data-reduced-motion'),
    }));

    expect(motion.transform, JSON.stringify(motion)).toBe('none');
    expect(motion.transition, JSON.stringify(motion)).toBe('0s');
  });

  test('keeps the children frame hover rotation restrained', async ({ page }) => {
    await page.goto(withBase('/en/courses/'));
    const activeSlide = page.locator(
      '.program-row--children .photo-carousel__slide[data-position="active"]',
    );
    const before = await activeSlide.evaluate((slide) => getComputedStyle(slide).transform);
    await activeSlide.hover();
    await page.waitForTimeout(300);
    const after = await activeSlide.evaluate((slide) => getComputedStyle(slide).transform);

    expect(after).not.toBe(before);
  });

  test('keeps page content clear of the fixed WhatsApp control', async ({ page }) => {
    const routes = ['/es/', '/es/cursos/', '/es/contacto/', '/en/', '/en/courses/', '/en/contact/'];
    const widths = [320, 375, 640, 768, 1024, 1280, 1440, 1920];

    for (const route of routes) {
      await page.goto(withBase(route));
      await page.evaluate(async () => {
        for (let y = 0; y < document.documentElement.scrollHeight; y += window.innerHeight) {
          window.scrollTo(0, y);
          await new Promise((resolve) => setTimeout(resolve, 40));
        }
        window.scrollTo(0, 0);
      });

      for (const width of widths) {
        await page.setViewportSize({ width, height: 812 });
        const overlaps = await page.evaluate(() => {
          const button = document.querySelector('[data-whatsapp-float]')?.getBoundingClientRect();
          if (!button) return ['missing floating WhatsApp control'];

          return [
            ...document.querySelectorAll(
              'main h1, main h2, main h3, main p, main a, main button, main img, footer p, footer a, footer button',
            ),
          ]
            .filter(
              (element) =>
                !element.closest('[data-whatsapp-float]') && !element.closest('[aria-hidden="true"]'),
            )
            .filter((element) => {
              const style = getComputedStyle(element);
              const rect = element.getBoundingClientRect();
              return (
                style.display !== 'none' &&
                style.visibility !== 'hidden' &&
                Number(style.opacity) > 0.05 &&
                rect.width > 4 &&
                rect.height > 4
              );
            })
            .filter((element) => {
              const rect = element.getBoundingClientRect();
              return (
                rect.right > button.left &&
                rect.left < button.right &&
                rect.bottom > button.top &&
                rect.top < button.bottom
              );
            })
            .map((element) => `${element.tagName.toLowerCase()} ${element.textContent?.trim()}`);
        });

        expect(overlaps, `${route} at ${width}px`).toEqual([]);
      }
    }
  });
});
