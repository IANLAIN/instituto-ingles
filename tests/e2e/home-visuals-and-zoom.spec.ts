import { expect, test } from '@playwright/test';

test('frames the priority banner and wide simple home carousel without overflow', async ({ page }) => {
  for (const viewport of [
    { width: 320, height: 568 },
    { width: 375, height: 667 },
    { width: 768, height: 1024 },
    { width: 1440, height: 900 },
    { width: 1920, height: 1080 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto('/es/');
    const banner = page.locator('section[aria-labelledby="hero-title"] img[fetchpriority="high"]');
    await expect(banner).toHaveAttribute('loading', 'eager');
    await expect(banner).toHaveAttribute('fetchpriority', 'high');
    await expect(banner).toHaveAttribute('width', '1679');
    await expect(banner).toHaveAttribute('height', '440');

    const bannerFrame = banner.locator('xpath=../..');
    const bannerFrameBox = await bannerFrame.boundingBox();
    const frameStyles = await bannerFrame.evaluate((element) => {
      const style = getComputedStyle(element);
      return {
        overflow: style.overflow,
        radius: Number.parseFloat(style.borderTopLeftRadius),
        borderWidth: style.borderWidth,
        borderStyle: style.borderStyle,
        borderColor: style.borderColor,
      };
    });
    expect(frameStyles.overflow).toBe('hidden');
    expect(frameStyles.radius).toBeGreaterThan(0);
    expect(frameStyles.borderWidth).toBe('1px');
    expect(frameStyles.borderStyle).toBe('solid');
    expect(frameStyles.borderColor).toBe('rgb(5, 39, 121)');

    const bannerBox = await banner.boundingBox();
    const carousel = page.locator('[data-photo-carousel][data-gallery="home"]');
    const carouselBox = await carousel.boundingBox();
    const activeSlide = carousel.locator('[data-position="active"]');
    const slideBox = await activeSlide.boundingBox();
    expect(bannerBox).not.toBeNull();
    expect(bannerFrameBox).not.toBeNull();
    expect(carouselBox).not.toBeNull();
    expect(slideBox).not.toBeNull();
    if (bannerBox && bannerFrameBox && carouselBox && slideBox) {
      expect(bannerBox.x).toBeGreaterThan(0);
      expect(bannerBox.x + bannerBox.width).toBeLessThanOrEqual(viewport.width);
      expect(bannerBox.width / bannerFrameBox.width).toBeGreaterThan(0.99);
      expect(bannerBox.width / bannerBox.height).toBeCloseTo(1679 / 440, 1);
      expect(slideBox.width / carouselBox.width).toBeGreaterThan(0.65);
      expect(slideBox.width / slideBox.height).toBeCloseTo(4 / 3, 1);
      expect(slideBox.height / carouselBox.height).toBeGreaterThan(0.9);
    }

    await expect(carousel).toHaveAttribute('data-simple', 'true');
    await expect(carousel.locator('[data-carousel-controls]')).toHaveCount(0);
    await expect(
      carousel.locator(
        '[data-carousel-previous], [data-carousel-toggle], [data-carousel-next], [data-carousel-indicator]',
      ),
    ).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
      true,
    );
  }
});

test('keeps the Home carousel compact on mobile and advances at three seconds on desktop', async ({
  page,
}) => {
  for (const viewport of [
    { width: 360, height: 800 },
    { width: 375, height: 667 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto('/es/');
    const banner = page.locator('section[aria-labelledby="hero-title"] img[fetchpriority="high"]');
    const mobileCarousel = page.locator('[data-photo-carousel][data-gallery="home"]');
    const mobileCta = page.locator('[data-home-cta]');
    const bannerBox = await banner.boundingBox();
    const carouselBox = await mobileCarousel.boundingBox();
    const slideBox = await mobileCarousel.locator('[data-position="active"]').boundingBox();
    const ctaBox = await mobileCta.boundingBox();

    expect(bannerBox).not.toBeNull();
    expect(carouselBox).not.toBeNull();
    expect(slideBox).not.toBeNull();
    expect(ctaBox).not.toBeNull();
    if (bannerBox && carouselBox && slideBox && ctaBox) {
      expect(carouselBox.width / carouselBox.height).toBeCloseTo(4 / 3, 1);
      expect(slideBox.width / slideBox.height).toBeCloseTo(4 / 3, 1);
      expect(slideBox.height / carouselBox.height).toBeGreaterThan(0.9);
      expect(ctaBox.y - (carouselBox.y + carouselBox.height)).toBeLessThan(20);
      expect(ctaBox.y + ctaBox.height).toBeLessThanOrEqual(viewport.height);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
      true,
    );
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/es/');
  const banner = page.locator('section[aria-labelledby="hero-title"] img[fetchpriority="high"]');
  await page.mouse.move(0, 0);
  const desktopCarousel = page.locator('[data-photo-carousel][data-gallery="home"]');
  const bannerFrame = banner.locator('xpath=../..');
  const desktopBannerBox = await bannerFrame.boundingBox();
  const desktopCarouselBox = await desktopCarousel.boundingBox();
  expect(desktopBannerBox).not.toBeNull();
  expect(desktopCarouselBox).not.toBeNull();
  if (desktopBannerBox && desktopCarouselBox) {
    expect(desktopCarouselBox.y).toBeGreaterThan(desktopBannerBox.y + desktopBannerBox.height);
  }
  await expect(desktopCarousel).toHaveAttribute('data-active-index', '0');
  await expect
    .poll(() => desktopCarousel.getAttribute('data-active-index'), { timeout: 4500 })
    .toBe('1');
});

test('keeps course controls visible while Home continues its three-second autoplay', async ({
  page,
}) => {
  await page.goto('/es/cursos/');
  for (const gallery of ['children', 'teens-adults']) {
    const carousel = page.locator(`[data-photo-carousel][data-gallery="${gallery}"]`);
    await carousel.scrollIntoViewIfNeeded();
    await expect(carousel.locator('[data-carousel-controls]')).toBeVisible();
    await expect(carousel.locator('[data-carousel-previous]')).toBeVisible();
    await expect(carousel.locator('[data-carousel-toggle]')).toBeVisible();
    await expect(carousel.locator('[data-carousel-next]')).toBeVisible();
  }

  await page.goto('/es/');
  const home = page.locator('[data-photo-carousel][data-gallery="home"]');
  await home.scrollIntoViewIfNeeded();
  await page.mouse.move(0, 0);
  await expect.poll(() => home.getAttribute('data-active-index'), { timeout: 4500 }).not.toBe('0');
});
