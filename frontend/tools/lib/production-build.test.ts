import { mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { productionDir, productionPage } from './production-build';

let tmp: string;
let src: string;
let dist: string;

beforeAll(() => {
  tmp = mkdtempSync(join(tmpdir(), 'production-build-'));
  src = join(tmp, 'src');
  dist = join(tmp, 'dist');
  mkdirSync(src);
  mkdirSync(join(dist, 'o-nas'), { recursive: true });
  writeFileSync(join(src, 'a.ts'), 'export {};');
  writeFileSync(join(dist, 'index.html'), '<p>home</p>');
  writeFileSync(join(dist, 'o-nas', 'index.html'), '<p>o nás</p>');
  const past = new Date(Date.now() - 60_000);
  utimesSync(join(src, 'a.ts'), past, past);
});
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

describe('production build', () => {
  it('a missing build says how to make it', () => {
    expect(() => productionDir(join(tmp, 'none'), src)).toThrow(
      /LAB_ENABLED= npx astro build --outDir/,
    );
  });

  it('a build older than a source names the source', () => {
    const old = join(tmp, 'old');
    mkdirSync(old);
    writeFileSync(join(old, 'index.html'), 'x');
    const past = new Date(Date.now() - 120_000);
    utimesSync(join(old, 'index.html'), past, past);
    const fresh = new Date(Date.now() - 60_000);
    utimesSync(join(src, 'a.ts'), fresh, fresh);
    expect(() => productionDir(old, src)).toThrow(/older than .*a\.ts/);
  });

  it('reads a page by its address and names one that is not there', () => {
    expect(productionPage('/o-nas/', dist, src)).toBe('<p>o nás</p>');
    expect(() => productionPage('/nic/', dist, src)).toThrow(
      '/nic/ is not in the production build',
    );
  });
});
