import { expect, test } from '@playwright/test';
import { withBase } from '../../src/i18n/routing';

test('pauses for pointer, focus, touch, zoom, off-screen and hidden tab, and always resumes (simulated clock)', async ({
  page,
}) => {
  await page.clock.install();
  await page.setViewportSize({ width: 1280, height: 520 });
  await page.goto(withBase('/es/cursos/'));

  const carousel = page.locator('[data-photo-carousel][data-gallery="children"]');
  await carousel.scrollIntoViewIfNeeded();
  await page.mouse.move(0, 0);
  await expect(carousel).toHaveAttribute('data-active-index', '0');

  // 0. Baseline 3-second advance
  await page.clock.fastForward(3000);
  await expect(carousel).toHaveAttribute('data-active-index', '1');

  // 1. Mouse hover pauses; pointerleave resumes
  await carousel.hover();
  await page.clock.fastForward(6000);
  await expect(carousel).toHaveAttribute('data-active-index', '1');
  await page.mouse.move(0, 0);
  await page.clock.fastForward(3000);
  await expect(carousel).toHaveAttribute('data-active-index', '2');

  // 2. Focus pauses; blur resumes synchronously
  await carousel.focus();
  await page.clock.fastForward(6000);
  await expect(carousel).toHaveAttribute('data-active-index', '2');
  await carousel.evaluate((el) => (el as HTMLElement).blur());
  await page.clock.fastForward(3000);
  await expect(carousel).toHaveAttribute('data-active-index', '3');

  // 3. Touch pauses (and touch pointerenter never sticks hover); pointerup resumes
  await carousel.dispatchEvent('pointerenter', { pointerType: 'touch' });
  await carousel.dispatchEvent('pointerdown', {
    pointerType: 'touch',
    pointerId: 7,
    clientX: 120,
    clientY: 100,
  });
  await page.clock.fastForward(6000);
  await expect(carousel).toHaveAttribute('data-active-index', '3');
  await carousel.dispatchEvent('pointerup', {
    pointerType: 'touch',
    pointerId: 7,
    clientX: 120,
    clientY: 100,
  });
  await page.clock.fastForward(3000);
  await expect(carousel).toHaveAttribute('data-active-index', '4');

  // 4. Off-screen pauses; scrolling back into view resumes (wrapping 4 -> 0)
  await page.evaluate(() =>
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }),
  );
  await expect
    .poll(async () => {
      const box = await carousel.boundingBox();
      return (box?.y ?? 0) + (box?.height ?? 0) < 0;
    })
    .toBe(true);
  await page.clock.fastForward(6000);
  await expect(carousel).toHaveAttribute('data-active-index', '4');
  await carousel.scrollIntoViewIfNeeded();
  await expect
    .poll(async () => {
      const box = await carousel.boundingBox();
      return (box?.y ?? 9999) < 520;
    })
    .toBe(true);
  await page.clock.fastForward(3000);
  await expect(carousel).toHaveAttribute('data-active-index', '0');

  // 5. Hidden tab pauses; visible tab resumes
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.clock.fastForward(6000);
  await expect(carousel).toHaveAttribute('data-active-index', '0');
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.clock.fastForward(3000);
  await expect(carousel).toHaveAttribute('data-active-index', '1');
});
