import { DEFAULT_LOCALE, isLocale, type Locale } from './config';

/**
 * Picks the locale for a visitor landing on `/`.
 * A stored manual choice wins; otherwise the first device language whose
 * primary subtag is supported (`es-CO` → `es`); otherwise the default.
 */
export function detectLocale(languages: readonly string[], stored?: Locale): Locale {
  if (stored) return stored;
  for (const tag of languages) {
    const primary = tag.toLowerCase().split('-')[0];
    if (isLocale(primary)) return primary;
  }
  return DEFAULT_LOCALE;
}
