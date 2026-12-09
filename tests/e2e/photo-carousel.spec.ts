import { expect, test } from '@playwright/test';
import { withBase } from '../../src/i18n/routing';

test.describe('photo carousels', () => {
  test('loads each gallery from its folder with optimized responsive images', async ({ page }) => {
    await page.goto(withBase('/es/cursos/'));
    const children = page.locator('[data-photo-carousel][data-gallery="children"]');
    const teens = page.locator('[data-photo-carousel][data-gallery="teens-adults"]');
    await expect(children).toHaveAttribute('data-mode', 'coverflow');
    await expect(teens).toHaveAttribute('data-mode', 'coverflow');
    await expect(children.locator('[data-carousel-slide]')).toHaveCount(5);
    await expect(teens.locator('[data-carousel-slide]')).toHaveCount(3);
    await expect(children.locator('picture source[type="image/avif"]').first()).toHaveAttribute(
      'srcset',
      /\/_astro\//,
    );
    await expect(children.locator('img').first()).toHaveAttribute('srcset', /w/);
    await page.goto(withBase('/es/'));
    const home = page.locator('[data-photo-carousel][data-gallery="home"]');
    await expect(home).toHaveAttribute('data-mode', 'duo');
    await expect(home.locator('[data-carousel-slide]')).toHaveCount(2);
  });

  test('keeps active frames at an exact 4:3 aspect ratio across mobile and desktop', async ({
    page,
  }) => {
    for (const viewport of [
      { width: 375, height: 667 },
      { width: 1440, height: 900 },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto(withBase('/es/cursos/'));
      const activeSlide = page.locator(
        '[data-photo-carousel][data-gallery="children"] [data-position="active"]',
      );
      await activeSlide.scrollIntoViewIfNeeded();
      const frame = await activeSlide.boundingBox();
      expect(frame).not.toBeNull();
      expect((frame?.width ?? 0) / (frame?.height ?? 1)).toBeCloseTo(4 / 3, 1);
    }
  });

  test('eagerly loads only the active photo and its next slide when in view', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 680 });
    await page.goto(withBase('/es/cursos/'));
    const children = page.locator('[data-photo-carousel][data-gallery="children"]');
    const teens = page.locator('[data-photo-carousel][data-gallery="teens-adults"]');
    await expect(teens.locator('img').first()).toHaveAttribute('loading', 'lazy');
    await children.scrollIntoViewIfNeeded();
    await expect(children.locator('img').nth(0)).toHaveAttribute('loading', 'eager');
    await expect(children.locator('img').nth(1)).toHaveAttribute('loading', 'eager');
    await expect(children.locator('img').nth(2)).toHaveAttribute('loading', 'lazy');
  });

  test('cycles infinitely every 3 seconds with Playwright simulated clock on Home and Courses', async ({
    page,
  }) => {
    await page.clock.install();
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(withBase('/es/'));

    const home = page.locator('[data-photo-carousel][data-gallery="home"]');
    await expect(home).toHaveAttribute('data-active-index', '0');

    await page.clock.fastForward(2900);
    await expect(home).toHaveAttribute('data-active-index', '0');
    await page.clock.fastForward(150);
    await expect(home).toHaveAttribute('data-active-index', '1');
    await page.clock.fastForward(3000);
    await expect(home).toHaveAttribute('data-active-index', '0');

    // Discrete keyboard-accessible pause button on Home pauses and resumes
    const homeToggle = home.locator('[data-carousel-toggle]');
    await homeToggle.focus();
    await page.keyboard.press('Enter');
    await expect(homeToggle).toHaveAttribute('aria-pressed', 'true');
    await homeToggle.evaluate((btn: HTMLButtonElement) => btn.blur());
    await page.clock.fastForward(6000);
    await expect(home).toHaveAttribute('data-active-index', '0');

    await homeToggle.click();
    await expect(homeToggle).toHaveAttribute('aria-pressed', 'false');
    await homeToggle.evaluate((btn: HTMLButtonElement) => btn.blur());
    await page.mouse.move(0, 0);
    await page.clock.fastForward(3000);
    await expect(home).toHaveAttribute('data-active-index', '1');
  });

  test('supports buttons, indicators, keyboard arrows and touch swipe without opening zoom', async ({
    page,
  }) => {
    await page.goto(withBase('/es/cursos/'));
    const carousel = page.locator('[data-photo-carousel][data-gallery="children"]');
    await carousel.scrollIntoViewIfNeeded();
    await carousel.locator('[data-carousel-next]').click();
    await expect(carousel).toHaveAttribute('data-active-index', '1');
    await carousel.locator('[data-carousel-indicator="3"]').click();
    await expect(carousel).toHaveAttribute('data-active-index', '3');
    await carousel.focus();
    await page.keyboard.press('ArrowLeft');
    await expect(carousel).toHaveAttribute('data-active-index', '2');

    // Horizontal touch swipe advances slide and does not accidentally open lightbox
    await carousel.dispatchEvent('pointerdown', {
      pointerType: 'touch',
      pointerId: 3,
      clientX: 260,
      clientY: 120,
    });
    await carousel.dispatchEvent('pointerup', {
      pointerType: 'touch',
      pointerId: 3,
      clientX: 160,
      clientY: 124,
    });
    await expect(carousel).toHaveAttribute('data-active-index', '3');
    await expect(carousel.locator('[data-carousel-dialog]')).toBeHidden();
  });

  test('does not autoplay or use 3D under prefers-reduced-motion with simulated clock', async ({
    page,
  }) => {
    await page.clock.install();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(withBase('/es/cursos/'));
    const carousel = page.locator('[data-photo-carousel][data-gallery="children"]');
    await carousel.scrollIntoViewIfNeeded();
    await expect(carousel).toHaveAttribute('data-reduced-motion', 'true');
    await expect(carousel.locator('[data-carousel-toggle]')).toBeDisabled();
    await expect(carousel.locator('[data-carousel-track]')).toHaveCSS('perspective', 'none');
    await page.clock.fastForward(9000);
    await expect(carousel).toHaveAttribute('data-active-index', '0');
    await carousel.locator('[data-carousel-next]').click();
    await expect(carousel).toHaveAttribute('data-active-index', '1');
  });

  test('exposes only the active slide and uses bilingual descriptive alt text', async ({ page }) => {
    await page.goto(withBase('/es/cursos/'));
    const carousel = page.locator('[data-photo-carousel][data-gallery="children"]');
    await carousel.scrollIntoViewIfNeeded();
    const slides = carousel.locator('[data-carousel-slide]');
    await expect(slides.nth(0)).toHaveAttribute('aria-hidden', 'false');
    await expect(slides.nth(1)).toHaveAttribute('aria-hidden', 'true');
    await expect(slides.nth(1)).toHaveJSProperty('inert', true);
    await expect(slides.nth(0).locator('img')).toHaveAttribute('alt', 'Clase de niños, foto 1 de 5');
    await expect(carousel.locator('[aria-live]')).toHaveCount(0);

    await carousel.locator('[data-carousel-next]').click();
    await expect(slides.nth(1).locator('img')).toHaveAttribute('alt', 'Clase de niños, foto 2 de 5');

    await page.goto(withBase('/en/courses/'));
    await expect(
      page.locator('[data-photo-carousel][data-gallery="children"] img').first(),
    ).toHaveAttribute('alt', "Children's class, photo 1 of 5");
  });

  test.describe('with JavaScript disabled', () => {
    test.use({ javaScriptEnabled: false });

    test('keeps a horizontally scrollable photo row without hidden slides', async ({ page }) => {
      await page.goto(withBase('/es/'));
      const carousel = page.locator('[data-photo-carousel][data-gallery="home"]');
      await expect(carousel.locator('[data-carousel-slide]')).toHaveCount(2);
      await expect(carousel.locator('[data-carousel-toggle]')).toBeHidden();
      await expect(carousel.locator('[data-carousel-track]')).toHaveCSS('overflow-x', 'auto');
    });
  });
});
