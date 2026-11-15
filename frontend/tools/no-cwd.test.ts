import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * A page that finds its files through process.cwd() builds only when the build starts in
 * frontend/ (Z50); a Vite import or import.meta.url works from anywhere. The lab is built only on
 * request, from the same folder, and keeps its own readers.
 */
const SRC = new URL('../src/', import.meta.url).pathname;
const LAB = join(SRC, 'lab');

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return path === LAB ? [] : files(path);
    return /\.(astro|ts|tsx|mjs|js)$/.test(entry.name) && !entry.name.endsWith('.test.ts')
      ? [path]
      : [];
  });
}

describe('no page reads files through process.cwd()', () => {
  it('no page reads files through process.cwd()', () => {
    const found = files(SRC).filter((file) => /process\.cwd\(\)/.test(readFileSync(file, 'utf8')));
    expect(found.map((file) => file.slice(SRC.length))).toEqual([]);
  });

  it('the check sees a reader that is there', () => {
    expect(/process\.cwd\(\)/.test("resolve(process.cwd(), '..', 'DESIGN.md')")).toBe(true);
  });
});
