import { LOCALES } from './config';
import { alternatesFor, matchPath } from './routing';

/** hreflang alternates of an absolute page URL, in the shape @astrojs/sitemap expects. */
export function sitemapAlternates(url: string): { url: string; lang: string }[] | undefined {
  const { origin, pathname } = new URL(url);
  const match = matchPath(pathname);
  if (!match) return undefined;
  const alternates = alternatesFor(match.page);
  return [
    ...LOCALES.map((locale) => ({ url: `${origin}${alternates[locale]}`, lang: locale })),
    { url: `${origin}/`, lang: 'x-default' },
  ];
}
