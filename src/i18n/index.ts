import { LOCALES, type Locale } from './config';
import { en } from './en';
import { es } from './es';
import type { Dictionary } from './types';

const DICTIONARIES: Record<Locale, Dictionary> = { es, en };

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}

/** Locales other than the given one, in configuration order. */
export function otherLocales(locale: Locale): Locale[] {
  return LOCALES.filter((candidate) => candidate !== locale);
}

/** Replaces `{name}` placeholders; unknown placeholders are left untouched. */
export function format(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);
}
