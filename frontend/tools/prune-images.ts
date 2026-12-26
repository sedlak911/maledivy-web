import { basename } from 'node:path';

/**
 * The images of a build that no page, stylesheet or script names. Hashed names are unique, so a plain
 * search through the text is enough.
 */
export function unusedImages(images: string[], texts: string[]): string[] {
  return images.filter((image) => !texts.some((text) => text.includes(basename(image))));
}

/**
 * The stylesheets and scripts of a build that no page reaches: what a page links stays, and so does
 * what that names in turn, at once or later. Vite bundles whatever a route imports, rendered or not.
 */
export function unreachedCode(pages: string[], code: { file: string; text: string }[]): string[] {
  let rest = code;
  let texts = pages;
  while (texts.length > 0) {
    const named = new Set(
      rest.filter(({ file }) => texts.some((text) => text.includes(basename(file)))),
    );
    rest = rest.filter((one) => !named.has(one));
    texts = [...named].map(({ text }) => text);
  }
  return rest.map(({ file }) => file);
}
