import type { ImageMetadata } from 'astro';
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { DOWNLOAD_WIDTH, downloadName } from './download';
import { photoFor } from './photos';
import { zip } from './zip';

/**
 * The whole album in one file (owner, 2026-12-18: photos one by one, or the lot as a package). The
 * build makes it from the photos the album shows, the same JPEGs a single download gives: 2400 px
 * at most, turned as the camera held them, with nothing of EXIF left. Originals never reach the
 * server (ADR 0010), so neither does this hold them.
 */
const made = new Map<string, Promise<Uint8Array>>();

/**
 * Where a photo lies on the disk of the machine that builds: Astro notes it on the picture it
 * imports (`fsPath`), and the dev server writes it into the picture's address.
 */
function sourceOf(soubor: string): string {
  const image = photoFor(soubor) as ImageMetadata & { fsPath?: string };
  if (image.fsPath) return image.fsPath;
  const served = /^\/@fs(\/[^?]+)/.exec(image.src);
  if (served) return decodeURIComponent(served[1]!);
  throw new Error(`albumZip: no file on disk is known for ${soubor}`);
}

async function build(photos: readonly { soubor: string }[]): Promise<Uint8Array> {
  const taken = new Set<string>();
  const files = [];
  for (const { soubor } of photos) {
    // two photos of one name in different folders keep both: the second gets a number
    let name = downloadName(soubor);
    for (let n = 2; taken.has(name); n++)
      name = downloadName(soubor).replace(/\.jpg$/, `-${n}.jpg`);
    taken.add(name);
    const data = await sharp(await readFile(sourceOf(soubor)))
      .rotate()
      .resize({ width: DOWNLOAD_WIDTH, withoutEnlargement: true })
      .jpeg({ quality: 88 })
      .toBuffer();
    files.push({ name, data: new Uint8Array(data) });
  }
  return zip(files);
}

/** The archive of an album, made once a build however many pages ask for it. */
export function albumZip(
  album: string,
  photos: readonly { soubor: string }[],
): Promise<Uint8Array> {
  const key = `${album}:${photos.map((p) => p.soubor).join('|')}`;
  let archive = made.get(key);
  if (!archive) made.set(key, (archive = build(photos)));
  return archive;
}

/** 12,3 MB, as a drive says it */
export function megabytes(bytes: number): string {
  return `${(bytes / 1_000_000).toFixed(1).replace('.', ',')} MB`;
}
