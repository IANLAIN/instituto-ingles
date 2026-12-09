import { expect, test } from '@playwright/test';
import { withBase } from '../../src/i18n/routing';

declare global {
  interface Window {
    __carouselIntervals: Map<number, number>;
  }
}

test('pauses autoplay while zoomed, restores focus, and resumes after focus leaves', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const active = new Map<number, number>();
    window.__carouselIntervals = active;
    const nativeSetInterval = window.setInterval.bind(window);
    const nativeClearInterval = window.clearInterval.bind(window);
    window.setInterval = ((handler: TimerHandler, timeout?: number) => {
      const id = nativeSetInterval(handler, timeout);
      active.set(id, timeout ?? 0);
      return id;
    }) as typeof window.setInterval;
    window.clearInterval = ((id?: number) => {
      if (id !== undefined) active.delete(id);
      nativeClearInterval(id);
    }) as typeof window.clearInterval;
  });

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(withBase('/es/'));
  const carousel = page.locator('[data-photo-carousel][data-gallery="home"]');
  await carousel.scrollIntoViewIfNeeded();
  await page.mouse.move(0, 0);
  const activeIntervals = () => page.evaluate(() => [...window.__carouselIntervals.values()]);
  const expectIntervals = (intervals: number[]) => expect.poll(activeIntervals).toEqual(intervals);
  await expectIntervals([3000]);

  const trigger = carousel.locator('[data-position="active"] [data-carousel-zoom]');
  await trigger.click();
  const dialog = carousel.locator('[data-carousel-dialog]');
  await expect(dialog).toBeVisible();
  await expectIntervals([]);

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await expectIntervals([]);
  await trigger.evaluate((element: HTMLAnchorElement) => element.blur());
  await page.mouse.move(0, 0);
  await expectIntervals([3000]);
});
