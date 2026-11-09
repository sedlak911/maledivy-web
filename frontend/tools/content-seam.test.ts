import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * ADR 0010: in 0.2 the content moves to the server, and only lib/load.ts should have to change.
 * So nothing else may reach into the collections, not even to render an article.
 */
const SRC = new URL('../src/', import.meta.url).pathname;
const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? files(join(dir, entry.name)) : [join(dir, entry.name)],
  );

describe('the seam of the content', () => {
  it('only lib/load.ts reads astro:content', () => {
    const readers = files(SRC)
      .filter((file) => /\.(ts|astro)$/.test(file) && !file.endsWith('.test.ts'))
      .filter((file) => /from ['"]astro:content['"]/.test(readFileSync(file, 'utf8')))
      .map((file) => relative(SRC, file))
      .sort();
    expect(readers).toEqual(['content.config.ts', 'lib/load.ts']);
  });

  it('components take what their page gives them, and only pages and the layout load content', () => {
    // a bar or a footer that loads for itself can read the content another way than its page, and
    // its await can shift the order the collage's seeds are counted in (code review A2, A6)
    const loaders = files(join(SRC, 'components'))
      .filter((file) => /\.(ts|astro)$/.test(file) && !file.endsWith('.test.ts'))
      .filter((file) => /from ['"][./]+lib\/load['"]/.test(readFileSync(file, 'utf8')))
      .map((file) => relative(SRC, file))
      .sort();
    expect(loaders).toEqual([]);
  });
});
