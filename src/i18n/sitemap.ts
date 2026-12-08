import { LOCALES } from './config';
import { alternatesFor, matchPath } from './routing';

/** hreflang alternates of an absolute page URL, including the `x-default` root `/`. */
export function sitemapAlternates(url: string): { url: string; lang: string }[] | undefined {
  const { origin, pathname } = new URL(url);
  const page = pathname === '/' ? 'home' : matchPath(pathname)?.page;
  if (!page) return undefined;
  const alternates = alternatesFor(page);
  return [
    ...LOCALES.map((locale) => ({ url: `${origin}${alternates[locale]}`, lang: locale })),
    { url: `${origin}/`, lang: 'x-default' },
  ];
}
