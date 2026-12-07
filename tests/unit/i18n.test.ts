import { describe, expect, it } from 'vitest';
import { DEFAULT_LOCALE, isLocale, LOCALES } from '../../src/i18n/config';
import { detectLocale } from '../../src/i18n/detect';
import { format, getDictionary, otherLocales } from '../../src/i18n';
import { readStoredLocale, storeLocale } from '../../src/scripts/locale-storage';

function collectKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([key, value]) => {
    const next = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'object' && value !== null) {
      return collectKeys(value as Record<string, unknown>, next);
    }
    return [next];
  });
}

function collectValues(obj: Record<string, unknown>): unknown[] {
  return Object.values(obj).flatMap((value) =>
    typeof value === 'object' && value !== null
      ? collectValues(value as Record<string, unknown>)
      : [value],
  );
}

describe('i18n utilities and locale detection', () => {
  it('validates supported locales strictly', () => {
    expect(isLocale('es')).toBe(true);
    expect(isLocale('en')).toBe(true);
    expect(isLocale('fr')).toBe(false);
    expect(isLocale(null)).toBe(false);
    expect(otherLocales('es')).toEqual(['en']);
    expect(otherLocales('en')).toEqual(['es']);
  });

  it('replaces known placeholders and preserves unknown ones', () => {
    expect(format('Nivel {level} ({unknown})', { level: 'B2' })).toBe('Nivel B2 ({unknown})');
  });

  it('detects device locale with regional tags, fallback and stored override', () => {
    expect(detectLocale(['es-CO', 'en-US'])).toBe('es');
    expect(detectLocale(['en-GB', 'es-ES'])).toBe('en');
    expect(detectLocale(['fr-FR', 'en-US'])).toBe('en');
    expect(detectLocale(['pt-BR', 'de-DE'])).toBe(DEFAULT_LOCALE);
    expect(detectLocale([])).toBe(DEFAULT_LOCALE);
    expect(detectLocale(['en-US'], 'es')).toBe('es');
    expect(detectLocale(['es-CO'], 'en')).toBe('en');
  });

  it('handles unavailable or throwing localStorage gracefully', () => {
    expect(readStoredLocale()).toBeUndefined();
    expect(() => storeLocale('en')).not.toThrow();

    const memory = new Map<string, string>();
    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      value: {
        localStorage: {
          getItem: (key: string) => memory.get(key) ?? null,
          setItem: (key: string, val: string) => memory.set(key, val),
        },
      },
    });
    storeLocale('en');
    expect(readStoredLocale()).toBe('en');

    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      value: {
        localStorage: {
          getItem: () => {
            throw new Error('SecurityError');
          },
          setItem: () => {
            throw new Error('SecurityError');
          },
        },
      },
    });
    expect(readStoredLocale()).toBeUndefined();
    expect(() => storeLocale('es')).not.toThrow();
  });

  it('keeps identical non-empty translation keys across every locale', () => {
    const baseKeys = collectKeys(getDictionary(DEFAULT_LOCALE) as unknown as Record<string, unknown>);
    expect(baseKeys.length).toBeGreaterThan(20);

    for (const locale of LOCALES) {
      const dict = getDictionary(locale) as unknown as Record<string, unknown>;
      expect(collectKeys(dict)).toEqual(baseKeys);
      for (const value of collectValues(dict)) {
        expect(typeof value).toBe('string');
        expect((value as string).trim().length).toBeGreaterThan(0);
      }
    }
  });
});
