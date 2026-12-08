import type { ImageMetadata } from 'astro';

export type GalleryId = 'home' | 'children' | 'teens-adults';

/**
 * Optional sharp crop gravity per photo stem (e.g. `'north'`, `'east'`, `'attention'`)
 * when a non-4:3 photo needs off-center framing.
 */
const focalPoints: Readonly<Record<string, string>> = {};

function sortedImages(modules: Record<string, { default: ImageMetadata }>): ImageMetadata[] {
  return Object.entries(modules)
    .sort(([first], [second]) => first.localeCompare(second))
    .map(([, module]) => module.default);
}

export function focalPoint(image: ImageMetadata): string {
  const filename = (image.src.split('/').at(-1) ?? '').split('?')[0] ?? '';
  const stem = /^([a-z]+(?:-[a-z]+)*-\d+)/.exec(filename)?.[1] ?? filename;
  return focalPoints[stem] ?? 'center';
}

export const GALLERIES = {
  home: sortedImages(
    import.meta.glob<{ default: ImageMetadata }>('../assets/images/gallery/home/*.{jpg,jpeg,png}', {
      eager: true,
    }),
  ),
  children: sortedImages(
    import.meta.glob<{ default: ImageMetadata }>('../assets/images/gallery/children/*.{jpg,jpeg,png}', {
      eager: true,
    }),
  ),
  'teens-adults': sortedImages(
    import.meta.glob<{ default: ImageMetadata }>(
      '../assets/images/gallery/teens-adults/*.{jpg,jpeg,png}',
      { eager: true },
    ),
  ),
} satisfies Record<GalleryId, ImageMetadata[]>;
