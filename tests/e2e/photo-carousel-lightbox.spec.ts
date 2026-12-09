import { expect, test } from '@playwright/test';
import { withBase } from '../../src/i18n/routing';

test('opens each gallery in a high-resolution accessible zoom dialog', async ({ page }) => {
  const cases = [
    {
      path: withBase('/es/'),
      gallery: 'home',
      width: 320,
      height: 720,
      activation: 'Enter',
      closing: 'button',
      closeLabel: 'Cerrar foto ampliada',
      dialogLabel: 'Foto ampliada',
    },
    {
      path: withBase('/es/cursos/'),
      gallery: 'children',
      width: 768,
      height: 1024,
      activation: 'Space',
      closing: 'escape',
      closeLabel: 'Cerrar foto ampliada',
      dialogLabel: 'Foto ampliada',
    },
    {
      path: withBase('/en/courses/'),
      gallery: 'teens-adults',
      width: 1920,
      height: 1080,
      activation: 'click',
      closing: 'outside',
      closeLabel: 'Close enlarged photo',
      dialogLabel: 'Enlarged photo',
    },
  ] as const;

  for (const item of cases) {
    await page.setViewportSize({ width: item.width, height: item.height });
    await page.goto(item.path);
    const carousel = page.locator(`[data-photo-carousel][data-gallery="${item.gallery}"]`);
    await carousel.scrollIntoViewIfNeeded();
    const trigger = carousel.locator('[data-position="active"] [data-carousel-zoom]');
    await expect(trigger).toHaveAttribute('data-zoom-enabled', 'true');
    await expect(trigger).toHaveCSS('cursor', 'zoom-in');
    await trigger.focus();
    if (item.activation === 'Enter') await page.keyboard.press('Enter');
    else if (item.activation === 'Space') await page.keyboard.press('Space');
    else await trigger.click();

    const dialog = carousel.locator('[data-carousel-dialog]');
    const closeButton = dialog.locator('[data-carousel-dialog-close]');
    const image = dialog.locator('[data-carousel-dialog-image]');
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute('aria-label', item.dialogLabel);
    await expect(closeButton).toHaveAccessibleName(item.closeLabel);
    const thumbnailAlt = await trigger.locator('img').getAttribute('alt');
    await expect(image).toHaveAttribute('alt', thumbnailAlt ?? '');
    await expect
      .poll(() => image.evaluate((img) => (img as HTMLImageElement).naturalWidth))
      .toBeGreaterThan(1000);

    const box = await dialog.boundingBox();
    expect(box).not.toBeNull();
    if (box) {
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(item.width);
      expect(box.y + box.height).toBeLessThanOrEqual(item.height);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
      true,
    );

    if (item.closing === 'button') await closeButton.click();
    else if (item.closing === 'escape') await page.keyboard.press('Escape');
    else await page.mouse.click(2, 2);
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  }
});
