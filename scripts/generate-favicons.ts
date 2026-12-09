import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { INSTITUTE } from '../src/data/institute.ts';
import { SITE_BASE } from '../src/data/site.ts';
import { es } from '../src/i18n/es.ts';

const ROOT = process.cwd();
const LOGO_PATH = join(ROOT, 'src/assets/images/logo_instituto.png');
const PUBLIC_DIR = join(ROOT, 'public');
const BASE_PREFIX = SITE_BASE === '/' ? '' : SITE_BASE.replace(/\/+$/, '');

const ICO_SIZES = [16, 32, 48] as const;
const PNG_TARGETS = [
  { size: 48, filename: 'favicon-48x48.png' },
  { size: 96, filename: 'favicon-96x96.png' },
  { size: 180, filename: 'apple-touch-icon.png' },
  { size: 192, filename: 'favicon-192x192.png' },
  { size: 512, filename: 'favicon-512x512.png' },
] as const;

async function renderSquarePng(size: number): Promise<Buffer> {
  return sharp(LOGO_PATH)
    .resize(size, size, {
      fit: 'contain',
      withoutEnlargement: true,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png({ compressionLevel: 9 })
    .toBuffer();
}

/** Packs PNG frames into a standard multi-resolution ICO binary container. */
function packIco(frames: readonly { size: number; data: Buffer }[]): Buffer {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(frames.length, 4);

  const directory = Buffer.alloc(16 * frames.length);
  let offset = 6 + directory.length;

  frames.forEach((frame, index) => {
    const base = index * 16;
    directory.writeUInt8(frame.size >= 256 ? 0 : frame.size, base);
    directory.writeUInt8(frame.size >= 256 ? 0 : frame.size, base + 1);
    directory.writeUInt8(0, base + 2);
    directory.writeUInt8(0, base + 3);
    directory.writeUInt16LE(1, base + 4);
    directory.writeUInt16LE(32, base + 6);
    directory.writeUInt32LE(frame.data.length, base + 8);
    directory.writeUInt32LE(offset, base + 12);
    offset += frame.data.length;
  });

  return Buffer.concat([header, directory, ...frames.map((frame) => frame.data)]);
}

function readTokenColor(tokenName: string): string {
  const css = readFileSync(join(ROOT, 'src/styles/tokens.css'), 'utf8');
  const match = new RegExp(`${tokenName}:\\s*(#[0-9a-fA-F]{6})`).exec(css);
  if (!match?.[1]) {
    throw new Error(`Missing token ${tokenName} in src/styles/tokens.css`);
  }
  return match[1];
}

async function main(): Promise<void> {
  const meta = await sharp(LOGO_PATH).metadata();
  const maxSourceSide = Math.min(meta.width, meta.height);
  if (maxSourceSide < 512) {
    process.stderr.write(
      `Warning: logo_instituto.png is ${String(meta.width)}x${String(meta.height)} (< 512px); capping output without enlarging.\n`,
    );
  }

  mkdirSync(PUBLIC_DIR, { recursive: true });

  const icoFrames = await Promise.all(
    ICO_SIZES.filter((size) => size <= maxSourceSide).map(async (size) => ({
      size,
      data: await renderSquarePng(size),
    })),
  );
  writeFileSync(join(PUBLIC_DIR, 'favicon.ico'), packIco(icoFrames));

  const generatedManifestIcons: { src: string; sizes: string; type: string }[] = [];
  for (const target of PNG_TARGETS) {
    if (target.size > maxSourceSide) continue;
    const png = await renderSquarePng(target.size);
    writeFileSync(join(PUBLIC_DIR, target.filename), png);
    if (target.size === 192 || target.size === 512) {
      generatedManifestIcons.push({
        src: `${BASE_PREFIX}/${target.filename}`,
        sizes: `${String(target.size)}x${String(target.size)}`,
        type: 'image/png',
      });
    }
  }

  const manifest = {
    name: INSTITUTE.name,
    short_name: INSTITUTE.name,
    description: es.institute.motto,
    start_url: `${BASE_PREFIX}/`,
    scope: `${BASE_PREFIX}/`,
    display: 'standalone',
    background_color: readTokenColor('--color-white'),
    theme_color: readTokenColor('--color-blue'),
    icons: generatedManifestIcons,
  };
  writeFileSync(join(PUBLIC_DIR, 'site.webmanifest'), `${JSON.stringify(manifest, null, 2)}\n`);
}

await main();
