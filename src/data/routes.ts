import type { Locale } from '../i18n/config';

/** The three sections of the site. */
export const PAGES = ['home', 'courses', 'contact'] as const;

export type PageKey = (typeof PAGES)[number];

/**
 * Single route map: localized slug of every page per locale.
 * An empty slug means the locale root (`/es/`, `/en/`).
 */
export const ROUTES: Record<PageKey, Record<Locale, string>> = {
  home: { es: '', en: '' },
  courses: { es: 'cursos', en: 'courses' },
  contact: { es: 'contacto', en: 'contact' },
};
