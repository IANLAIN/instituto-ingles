import { expect, test } from '@playwright/test';
import { withBase } from '../../src/i18n/routing';

test('renders full-width intact banner, harmonious spacing and 4:3 Home carousel without bands', async ({
  page,
}) => {
  for (const viewport of [
    { width: 320, height: 568 },
    { width: 360, height: 800 },
    { width: 375, height: 667 },
    { width: 768, height: 1024 },
    { width: 1280, height: 720 },
    { width: 1440, height: 900 },
    { width: 1920, height: 1080 },
    { width: 3840, height: 2160 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto(withBase('/es/'));

    const bannerBand = page.locator('[data-hero-banner]');
    const bannerImg = bannerBand.locator('img[fetchpriority="high"]');
    await expect(bannerImg).toHaveAttribute('loading', 'eager');
    await expect(bannerImg).toHaveAttribute('fetchpriority', 'high');
    await expect(bannerImg).toHaveAttribute('width', '1679');
    await expect(bannerImg).toHaveAttribute('height', '440');

    const bandBox = await bannerBand.boundingBox();
    const imgBox = await bannerImg.boundingBox();
    const carousel = page.locator('[data-photo-carousel][data-gallery="home"]');
    const carouselBox = await carousel.boundingBox();
    const activeSlide = carousel.locator('[data-position="active"]');
    const slideBox = await activeSlide.boundingBox();
    const ctaBox = await page.locator('[data-home-cta]').boundingBox();

    expect(bandBox && imgBox && carouselBox && slideBox && ctaBox).toBeTruthy();
    if (bandBox && imgBox && carouselBox && slideBox && ctaBox) {
      // Full-width banner strip with intact 1679:440 aspect ratio
      expect(bandBox.x).toBe(0);
      expect(bandBox.width).toBeCloseTo(viewport.width, 0);
      expect(imgBox.width / imgBox.height).toBeCloseTo(1679 / 440, 1);

      // Harmonious separation between banner and carousel (never 0px, never overlapping)
      const gapBannerToCarousel = carouselBox.y - (bandBox.y + bandBox.height);
      expect(gapBannerToCarousel).toBeGreaterThanOrEqual(10);

      // Exact 4:3 carousel derived from frame, with zero extra white bands above/below
      expect(carouselBox.width / carouselBox.height).toBeCloseTo(4 / 3, 1);
      expect(slideBox.width / slideBox.height).toBeCloseTo(4 / 3, 1);
      expect(Math.abs(slideBox.y - carouselBox.y)).toBeLessThanOrEqual(2);
      expect(Math.abs(slideBox.height - carouselBox.height)).toBeLessThanOrEqual(2);

      // Harmonious separation between carousel and motto CTA card
      const gapCarouselToCta = ctaBox.y - (carouselBox.y + carouselBox.height);
      expect(gapCarouselToCta).toBeGreaterThanOrEqual(10);
    }

    // Home has no arrows or indicator dots, but keeps a discrete keyboard-accessible pause button
    await expect(carousel).toHaveAttribute('data-mode', 'duo');
    await expect(carousel.locator('[data-carousel-controls]')).toHaveCount(0);
    await expect(
      carousel.locator('[data-carousel-previous], [data-carousel-next], [data-carousel-indicator]'),
    ).toHaveCount(0);
    const pauseBadge = carousel.locator('[data-carousel-toggle]');
    await expect(pauseBadge).toHaveCount(1);
    await expect(pauseBadge).toBeVisible();

    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
      true,
    );
  }
});

test('integrates banner, 4:3 carousel and motto CTA card in the 375x667 mobile first view', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto(withBase('/es/'));

  const bannerBox = await page.locator('[data-hero-banner]').boundingBox();
  const carouselBox = await page.locator('[data-photo-carousel][data-gallery="home"]').boundingBox();
  const cta = page.locator('[data-home-cta]');
  const ctaBox = await cta.boundingBox();
  const waFloatBox = await page.locator('[data-whatsapp-float]').boundingBox();

  expect(bannerBox && carouselBox && ctaBox && waFloatBox).toBeTruthy();
  if (bannerBox && carouselBox && ctaBox && waFloatBox) {
    expect(bannerBox.y).toBeGreaterThanOrEqual(50);
    expect(ctaBox.y + ctaBox.height).toBeLessThanOrEqual(667);

    // Secondary "Ver cursos" button is not covered by the floating WhatsApp badge
    const coursesBtnBox = await cta.getByRole('link', { name: 'Ver cursos' }).boundingBox();
    expect(coursesBtnBox).not.toBeNull();
    if (coursesBtnBox) {
      const overlapsCoursesBtn = !(
        coursesBtnBox.x + coursesBtnBox.width <= waFloatBox.x ||
        coursesBtnBox.x >= waFloatBox.x + waFloatBox.width ||
        coursesBtnBox.y + coursesBtnBox.height <= waFloatBox.y ||
        coursesBtnBox.y >= waFloatBox.y + waFloatBox.height
      );
      expect(overlapsCoursesBtn).toBe(false);
    }
  }
});
