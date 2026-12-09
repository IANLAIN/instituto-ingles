import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const tokens = readFileSync(join(process.cwd(), 'src/styles/tokens.css'), 'utf8');
const colors = Object.fromEntries(
  [...tokens.matchAll(/--color-([\w-]+):\s*(#[0-9a-f]{6});/gi)].map(([, name, value]) => [name, value]),
) as Record<string, string>;

function color(name: string): string {
  const value = colors[name];
  if (!value) throw new Error(`Missing color token: ${name}`);
  return value;
}

function luminance(hex: string): number {
  const channel = (offset: number): number => {
    const value = Number.parseInt(hex.slice(offset + 1, offset + 3), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
}

function contrast(foreground: string, background: string): number {
  const foregroundValue = luminance(foreground);
  const backgroundValue = luminance(background);
  return (
    (Math.max(foregroundValue, backgroundValue) + 0.05) /
    (Math.min(foregroundValue, backgroundValue) + 0.05)
  );
}

describe('brand palette contrast', () => {
  it('keeps every used amber text and background pairing above WCAG AA', () => {
    const pairs: Array<[string, string]> = [
      [color('blue'), color('amber')],
      [color('wine'), color('amber')],
      [color('blue'), color('amber-light')],
      [color('wine'), color('amber-light')],
      [color('amber'), color('blue')],
      [color('amber-light'), color('blue')],
      [color('white'), color('wine')],
    ];

    for (const [foreground, background] of pairs) {
      expect(contrast(foreground, background), `${foreground} on ${background}`).toBeGreaterThanOrEqual(
        4.5,
      );
    }
  });
});
