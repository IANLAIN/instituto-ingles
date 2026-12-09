import { expect, test } from '@playwright/test';
import { withBase } from '../../src/i18n/routing';

test('places one bilingual Home CTA below the carousel with exact motto and buttons', async ({
  page,
}) => {
  const locales = [
    {
      path: withBase('/es/'),
      motto: 'Inglés personalizado para tu vida desde 1994',
      primary: /Escríbenos por WhatsApp/,
      courses: 'Ver cursos',
      coursePath: withBase('/es/cursos/'),
    },
    {
      path: withBase('/en/'),
      motto: 'Personalized English for your life since 1994',
      primary: /Message us on WhatsApp/,
      courses: 'View courses',
      coursePath: withBase('/en/courses/'),
    },
  ] as const;

  for (const locale of locales) {
    await page.goto(locale.path);
    const hero = page.locator('section[aria-labelledby="hero-title"]');
    const cta = hero.locator('[data-home-cta]');
    await expect(cta.locator('h2')).toHaveText(locale.motto);
    await expect(cta.getByRole('link', { name: locale.primary })).toHaveAttribute(
      'href',
      /^https:\/\/wa\.me\/573165365863\?text=/,
    );
    await expect(cta.getByRole('link', { name: locale.courses })).toHaveAttribute(
      'href',
      locale.coursePath,
    );
    await expect(hero.locator('a[href^="https://wa.me/"]')).toHaveCount(1);
    await expect(page.locator('main a[href^="https://wa.me/"]')).toHaveCount(1);

    const ordered = await hero.evaluate((element) => {
      const banner = element.querySelector('[data-hero-banner]');
      const carousel = element.querySelector('[data-photo-carousel]');
      const card = element.querySelector('[data-home-cta]');
      return Boolean(
        banner &&
        carousel &&
        card &&
        banner.compareDocumentPosition(carousel) & Node.DOCUMENT_POSITION_FOLLOWING &&
        carousel.compareDocumentPosition(card) & Node.DOCUMENT_POSITION_FOLLOWING,
      );
    });
    expect(ordered).toBe(true);
  }
});
