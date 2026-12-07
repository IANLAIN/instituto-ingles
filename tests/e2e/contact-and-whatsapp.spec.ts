import { expect, test } from '@playwright/test';

const WA_ES = 'https://wa.me/573165365863?text=Hola%2C%20me%20gustar%C3%ADa%20aprender%20ingl%C3%A9s';
const WA_EN = 'https://wa.me/573165365863?text=Hello%2C%20I%20would%20like%20to%20learn%20English';

test.describe('courses, contact channels and floating WhatsApp button', () => {
  test('renders all five CEFR courses from A1 to C1 with WhatsApp CTAs', async ({ page }) => {
    await page.goto('/es/cursos/');
    for (const level of ['A1', 'A2', 'B1', 'B2', 'C1']) {
      await expect(page.locator('main').getByText(level, { exact: true })).toBeVisible();
    }
    const courseButtons = page.locator(`main a[href="${WA_ES}"]`);
    await expect(courseButtons).toHaveCount(5);

    await page.goto('/en/courses/');
    await expect(page.locator(`main a[href="${WA_EN}"]`)).toHaveCount(5);
  });

  test('exposes official contact links without server forms or invented coordinates', async ({
    page,
  }) => {
    await page.goto('/es/contacto/');
    await expect(page.locator('form')).toHaveCount(0);

    const mapsLink = page.locator('main a[href*="google.com/maps/search/"]');
    await expect(mapsLink).toBeVisible();
    const mapsHref = await mapsLink.getAttribute('href');
    expect(mapsHref).toContain(encodeURIComponent('Cra. 8 Bis #3 A - 52'));
    expect(mapsHref).not.toMatch(/-?\d+\.\d+,-?\d+\.\d+/);

    await expect(page.locator('main a[href="tel:+573165365863"]')).toBeVisible();
    await expect(page.locator(`main a[href="${WA_ES}"]`)).toBeVisible();
    await expect(
      page.locator('main a[href="https://youtube.com/@institutodeingles3131"]'),
    ).toBeVisible();
  });

  test('renders animated floating WhatsApp button in bottom-right and respects reduced motion', async ({
    page,
  }) => {
    await page.goto('/en/');
    const floatBtn = page.locator('[data-whatsapp-float]');
    await expect(floatBtn).toBeVisible();
    await expect(floatBtn).toHaveAttribute('href', WA_EN);
    await expect(floatBtn).toHaveAttribute('target', '_blank');
    await expect(floatBtn).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(floatBtn).toContainText('Message us!');

    const box = await floatBtn.boundingBox();
    const viewport = page.viewportSize();
    expect(box).not.toBeNull();
    expect(viewport).not.toBeNull();
    if (box && viewport) {
      expect(box.x + box.width).toBeGreaterThan(viewport.width - 64);
      expect(box.y + box.height).toBeGreaterThan(viewport.height - 64);
    }

    const activeAnim = await floatBtn
      .locator('.wa-icon')
      .evaluate((el) => getComputedStyle(el, '::before').animationName);
    expect(activeAnim).not.toBe('none');

    await page.emulateMedia({ reducedMotion: 'reduce' });
    const reducedAnim = await floatBtn
      .locator('.wa-icon')
      .evaluate((el) => getComputedStyle(el, '::before').animationName);
    expect(reducedAnim).toBe('none');
  });
});
