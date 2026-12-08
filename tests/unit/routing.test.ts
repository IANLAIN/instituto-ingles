import { describe, expect, it } from 'vitest';
import { PAGES } from '../../src/data/routes';
import { LOCALES } from '../../src/i18n/config';
import { alternatesFor, matchPath, pathFor, staticPathsFor } from '../../src/i18n/routing';
import { sitemapAlternates } from '../../src/i18n/sitemap';

describe('route map and localized URL helpers', () => {
  it('generates the exact six official localized paths', () => {
    expect(pathFor('home', 'es')).toBe('/es/');
    expect(pathFor('courses', 'es')).toBe('/es/cursos/');
    expect(pathFor('contact', 'es')).toBe('/es/contacto/');
    expect(pathFor('home', 'en')).toBe('/en/');
    expect(pathFor('courses', 'en')).toBe('/en/courses/');
    expect(pathFor('contact', 'en')).toBe('/en/contact/');
  });

  it('builds bidirectional alternates for every section', () => {
    expect(alternatesFor('courses')).toEqual({
      es: '/es/cursos/',
      en: '/en/courses/',
    });
    expect(alternatesFor('contact')).toEqual({
      es: '/es/contacto/',
      en: '/en/contact/',
    });
  });

  it('matches localized paths with or without trailing slash', () => {
    expect(matchPath('/es/cursos/')).toEqual({ page: 'courses', locale: 'es' });
    expect(matchPath('/en/contact')).toEqual({ page: 'contact', locale: 'en' });
    expect(matchPath('/fr/')).toBeUndefined();
    expect(matchPath('/')).toBeUndefined();
  });

  it('creates static path definitions for every page and locale', () => {
    for (const page of PAGES) {
      const entries = staticPathsFor(page);
      expect(entries).toHaveLength(LOCALES.length);
      expect(entries.map((entry) => entry.props.lang)).toEqual([...LOCALES]);
    }
  });

  it('generates reciprocal hreflang links including root / and excludes unknown paths', () => {
    expect(sitemapAlternates('https://example.com/es/cursos/')).toEqual([
      { url: 'https://example.com/es/cursos/', lang: 'es' },
      { url: 'https://example.com/en/courses/', lang: 'en' },
      { url: 'https://example.com/', lang: 'x-default' },
    ]);
    expect(sitemapAlternates('https://example.com/')).toEqual([
      { url: 'https://example.com/es/', lang: 'es' },
      { url: 'https://example.com/en/', lang: 'en' },
      { url: 'https://example.com/', lang: 'x-default' },
    ]);
    expect(sitemapAlternates('https://example.com/404')).toBeUndefined();
  });
});
