import { basename } from 'node:path';

/**
 * The images of a build that no page, stylesheet or script names. Hashed names are unique, so a plain
 * search through the text is enough.
 */
export function unusedImages(images: string[], texts: string[]): string[] {
  return images.filter((image) => !texts.some((text) => text.includes(basename(image))));
}
