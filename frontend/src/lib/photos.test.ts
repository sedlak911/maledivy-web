import type { ImageMetadata } from 'astro';
import { describe, expect, it } from 'vitest';
import { photoFor, photoId, photoIndex, photoTransitionName, pickPhoto } from './photos';

const photo = (src: string) => ({ default: { src } as ImageMetadata });

describe('photoFor', () => {
  it('finds a photo by its file name', () => {
    expect(photoFor('sample-instax.jpg').format).toBe('jpg');
  });

  it('stops the build on a file that does not exist', () => {
    expect(() => photoFor('neni.jpg')).toThrow(/neni\.jpg/);
  });

  it('finds a file with an upper-case extension, as a phone names it', () => {
    expect(photoFor('sample-phone.JPG').src).toContain('sample-phone');
  });

  it("reads a phone's turned photo the way it stands", () => {
    const { width, height } = photoFor('sample-phone.JPG');
    expect(height).toBeGreaterThan(width);
  });
});

describe('photoIndex', () => {
  it('names a sample by itself and a photo by its path in media', () => {
    const index = photoIndex({
      '/src/assets/lab/sample-instax.jpg': photo('sample'),
      '../../../media/2026/tabor-01.jpg': photo('real'),
      '../../../media/tym/marek.jpg': photo('marek'),
    });
    expect(Object.keys(index).toSorted()).toEqual([
      '2026/tabor-01.jpg',
      'sample-instax.jpg',
      'tym/marek.jpg',
    ]);
  });
});

describe('pickPhoto', () => {
  const files = { '2025/a.jpg': photo('2025'), '2026/a.jpg': photo('2026') };

  it('finds a photo in a folder of media', () => {
    expect(pickPhoto(files, '2026/a.jpg').src).toBe('2026');
  });

  it('keeps two years with the same file name apart', () => {
    expect(pickPhoto(files, '2025/a.jpg').src).toBe('2025');
    expect(pickPhoto(files, '2026/a.jpg').src).toBe('2026');
  });

  it('names the file and where it belongs when a photo is missing', () => {
    expect(() => pickPhoto(files, '2024/b.jpg')).toThrow(/media\/2024\/b\.jpg/);
  });

  it('tells to convert a photo in a format no browser takes', () => {
    expect(() => pickPhoto(files, '2026/IMG_0001.HEIC')).toThrow(/2026\/IMG_0001\.HEIC.*\.jpg/);
    expect(() => pickPhoto(files, '2026/b.heif')).toThrow(/\.jpg/);
  });
});

describe('photoId', () => {
  it('a photo is known by its file name, not its place', () => {
    expect(photoId({ soubor: '2026/Ohen u vody.JPG' })).toBe('ohen-u-vody');
    expect(photoId({ soubor: 'sample-instax.jpg' })).toBe('sample-instax');
    // a hand-written id wins over the file name
    expect(photoId({ soubor: '2026/Ohen u vody.JPG', id: 'ohen' })).toBe('ohen');
  });

  it('a Czech file name keeps its letters, and no dash is doubled or left at an end', () => {
    expect(photoId({ soubor: 'tabor-2026/Večerní oheň.jpg' })).toBe('vecerni-ohen');
    expect(photoId({ soubor: '2026/_IMG 0001 (2).jpeg' })).toBe('img-0001-2');
    expect(photoId({ soubor: '2026/den.3.foto.webp' })).toBe('den-3-foto');
  });
});

describe('photoTransitionName', () => {
  it('one name for the shared transition', () => {
    expect(photoTransitionName('tabor-2026', 'ohen')).toBe('foto-tabor-2026-ohen');
  });
});
