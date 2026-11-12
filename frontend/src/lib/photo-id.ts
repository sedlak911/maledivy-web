/**
 * The names a photo goes by (code review A3, plan 5A). Pure and free of Vite, so the schema and the
 * Playwright tests can use them; lib/photos.ts hands them on to the components.
 */

/**
 * A photo's id, and so its address (routes.photo): the name of its file, not its place in the
 * album, so confirming or adding a photo moves no other one. The file name without its folder and
 * extension, in lower case, with Czech letters stripped of their marks (`oheň` → `ohen`) and every
 * run of anything but `a-z0-9` made one dash, none at either end. An `id` written by hand wins. Two
 * photos of one album with one id stop the build (lib/schemas.ts).
 */
export function photoId(foto: { soubor: string; id?: string | undefined }): string {
  if (foto.id) return foto.id;
  const name = foto.soubor.replace(/^.*\//, '').replace(/\.[^.]*$/, '');
  return name
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** the one name a photo shares between its print and its own page (DESIGN.md § Fotka) */
export function photoTransitionName(album: string, id: string): string {
  return `foto-${album}-${id}`;
}
