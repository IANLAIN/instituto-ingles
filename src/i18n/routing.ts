import { PAGES, ROUTES, type PageKey } from '../data/routes';
import { SITE_BASE } from '../data/site';
import { LOCALES, type Locale } from './config';

const envBase = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL;
const rawBase = envBase && envBase !== '/' ? envBase : SITE_BASE;

/** Base path without trailing slash (`''` at root, `'/instituto-ingles'` on GitHub Pages). */
export const BASE_PREFIX = rawBase === '/' ? '' : rawBase.replace(/\/+$/, '');

/** Prepends the configured `base` (`import.meta.env.BASE_URL`) to a root-relative path. */
export function withBase(path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${BASE_PREFIX}${clean}`;
}

/** True when `pathname` is the site root (`/` or `/<base>/`). */
export function isSiteRoot(pathname: string): boolean {
  const normalized = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return normalized === withBase('/');
}

/** Public path of a localized page, including `base` and a trailing slash. */
export function pathFor(page: PageKey, locale: Locale): string {
  const slug = ROUTES[page][locale];
  return withBase(slug ? `/${locale}/${slug}/` : `/${locale}/`);
}

/** Same page in every locale, used for hreflang and the language switcher. */
export function alternatesFor(page: PageKey): Record<Locale, string> {
  return Object.fromEntries(LOCALES.map((locale) => [locale, pathFor(page, locale)])) as Record<
    Locale,
    string
  >;
}

/** Finds which page and locale a path (with `base`) belongs to. */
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
