import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';

/** the longest side a downloaded photo keeps: enough for a print of 20 × 15 cm */
export const DOWNLOAD_WIDTH = 2400;

export interface DownloadFile {
  /** the name the file is saved under */
  name: string;
  href: string;
  /** its size in pixels, as a drive lists it */
  size: string;
}

/** The name a photo is saved under: its file's own name, always ending .jpg. */
export function downloadName(soubor: string): string {
  return `${soubor.replace(/^.*\//, '').replace(/\.[^.]*$/, '')}.jpg`;
}

/** The width and height a photo is downloaded at: its own, DOWNLOAD_WIDTH wide at most. */
export function downloadSize(width: number, height: number): { width: number; height: number } {
  const w = Math.min(width, DOWNLOAD_WIDTH);
  return { width: w, height: Math.round((height * w) / width) };
}

/**
 * The file a visitor takes home (album/Files.astro, album/PhotoPage.astro): a JPEG made by this
 * build, since the originals never reach the server (ADR 0010).
 */
export async function downloadOf(
  foto: { soubor: string },
  image: ImageMetadata,
): Promise<DownloadFile> {
  const { width, height } = downloadSize(image.width, image.height);
  const made = await getImage({ src: image, width, format: 'jpeg', quality: 88 });
  return { name: downloadName(foto.soubor), href: made.src, size: `${width} × ${height}` };
}
