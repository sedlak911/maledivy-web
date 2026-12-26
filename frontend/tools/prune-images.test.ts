import { describe, expect, it } from 'vitest';
import { unreachedCode, unusedImages } from './prune-images';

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

describe('unreachedCode', () => {
  const code = [
    { file: '/x/_astro/Layout.a1.css', text: '.a{}' },
    { file: '/x/_astro/index.b2.js', text: 'import"./run.c3.js";import("./debug.d4.js")' },
    { file: '/x/_astro/run.c3.js', text: 'export{}' },
    { file: '/x/_astro/debug.d4.js', text: 'deps(["_astro/debug.e5.css"])' },
    { file: '/x/_astro/debug.e5.css', text: '.d{}' },
    { file: '/x/_astro/lab.f6.css', text: '.lab{}' },
    { file: '/x/_astro/Film.g7.js', text: 'import"./only-film.h8.js"' },
    { file: '/x/_astro/only-film.h8.js', text: '' },
  ];
  const page =
    '<link rel="stylesheet" href="/_astro/Layout.a1.css"><script src="/_astro/index.b2.js">';

  // Vite bundles whatever a route imports, rendered or not: the laboratory, the film of a theme in
  // draft, the cinema before the first album
  it('lists what no page links, and what only that imports', () => {
    expect(unreachedCode([page], code)).toEqual([
      '/x/_astro/lab.f6.css',
      '/x/_astro/Film.g7.js',
      '/x/_astro/only-film.h8.js',
    ]);
  });

  it('keeps what a linked script imports, at once or later', () => {
    const kept = code
      .map(({ file }) => file)
      .filter((f) => !unreachedCode([page], code).includes(f));
    expect(kept).toContain('/x/_astro/run.c3.js');
    expect(kept).toContain('/x/_astro/debug.e5.css');
  });

  it('two files that import each other and nobody else are not reached', () => {
    const ring = [
      { file: '/x/a.1.js', text: 'import"./b.2.js"' },
      { file: '/x/b.2.js', text: 'import"./a.1.js"' },
    ];
    expect(unreachedCode(['<p>'], ring)).toEqual(['/x/a.1.js', '/x/b.2.js']);
  });
});
