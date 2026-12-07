/** Supported locales. The first one is the default and the fallback. */
export const LOCALES = ['es', 'en'] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'es';

/** localStorage key that stores the language chosen manually by the visitor. */
export const LOCALE_STORAGE_KEY = 'preferred-locale';

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value);
}
