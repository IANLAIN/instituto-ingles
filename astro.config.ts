import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import { SITE_BASE, SITE_URL } from './src/data/site';
import { DEFAULT_LOCALE, LOCALES } from './src/i18n/config';
import { sitemapAlternates } from './src/i18n/sitemap';

export default defineConfig({
  site: SITE_URL,
  base: SITE_BASE,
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
