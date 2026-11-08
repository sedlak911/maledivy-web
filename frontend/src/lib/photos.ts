import type { ImageMetadata } from 'astro';

/**
 * Photos by file name, as the content files name them. Only the samples exist so far; plan 2C brings
 * the real ones. A name that is not there stops the build: better no page than an empty frame.
 */
const files = import.meta.glob<{ default: ImageMetadata }>('/src/assets/lab/*.jpg', {
  eager: true,
});

export function photoFor(soubor: string): ImageMetadata {
  const file = files[`/src/assets/lab/${soubor}`];
  if (!file) throw new Error(`photoFor: no photo called ${soubor}`);
  return file.default;
}
