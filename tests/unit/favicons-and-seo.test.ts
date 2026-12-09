import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { withBase } from '../../src/i18n/routing';

const PUBLIC_DIR = join(process.cwd(), 'public');

describe('reproducible favicons and webmanifest in public/', () => {
  it('packs 16x16, 32x32 and 48x48 PNG frames inside public/favicon.ico', async () => {
    const ico = readFileSync(join(PUBLIC_DIR, 'favicon.ico'));
    expect(ico.readUInt16LE(0)).toBe(0);
    expect(ico.readUInt16LE(2)).toBe(1);
    expect(ico.readUInt16LE(4)).toBe(3);

    const expectedSizes = [16, 32, 48];
    for (const [index, expectedSize] of expectedSizes.entries()) {
      const base = 6 + index * 16;
      expect(ico.readUInt8(base)).toBe(expectedSize);
      expect(ico.readUInt8(base + 1)).toBe(expectedSize);
      const length = ico.readUInt32LE(base + 8);
      const offset = ico.readUInt32LE(base + 12);
      const meta = await sharp(ico.subarray(offset, offset + length)).metadata();
      expect(meta.format).toBe('png');
      expect(meta.width).toBe(expectedSize);
      expect(meta.height).toBe(expectedSize);
    }
  });

  it('provides square PNG icons (48, 96, 180, 192, 512) without enlarging logo_instituto.png', async () => {
    const sourceMeta = await sharp(
      join(process.cwd(), 'src/assets/images/logo_instituto.png'),
    ).metadata();
    expect(sourceMeta.width).toBeGreaterThanOrEqual(512);
    expect(sourceMeta.height).toBeGreaterThanOrEqual(512);

    const targets = [
      { file: 'favicon-48x48.png', size: 48 },
      { file: 'favicon-96x96.png', size: 96 },
      { file: 'apple-touch-icon.png', size: 180 },
      { file: 'favicon-192x192.png', size: 192 },
      { file: 'favicon-512x512.png', size: 512 },
    ] as const;

    for (const target of targets) {
      const meta = await sharp(join(PUBLIC_DIR, target.file)).metadata();
      expect(meta.format).toBe('png');
      expect(meta.width).toBe(target.size);
      expect(meta.height).toBe(target.size);
    }

    const manifest = JSON.parse(readFileSync(join(PUBLIC_DIR, 'site.webmanifest'), 'utf8')) as {
      name: string;
      start_url: string;
      scope: string;
      icons: { src: string; sizes: string }[];
    };
    expect(manifest.name).toBe('Instituto de Inglés');
    expect(manifest.start_url).toBe(withBase('/'));
    expect(manifest.scope).toBe(withBase('/'));
    expect(manifest.icons.map((i) => i.src)).toEqual([
      withBase('/favicon-192x192.png'),
      withBase('/favicon-512x512.png'),
    ]);
  });
});
