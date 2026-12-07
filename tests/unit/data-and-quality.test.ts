import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { COURSES } from '../../src/data/courses';
import { INSTITUTE } from '../../src/data/institute';
import { mapsHref, phoneHref, whatsappHref } from '../../src/data/links';
import { getDictionary } from '../../src/i18n';

const ROOT = process.cwd();

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

describe('official data, links and codebase hygiene', () => {
  it('produces the exact official contact and WhatsApp URLs without tracking', () => {
    expect(phoneHref).toBe('tel:+573165365863');
    expect(whatsappHref(getDictionary('es').whatsapp.message)).toBe(
      'https://wa.me/573165365863?text=Hola%2C%20me%20gustar%C3%ADa%20aprender%20ingl%C3%A9s',
    );
    expect(whatsappHref(getDictionary('en').whatsapp.message)).toBe(
      'https://wa.me/573165365863?text=Hello%2C%20I%20would%20like%20to%20learn%20English',
    );
    expect(INSTITUTE.youtube).toBe('https://youtube.com/@institutodeingles3131');
    expect(mapsHref).toContain('https://www.google.com/maps/search/?api=1&query=');
    expect(mapsHref).toContain(encodeURIComponent(INSTITUTE.address.street));
    expect(COURSES).toEqual(['A1', 'A2', 'B1', 'B2', 'C1']);
  });

  it('enforces palette tokens, <=150 lines per code file and exact README', () => {
    const codeFiles = walk(join(ROOT, 'src')).filter((file) => /\.(astro|ts|css)$/.test(file));
    for (const file of codeFiles) {
      const rel = relative(ROOT, file);
      const content = readFileSync(file, 'utf8');
      const lines = content.split('\n').length - (content.endsWith('\n') ? 1 : 0);
      expect(lines, `${rel} exceeds 150 lines`).toBeLessThanOrEqual(150);

      if (rel !== 'src/styles/tokens.css') {
        expect(content, `${rel} contains raw hex/rgb/hsl color`).not.toMatch(
          /#[0-9a-fA-F]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/,
        );
      }
    }

    const tokens = readFileSync(join(ROOT, 'src/styles/tokens.css'), 'utf8');
    const hexes = [...tokens.matchAll(/#[0-9a-fA-F]{6}\b/g)].map((m) => m[0].toLowerCase()).sort();
    expect(hexes).toEqual(['#052779', '#7c091a', '#ffffff']);

    const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
    expect(readme).toBe(
      '# <img src="src/assets/images/logo_instituto.png" alt="Logo" width="48"> Instituto de Inglés\n',
    );
  });
});
