import { expect, test } from '@playwright/test';

test('places one bilingual Home CTA below the carousel without duplicate WhatsApp links', async ({
  page,
}) => {
  const locales = [
    {
      path: '/es/',
      motto: 'Inglés personalizado para tu vida desde 1994',
      inquiry: /Consulta valores y horarios por WhatsApp/,
      courses: 'Ver cursos',
      coursePath: '/es/cursos/',
    },
    {
      path: '/en/',
      motto: 'Personalized English for your life since 1994',
      inquiry: /Ask about fees and schedules on WhatsApp/,
      courses: 'View courses',
      coursePath: '/en/courses/',
    },
  ] as const;

  for (const locale of locales) {
    await page.goto(locale.path);
    const hero = page.locator('section[aria-labelledby="hero-title"]');
    const cta = hero.locator('[data-home-cta]');
    await expect(cta.locator('h2')).toHaveText(locale.motto);
    await expect(cta.getByRole('link', { name: locale.inquiry })).toHaveAttribute(
      'href',
      /^https:\/\/wa\.me\/573165365863\?text=/,
    );
    await expect(cta.getByRole('link', { name: locale.courses })).toHaveAttribute(
      'href',
      locale.coursePath,
    );
    await expect(hero.locator('a[href^="https://wa.me/"]')).toHaveCount(1);
    await expect(page.locator('main a[href^="https://wa.me/"]')).toHaveCount(1);

    const ctaFollowsCarousel = await hero.evaluate((element) => {
      const carousel = element.querySelector('[data-photo-carousel]');
      const cta = element.querySelector('[data-home-cta]');
      return Boolean(
        carousel && cta && carousel.compareDocumentPosition(cta) & Node.DOCUMENT_POSITION_FOLLOWING,
      );
    });
    expect(ctaFollowsCarousel).toBe(true);
  }
});
