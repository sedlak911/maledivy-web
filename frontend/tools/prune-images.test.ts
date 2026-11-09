import { describe, expect, it } from 'vitest';
import { unusedImages } from './prune-images';

describe('unusedImages', () => {
  it('lists an image nothing names', () => {
    expect(unusedImages(['/x/_astro/a.h1.JPG'], ['<img src="/_astro/b.webp">'])).toEqual([
      '/x/_astro/a.h1.JPG',
    ]);
  });

  it('keeps an image a page names in a srcset', () => {
    const page = '<source srcset="/_astro/a.h1_Z1.avif 320w, /_astro/a.h1_Z2.avif 640w">';
    expect(unusedImages(['/x/_astro/a.h1_Z2.avif'], [page])).toEqual([]);
  });

  it('keeps an image a stylesheet names', () => {
    expect(unusedImages(['/x/_astro/a.png'], ['.y{background:url(a.png)}'])).toEqual([]);
  });
});
