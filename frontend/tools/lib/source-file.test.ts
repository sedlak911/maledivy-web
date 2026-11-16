import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { readSource } from './source-file';

describe('readSource', () => {
  let dir: string;
  let tool: URL;
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'source-file-'));
    mkdirSync(join(dir, 'sources'));
    writeFileSync(join(dir, 'sources', 'a.jpg'), 'jpg');
    tool = pathToFileURL(join(dir, 'tool.ts'));
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  it('a missing source says where to get it', () => {
    expect(() =>
      readSource('sources/none.jpg', tool, {
        license: 'CC0 1.0',
        url: 'https://ambientcg.com/view?id=X',
      }),
    ).toThrow(
      /missing source .*sources\/none\.jpg: get it from https:\/\/ambientcg\.com\/view\?id=X \(CC0 1\.0\)/,
    );
    expect(() => readSource('sources/none.jpg', tool, { license: 'CC0 1.0' })).toThrow(
      /the address in public\/textures\/SOURCES\.md/,
    );
  });

  it('reads a source that is there, and lets any other error through', () => {
    expect(readSource('sources/a.jpg', tool, { license: 'CC0 1.0' }).toString()).toBe('jpg');
    expect(() => readSource('sources', tool, { license: 'CC0 1.0' })).toThrow(/EISDIR/);
  });
});
