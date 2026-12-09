import { readdirSync, readFileSync } from 'node:fs';
import { basename, join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ICONS } from '../../src/components/ui/icons';
import { getContactCards, getFooterContact, getFooterSocials } from '../../src/data/contact';
import { COURSES } from '../../src/data/courses';
import { GALLERIES } from '../../src/data/galleries';
import { formatPageTitle, INSTITUTE } from '../../src/data/institute';
import {
  emailHref,
  instagramHandle,
  landlinePhoneHref,
  mapsHref,
  mobilePhoneHref,
  whatsappHref,
} from '../../src/data/links';
import { PROGRAMS } from '../../src/data/programs';
import { format, getDictionary } from '../../src/i18n';

const ROOT = process.cwd();

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

describe('official data, links and codebase hygiene', () => {
  it('produces the exact official institutional, contact, social and WhatsApp URLs', () => {
    expect(INSTITUTE.foundingYear).toBe(1994);
    expect(INSTITUTE.licenses).toEqual({ operating: '0857', program: '699' });
    expect(INSTITUTE.standards.ntc).toEqual(['5555', '5580']);
    expect(INSTITUTE.address.street).toBe('Calle 8 Bis # 3A - 52');
    expect(mobilePhoneHref).toBe('tel:+573165365863');
    expect(landlinePhoneHref).toBe('tel:+576022138596');
    expect(emailHref).toBe('mailto:instituto.aeiweb@gmail.com');
    expect(formatPageTitle('Inicio')).toBe('Instituto de Inglés | Inicio');
    expect(formatPageTitle('Courses')).toBe('Instituto de Inglés | Courses');
    expect(formatPageTitle('Página no encontrada')).toBe('Instituto de Inglés | Página no encontrada');

    const esDict = getDictionary('es');
    const enDict = getDictionary('en');
    expect(whatsappHref(esDict.whatsapp.messages.general)).toBe(
      'https://wa.me/573165365863?text=Hola%2C%20me%20gustar%C3%ADa%20aprender%20ingl%C3%A9s',
    );
    expect(whatsappHref(enDict.whatsapp.messages.general)).toBe(
      'https://wa.me/573165365863?text=Hello%2C%20I%20would%20like%20to%20learn%20English',
    );
    expect(whatsappHref(format(esDict.whatsapp.messages.level, { nivel: 'B2' }))).toContain(
      encodeURIComponent('Hola, quiero información del nivel B2'),
    );
    expect(whatsappHref(enDict.whatsapp.messages.enrollment)).toContain(
      encodeURIComponent('Hello, I would like to ask about fees, schedules and payment methods'),
    );

    expect(INSTITUTE.instagram).toBe('https://www.instagram.com/institutoinglescartago/');
    expect(instagramHandle).toBe('@institutoinglescartago');
    expect(INSTITUTE.youtube).toBe('https://youtube.com/@institutodeingles3131');
    expect(mapsHref).toContain(encodeURIComponent('Calle 8 Bis # 3A - 52'));
    expect(mapsHref).toBe(
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        'Instituto de Inglés, Calle 8 Bis # 3A - 52, Cartago, Valle del Cauca, Colombia',
      )}`,
    );
    expect(mapsHref).not.toContain('Cra. 8 Bis #3b-50');
    expect(COURSES).toEqual(['A1', 'A2', 'B1', 'B2', 'C1']);
    expect(PROGRAMS.map((p) => p.id)).toEqual(['children', 'youthAdults']);
    expect(Object.values(GALLERIES).map((images) => images.length)).toEqual([2, 5, 3]);
    expect(getContactCards(esDict).map((c) => c.id)).toEqual(['address', 'phone', 'instagram']);
    expect(getFooterContact(esDict).phones).toHaveLength(2);
    expect(getFooterSocials(esDict).map((s) => s.id)).toEqual(['instagram', 'youtube']);
  });

  it('enforces palette tokens, <=150 lines per file, no obsolete terms and exact README', () => {
    const codeFiles = walk(join(ROOT, 'src')).filter((file) => /\.(astro|ts|css)$/.test(file));
    for (const file of codeFiles) {
      const rel = relative(ROOT, file);
      const content = readFileSync(file, 'utf8');
      const lines = content.split('\n').length - (content.endsWith('\n') ? 1 : 0);
      expect(lines, `${rel} exceeds 150 lines`).toBeLessThanOrEqual(150);
      expect(content, `${rel} contains obsolete term`).not.toMatch(/\bCra\.|\b0858\b|moodle/i);

      if (rel !== 'src/styles/tokens.css') {
        expect(content, `${rel} contains raw hex/rgb/hsl color`).not.toMatch(
          /#[0-9a-fA-F]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/,
        );
      }
    }

    const tokens = readFileSync(join(ROOT, 'src/styles/tokens.css'), 'utf8');
    const hexes = [...tokens.matchAll(/#[0-9a-fA-F]{6}\b/g)].map((m) => m[0].toLowerCase()).sort();
    expect(hexes).toEqual(['#052779', '#7c091a', '#d6dae2', '#e6b422', '#f4f5f7', '#fbefc4', '#ffffff']);

    const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
    expect(readme).toBe(
      '# <img src="src/assets/images/logo_instituto.png" alt="Logo" width="48"> Instituto de Inglés\n',
    );
  });

  it('leaves zero unused components, icons or translation keys in src/', () => {
    const allFiles = walk(join(ROOT, 'src')).filter((file) => /\.(astro|ts)$/.test(file));
    const entries = allFiles.map((file) => ({
      rel: relative(ROOT, file),
      text: readFileSync(file, 'utf8'),
    }));

    for (const entry of entries.filter(
      (e) => e.rel.startsWith('src/components/') && e.rel.endsWith('.astro'),
    )) {
      const name = basename(entry.rel);
      const referenced = entries.some((other) => other.rel !== entry.rel && other.text.includes(name));
      expect(referenced, `Unused component: ${entry.rel}`).toBe(true);
    }

    const nonIconSource = entries
      .filter((e) => e.rel !== 'src/components/ui/icons.ts')
      .map((e) => e.text)
      .join('\n');
    for (const icon of Object.keys(ICONS)) {
      expect(nonIconSource.includes(`'${icon}'`) || nonIconSource.includes(`"${icon}"`)).toBe(true);
    }

    const nonI18nSource = entries
      .filter((e) => !e.rel.startsWith('src/i18n/'))
      .map((e) => e.text)
      .join('\n');
    const collectPaths = (obj: Record<string, unknown>, prefix = ''): string[] =>
      Object.entries(obj).flatMap(([k, v]) => {
        const next = prefix ? `${prefix}.${k}` : k;
        return typeof v === 'object' && v !== null
          ? collectPaths(v as Record<string, unknown>, next)
          : [next];
      });
    const dynamicIds = new Set<string>([
      ...COURSES,
      ...PROGRAMS.map((p) => p.id),
      ...PROGRAMS.map((p) => p.messageKey),
      ...Object.keys(GALLERIES),
    ]);
    for (const keyPath of collectPaths(getDictionary('es') as unknown as Record<string, unknown>)) {
      const segments = keyPath.split('.');
      const leaf = segments.at(-1) ?? keyPath;
      const parent = segments.at(-2) ?? '';
      expect(
        nonI18nSource.includes(`.${leaf}`) ||
          nonI18nSource.includes(`[${leaf}]`) ||
          dynamicIds.has(leaf) ||
          dynamicIds.has(parent),
        `Unused translation key: ${keyPath}`,
      ).toBe(true);
    }
  });
});
