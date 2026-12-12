import { expect, test } from '@playwright/test';
import { mapsHref } from '../../src/data/links';
import { withBase } from '../../src/i18n/routing';

const WA_BASE = 'https://wa.me/573165365863?text=';
const wa = (msg: string) => `${WA_BASE}${encodeURIComponent(msg)}`;
const IG_URL = 'https://www.instagram.com/institutoinglescartago/';
const YT_URL = 'https://youtube.com/@institutodeingles3131';

test.describe('courses programs/CEFR/enrollment, contact pyramid, footer and WhatsApp float', () => {
  test('renders both official programs, five CEFR levels and three enrollment steps with exact WhatsApp links', async ({
    page,
  }) => {
    await page.goto(withBase('/es/cursos/'));
    await expect(page.locator('main')).toContainText('Programa General Niños');
    await expect(page.locator('main')).toContainText('Programa General Jóvenes y Adultos');
    await expect(
      page.locator(`main a[href="${wa('Hola, quiero información del programa para niños')}"]`),
    ).toBeVisible();
    await expect(
      page.locator(
        `main a[href="${wa('Hola, quiero información del programa para jóvenes y adultos')}"]`,
      ),
    ).toBeVisible();

    await expect(page.locator('main h2#levels-title')).toHaveText(
      'Marco Común Europeo de Referencia (MCER)',
    );
    for (const level of ['A1', 'A2', 'B1', 'B2', 'C1']) {
      await expect(
        page.locator(`main a[href="${wa(`Hola, quiero información del nivel ${level}`)}"]`),
      ).toBeVisible();
    }

    await expect(page.locator('main h2#enrollment-title')).toHaveText('Requisitos de inscripción');
    await expect(page.locator('main ol > li')).toHaveCount(3);
    await expect(
      page.locator(`main a[href="${wa('Hola, quiero consultar valores, horarios y formas de pago')}"]`),
    ).toContainText('Consulta valores y horarios por WhatsApp');

    await page.goto(withBase('/en/courses/'));
    await expect(
      page.locator(
        `main a[href="${wa("Hello, I would like information about the children's program")}"]`,
      ),
    ).toBeVisible();
    await expect(
      page.locator(`main a[href="${wa('Hello, I would like information about level C1')}"]`),
    ).toBeVisible();
  });

  test('renders the team, inverted pyramid with mobile + landline phones and centered footer', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(withBase('/es/'));

    const teamCards = page.locator('[data-team-card]');
    await expect(teamCards).toHaveCount(4);
    await expect(page.locator('[data-team-card="sandra-baldion-franco"]')).toContainText('Directora');
    await expect(page.locator('[data-team-card="sara"]')).toContainText('Profesora');
    await expect(page.locator('[data-team-card="santiago"]')).toContainText('Profesor');
    await expect(page.locator('[data-team-card="felipe-ochoa"]')).not.toContainText(/Director|Profesor/);
    const teamBoxes = await teamCards.evaluateAll((cards) =>
      cards.map((card) => {
        const box = card.getBoundingClientRect();
        return { width: box.width, height: box.height };
      }),
    );
    const [referenceBox] = teamBoxes;
    expect(referenceBox).toBeDefined();
    if (!referenceBox) throw new Error('Expected team cards to render');
    expect(teamBoxes.every((box) => Math.abs(box.width - referenceBox.width) < 2)).toBe(true);
    expect(teamBoxes.every((box) => Math.abs(box.height - referenceBox.height) < 2)).toBe(true);
    await expect(page.locator('[data-team-card="felipe-ochoa"]')).toContainText('FO');

    await page.goto(withBase('/es/contacto/'));
    await expect(page.locator('main')).toContainText('Calle 8 Bis # 3A - 52');

    const cards = page.locator('main section[aria-label] > div > ul > li');
    await expect(cards).toHaveCount(3);

    const b0 = await cards.nth(0).boundingBox();
    const b1 = await cards.nth(1).boundingBox();
    const b2 = await cards.nth(2).boundingBox();
    expect(b0 && b1 && b2).toBeTruthy();
    if (b0 && b1 && b2) {
      expect(Math.abs(b0.y - b1.y)).toBeLessThan(2);
      expect(b2.y).toBeGreaterThan(b0.y + b0.height);
      expect(b2.x).toBeGreaterThan(b0.x + 20);
      expect(b2.x).toBeLessThan(b1.x - 20);
    }

    await expect(page.locator('main a[href*="google.com/maps/search/"]')).toHaveAttribute(
      'href',
      mapsHref,
    );
    await expect(page.locator('main a[href="tel:+573165365863"]')).toContainText('Celular');
    await expect(page.locator('main a[href="tel:+576022138596"]')).toContainText('Teléfono fijo');
    await expect(page.locator(`main a[href="${IG_URL}"]`)).toBeVisible();

    const footer = page.locator('footer');
    const footerNavItems = footer.locator('nav ul > li');
    const navY = await footerNavItems.evaluateAll((els) =>
      els.map((el) => Math.round(el.getBoundingClientRect().top)),
    );
    expect(new Set(navY).size).toBe(1);
    await expect(footer).toContainText('Inglés personalizado para tu vida desde 1994');
    await expect(footer.locator('a[href*="wa.me"]')).toHaveCount(0);
    await expect(footer.locator('a[href*="google.com/maps/search/"]')).toHaveAttribute('href', mapsHref);
    await expect(footer.locator('a[href="tel:+573165365863"]')).toBeVisible();
    await expect(footer.locator('a[href="tel:+576022138596"]')).toBeVisible();
    await expect(footer.locator('a[href="mailto:instituto.aeiweb@gmail.com"]')).toBeVisible();
    await expect(footer.locator(`a[href="${IG_URL}"]`)).toHaveAccessibleName(/Instagram/);
    await expect(footer.locator(`a[href="${YT_URL}"]`)).toHaveAccessibleName(/YouTube/);
    await expect(footer).not.toContainText('youtube.com');
    await expect(footer).not.toContainText('instagram.com');

    await page.setViewportSize({ width: 375, height: 667 });
    const mobileNavY = await footerNavItems.evaluateAll((els) =>
      els.map((el) => Math.round(el.getBoundingClientRect().top)),
    );
    expect(new Set(mobileNavY).size).toBe(1);
  });

  test('keeps equal team cards in two columns on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 900 });
    await page.goto(withBase('/es/'));

    const teamCards = page.locator('[data-team-card]');
    await expect(teamCards).toHaveCount(4);
    const layout = await teamCards.evaluateAll((cards) => {
      const boxes = cards.map((card) => card.getBoundingClientRect());
      const firstCard = cards[0];
      if (!firstCard) throw new Error('Expected team cards to render');
      const grid = firstCard.parentElement?.parentElement;
      if (!grid) throw new Error('Expected team grid to render');
      const photo = firstCard.querySelector('img')?.getBoundingClientRect();
      const referenceBox = boxes[0];
      if (!referenceBox) throw new Error('Expected team card dimensions');
      return {
        columns: getComputedStyle(grid).gridTemplateColumns.split(' ').length,
        equalWidths: boxes.every((box) => Math.abs(box.width - referenceBox.width) < 2),
        equalHeights: boxes.every((box) => Math.abs(box.height - referenceBox.height) < 2),
        portraitRatio: photo ? photo.width / photo.height : 0,
      };
    });

    expect(layout.columns).toBe(2);
    expect(layout.equalWidths).toBe(true);
    expect(layout.equalHeights).toBe(true);
    expect(layout.portraitRatio).toBeCloseTo(0.8, 2);
  });

  test('keeps floating WhatsApp button animated, reduced-motion safe and non-overlapping with footer', async ({
    page,
  }) => {
    for (const path of [withBase('/es/'), withBase('/en/')]) {
      for (const width of [320, 375, 768, 1024, 1440, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));

        const overlaps = await page.evaluate(() => {
          const waRect = document.querySelector('[data-whatsapp-float]')?.getBoundingClientRect();
          if (!waRect) return true;
          const targets = document.querySelectorAll('footer a, footer p');
          return [...targets].some((el) => {
            const r = el.getBoundingClientRect();
            return !(
              r.right <= waRect.left ||
              r.left >= waRect.right ||
              r.bottom <= waRect.top ||
              r.top >= waRect.bottom
            );
          });
        });
        expect(overlaps, `WhatsApp float overlapped footer on ${path} at ${width}px`).toBe(false);
      }
    }

    const floatBtn = page.locator('[data-whatsapp-float]');
    await expect(floatBtn).toHaveAttribute('href', wa('Hello, I would like to learn English'));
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
