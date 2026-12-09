import { describe, expect, it } from 'vitest';
import { PAGES } from '../../src/data/routes';
import { SITE_BASE, SITE_URL } from '../../src/data/site';
import { LOCALES } from '../../src/i18n/config';
import {
  alternatesFor,
  isSiteRoot,
  matchPath,
  pathFor,
  staticPathsFor,
  withBase,
} from '../../src/i18n/routing';
import { sitemapAlternates } from '../../src/i18n/sitemap';

describe('route map, base path and localized URL helpers', () => {
  it('prefixes every localized path and root helper with the configured base', () => {
    expect(withBase('/')).toBe(`${SITE_BASE}/`);
    expect(isSiteRoot(`${SITE_BASE}/`)).toBe(true);
    expect(isSiteRoot(SITE_BASE)).toBe(true);
    expect(isSiteRoot('/es/')).toBe(false);

    expect(pathFor('home', 'es')).toBe(`${SITE_BASE}/es/`);
    expect(pathFor('courses', 'es')).toBe(`${SITE_BASE}/es/cursos/`);
    expect(pathFor('contact', 'es')).toBe(`${SITE_BASE}/es/contacto/`);
    expect(pathFor('home', 'en')).toBe(`${SITE_BASE}/en/`);
    expect(pathFor('courses', 'en')).toBe(`${SITE_BASE}/en/courses/`);
    expect(pathFor('contact', 'en')).toBe(`${SITE_BASE}/en/contact/`);
  });

  it('builds bidirectional alternates for every section including base', () => {
    expect(alternatesFor('courses')).toEqual({
      es: `${SITE_BASE}/es/cursos/`,
      en: `${SITE_BASE}/en/courses/`,
    });
    expect(alternatesFor('contact')).toEqual({
      es: `${SITE_BASE}/es/contacto/`,
      en: `${SITE_BASE}/en/contact/`,
    });
  });

  it('matches localized paths under base with or without trailing slash', () => {
    expect(matchPath(`${SITE_BASE}/es/cursos/`)).toEqual({ page: 'courses', locale: 'es' });
    expect(matchPath(`${SITE_BASE}/en/contact`)).toEqual({ page: 'contact', locale: 'en' });
    expect(matchPath(`${SITE_BASE}/fr/`)).toBeUndefined();
    expect(matchPath(`${SITE_BASE}/`)).toBeUndefined();
  });

  it('creates static path definitions for every page and locale', () => {
    for (const page of PAGES) {
      const entries = staticPathsFor(page);
      expect(entries).toHaveLength(LOCALES.length);
      expect(entries.map((entry) => entry.props.lang)).toEqual([...LOCALES]);
    }
  });

  it('generates reciprocal hreflang links under SITE_URL + base and excludes unknown paths', () => {
    expect(sitemapAlternates(`${SITE_URL}${SITE_BASE}/es/cursos/`)).toEqual([
      { url: `${SITE_URL}${SITE_BASE}/es/cursos/`, lang: 'es' },
      { url: `${SITE_URL}${SITE_BASE}/en/courses/`, lang: 'en' },
      { url: `${SITE_URL}${SITE_BASE}/`, lang: 'x-default' },
    ]);
    expect(sitemapAlternates(`${SITE_URL}${SITE_BASE}/`)).toEqual([
      { url: `${SITE_URL}${SITE_BASE}/es/`, lang: 'es' },
      { url: `${SITE_URL}${SITE_BASE}/en/`, lang: 'en' },
      { url: `${SITE_URL}${SITE_BASE}/`, lang: 'x-default' },
    ]);
    expect(sitemapAlternates(`${SITE_URL}${SITE_BASE}/404`)).toBeUndefined();
  });
});
