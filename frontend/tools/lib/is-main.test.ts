import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { isMain } from './is-main.mjs';

let tmp: string;
let real: string;
let link: string;

beforeAll(() => {
  tmp = mkdtempSync(join(tmpdir(), 'is-main-'));
  real = join(tmp, 'real');
  link = join(tmp, 'link');
  mkdirSync(real);
  writeFileSync(join(real, 'a.mjs'), '');
  writeFileSync(join(real, 'b.mjs'), '');
  symlinkSync(real, link);
});
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

/** the tools and their helpers, but not the guard itself and not tests */
function toolSources(): string[] {
  const tools = new URL('../', import.meta.url).pathname;
  return [tools, join(tools, 'lib')].flatMap((dir) =>
    readdirSync(dir)
      .filter((f) => /\.(ts|mjs)$/.test(f) && !/\.test\.ts$/.test(f) && f !== 'is-main.mjs')
      .map((f) => join(dir, f)),
  );
}

describe('isMain', () => {
  it('a script reached through a symlink is still the one that runs', () => {
    expect(isMain(pathToFileURL(join(real, 'a.mjs')).href, join(link, 'a.mjs'))).toBe(true);
  });

  it('another script, no script, a path that is not there: not main', () => {
    const url = pathToFileURL(join(real, 'a.mjs')).href;
    expect(isMain(url, join(real, 'b.mjs'))).toBe(false);
    expect(isMain(url, undefined)).toBe(false);
    expect(isMain(url, join(real, 'gone.mjs'))).toBe(false);
  });

  it('no tool compares process.argv[1] by hand', () => {
    const naming = toolSources().filter((f) => /process\.argv\[1\]/.test(readFileSync(f, 'utf8')));
    expect(naming).toEqual([]);
  });
});
