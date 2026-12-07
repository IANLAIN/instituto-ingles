import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import { DEFAULT_LOCALE, LOCALES } from './src/i18n/config';
import { sitemapAlternates } from './src/i18n/sitemap';

// ⚠️ SITE URL — the only place where the public domain is defined.
// Replace it when the final domain exists; canonicals, hreflang, Open Graph,
// sitemap and robots.txt are all derived from this value.
const SITE_URL = 'https://example.com';

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'always',
  build: { inlineStylesheets: 'always' },
  i18n: {
    locales: [...LOCALES],
    defaultLocale: DEFAULT_LOCALE,
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: false },
  },
  integrations: [
    sitemap({
      serialize: (item) => {
        const links = sitemapAlternates(item.url);
        return links ? { ...item, links } : item;
      },
    }),
  ],
  vite: { plugins: [tailwindcss()] },
});
