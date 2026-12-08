import { expect, test } from '@playwright/test';

test.describe('photo carousels', () => {
  test('loads each gallery from its folder with optimized responsive images', async ({ page }) => {
    await page.goto('/es/cursos/');
    const children = page.locator('[data-photo-carousel][data-gallery="children"]');
    const teens = page.locator('[data-photo-carousel][data-gallery="teens-adults"]');
    await expect(children.locator('[data-carousel-slide]')).toHaveCount(5);
    await expect(teens.locator('[data-carousel-slide]')).toHaveCount(3);
    await expect(children.locator('picture source[type="image/avif"]').first()).toHaveAttribute(
      'srcset',
      /\/_astro\//,
    );
    await expect(children.locator('img').first()).toHaveAttribute('srcset', /w/);
    await page.goto('/es/');
    await expect(
      page.locator('[data-photo-carousel][data-gallery="home"] [data-carousel-slide]'),
    ).toHaveCount(2);
  });

  test('keeps active coverflow frames at a 4:3 aspect ratio', async ({ page }) => {
    for (const viewport of [
      { width: 375, height: 667 },
      { width: 1440, height: 900 },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto('/es/cursos/');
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
    await page.goto('/es/cursos/');
    const children = page.locator('[data-photo-carousel][data-gallery="children"]');
    const teens = page.locator('[data-photo-carousel][data-gallery="teens-adults"]');
    await expect(teens.locator('img').first()).toHaveAttribute('loading', 'lazy');
    await children.scrollIntoViewIfNeeded();
    await expect(children.locator('img').nth(0)).toHaveAttribute('loading', 'eager');
    await expect(children.locator('img').nth(1)).toHaveAttribute('loading', 'eager');
    await expect(children.locator('img').nth(2)).toHaveAttribute('loading', 'lazy');
  });

  test('advances on a 3-second cycle, pauses, and resumes on request', async ({ page }) => {
    await page.goto('/es/cursos/');
    const carousel = page.locator('[data-photo-carousel][data-gallery="children"]');
    await carousel.scrollIntoViewIfNeeded();
    await page.mouse.move(0, 0);
    await expect.poll(() => carousel.getAttribute('data-active-index'), { timeout: 4500 }).not.toBe('0');
    const toggle = carousel.locator('[data-carousel-toggle]');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    const stoppedAt = await carousel.getAttribute('data-active-index');
    if (stoppedAt === null) throw new Error('Carousel is missing its active slide index');
    await page.waitForTimeout(3200);
    await expect(carousel).toHaveAttribute('data-active-index', stoppedAt);
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await toggle.evaluate((button: HTMLButtonElement) => button.blur());
    await page.mouse.move(0, 0);
    await expect
      .poll(() => carousel.getAttribute('data-active-index'), { timeout: 5000 })
      .not.toBe(stoppedAt);
  });

  test('supports buttons, indicators and keyboard arrows', async ({ page }) => {
    await page.goto('/es/cursos/');
    const carousel = page.locator('[data-photo-carousel][data-gallery="children"]');
    await carousel.scrollIntoViewIfNeeded();
    await carousel.locator('[data-carousel-next]').click();
    await expect(carousel).toHaveAttribute('data-active-index', '1');
    await carousel.locator('[data-carousel-indicator="3"]').click();
    await expect(carousel).toHaveAttribute('data-active-index', '3');
    await carousel.focus();
    await page.keyboard.press('ArrowLeft');
    await expect(carousel).toHaveAttribute('data-active-index', '2');
  });

  test('does not autoplay with reduced motion but keeps manual controls', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/es/cursos/');
    const carousel = page.locator('[data-photo-carousel][data-gallery="children"]');
    await carousel.scrollIntoViewIfNeeded();
    await expect(carousel).toHaveAttribute('data-reduced-motion', 'true');
    await expect(carousel.locator('[data-carousel-toggle]')).toBeDisabled();
    await expect(carousel.locator('[data-carousel-track]')).toHaveCSS('perspective', 'none');
    await page.waitForTimeout(3200);
    await expect(carousel).toHaveAttribute('data-active-index', '0');
    await carousel.locator('[data-carousel-next]').click();
    await expect(carousel).toHaveAttribute('data-active-index', '1');
  });

  test('exposes only the active slide and uses bilingual descriptive alt text', async ({ page }) => {
    await page.goto('/es/cursos/');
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

    await page.goto('/en/courses/');
    await expect(
      page.locator('[data-photo-carousel][data-gallery="children"] img').first(),
    ).toHaveAttribute('alt', "Children's class, photo 1 of 5");
  });

  test.describe('with JavaScript disabled', () => {
    test.use({ javaScriptEnabled: false });

    test('keeps a horizontally scrollable photo row', async ({ page }) => {
      await page.goto('/es/');
      const carousel = page.locator('[data-photo-carousel][data-gallery="home"]');
      await expect(carousel.locator('[data-carousel-slide]')).toHaveCount(2);
      await expect(carousel.locator('[data-carousel-controls]')).toBeHidden();
      await expect(carousel.locator('[data-carousel-track]')).toHaveCSS('overflow-x', 'auto');
    });
  });
});
