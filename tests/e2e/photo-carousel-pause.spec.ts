import { expect, test } from '@playwright/test';

declare global {
  interface Window {
    __carouselIntervals: Map<number, number>;
  }
}

test('keeps one 3000 ms timer and clears it for interaction and visibility pauses', async ({ page }) => {
  await page.addInitScript(() => {
    const active = new Map<number, number>();
    window.__carouselIntervals = active;
    const setInterval = window.setInterval.bind(window);
    const clearInterval = window.clearInterval.bind(window);

    window.setInterval = ((handler: TimerHandler, timeout?: number) => {
      const id = setInterval(handler, timeout);
      active.set(id, timeout ?? 0);
      return id;
    }) as typeof window.setInterval;
    window.clearInterval = ((id?: number) => {
      if (id !== undefined) active.delete(id);
      clearInterval(id);
    }) as typeof window.clearInterval;
  });

  await page.setViewportSize({ width: 1280, height: 480 });
  await page.goto('/es/cursos/');
  const carousel = page.locator('[data-photo-carousel][data-gallery="children"]');
  const activeIntervals = () => page.evaluate(() => [...window.__carouselIntervals.values()]);
  const expectIntervals = (intervals: number[]) => expect.poll(activeIntervals).toEqual(intervals);

  await carousel.scrollIntoViewIfNeeded();
  await page.mouse.move(0, 0);
  await expectIntervals([3000]);

  await carousel.hover();
  await expectIntervals([]);
  await page.mouse.move(0, 0);
  await expectIntervals([3000]);

  await carousel.focus();
  await expectIntervals([]);
  await carousel.evaluate((element) => (element as HTMLElement).blur());
  await expectIntervals([3000]);

  await carousel.dispatchEvent('pointerdown', {
    pointerType: 'touch',
    pointerId: 7,
    clientX: 120,
  });
  await expectIntervals([]);
  await carousel.dispatchEvent('pointerup', {
    pointerType: 'touch',
    pointerId: 7,
    clientX: 120,
  });
  await expectIntervals([3000]);

  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expectIntervals([]);
  await carousel.scrollIntoViewIfNeeded();
  await expectIntervals([3000]);

  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expectIntervals([]);
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expectIntervals([3000]);
});
