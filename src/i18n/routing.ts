import { PAGES, ROUTES, type PageKey } from '../data/routes';
import { LOCALES, type Locale } from './config';

/** Root-relative URL of a page in a locale, always with a trailing slash. */
export function pathFor(page: PageKey, locale: Locale): string {
  const slug = ROUTES[page][locale];
  return slug ? `/${locale}/${slug}/` : `/${locale}/`;
}

/** Same page in every locale, used for hreflang and the language switcher. */
export function alternatesFor(page: PageKey): Record<Locale, string> {
  return Object.fromEntries(LOCALES.map((locale) => [locale, pathFor(page, locale)])) as Record<
    Locale,
    string
  >;
}

/** Finds which page and locale a root-relative path belongs to. */
export function matchPath(pathname: string): { page: PageKey; locale: Locale } | undefined {
  const normalized = pathname.endsWith('/') ? pathname : `${pathname}/`;
  for (const page of PAGES) {
    for (const locale of LOCALES) {
      if (pathFor(page, locale) === normalized) return { page, locale };
    }
  }
  return undefined;
}

/**
 * `getStaticPaths` entries for a page. The slug param is named after the
 * page key so each section keeps its own route file (and its own bundle).
 */
export function staticPathsFor(page: PageKey) {
  return LOCALES.map((locale) => ({
    params: { lang: locale, [page]: ROUTES[page][locale] || undefined },
    props: { lang: locale },
  }));
}
