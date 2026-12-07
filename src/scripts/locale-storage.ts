import { isLocale, LOCALE_STORAGE_KEY, type Locale } from '../i18n/config';

/** Reads the manual language choice; tolerates a missing or blocked localStorage. */
export function readStoredLocale(): Locale | undefined {
  try {
    const value = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return isLocale(value) ? value : undefined;
  } catch {
    return undefined;
  }
}

/** Remembers the manual language choice when storage is available. */
export function storeLocale(locale: Locale): void {
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Storage unavailable (private mode, disabled): the choice is just not remembered.
  }
}
