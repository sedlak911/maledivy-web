import type { ImageMetadata } from 'astro';

export { photoId, photoTransitionName } from './photo-id';

interface PhotoFile {
  default: ImageMetadata;
}
type PhotoFiles = Record<string, PhotoFile>;

/** A sample goes by its file name; a real photo by its path in `media/`, which stays out of git. */
export function photoIndex(found: PhotoFiles): PhotoFiles {
  return Object.fromEntries(
    Object.entries(found).map(([path, file]) => [
      path.replace(/^.*?\/(?:assets\/lab|media)\//, ''),
      file,
    ]),
  );
}

/** A name that is not there stops the build: better no page than an empty frame. */
export function pickPhoto(files: PhotoFiles, soubor: string): ImageMetadata {
  if (/\.hei[cf]$/i.test(soubor)) {
    throw new Error(`photoFor: ${soubor} is a HEIC photo, no browser takes that: make it a .jpg`);
  }
  const file = files[soubor];
  if (!file) {
    const home = soubor.includes('/') ? 'media/' : 'src/assets/lab/';
    throw new Error(`photoFor: no photo called ${soubor}, it belongs in ${home}${soubor}`);
  }
  return file.default;
}

/** Cameras and phones write .JPG as often as .jpg. HEIC is left out on purpose, see pickPhoto. */
const files = photoIndex(
  import.meta.glob<PhotoFile>(
    ['/src/assets/lab/*.{jpg,JPG}', '../../../media/**/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}'],
    { eager: true },
  ),
);

/** Photos by name, as the content files name them. */
export function photoFor(soubor: string): ImageMetadata {
  return pickPhoto(files, soubor);
}
