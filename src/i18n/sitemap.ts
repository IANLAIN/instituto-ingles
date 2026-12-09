import { LOCALES } from './config';
import { alternatesFor, isSiteRoot, matchPath, withBase } from './routing';

/** hreflang alternates of an absolute page URL, including the `x-default` site root. */
export function sitemapAlternates(url: string): { url: string; lang: string }[] | undefined {
  const { origin, pathname } = new URL(url);
  const page = isSiteRoot(pathname) ? 'home' : matchPath(pathname)?.page;
  if (!page) return undefined;
  const alternates = alternatesFor(page);
  return [
    ...LOCALES.map((locale) => ({ url: `${origin}${alternates[locale]}`, lang: locale })),
    { url: `${origin}${withBase('/')}`, lang: 'x-default' },
  ];
}
