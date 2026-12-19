import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { crc32, zip } from './zip';

const bytes = (text: string) => new TextEncoder().encode(text);

describe('a ZIP of stored files', () => {
  it('knows the checksum every ZIP tool knows', () => {
    expect(crc32(bytes('123456789'))).toBe(0xcbf43926);
    expect(crc32(new Uint8Array())).toBe(0);
  });

  it('is the same bytes for the same files, and names every file once', () => {
    const files = [
      { name: 'ráno.jpg', data: bytes('first') },
      { name: 'vecer.jpg', data: bytes('second photo') },
    ];
    const archive = zip(files);
    expect(zip(files)).toEqual(archive);
    const view = new DataView(archive.buffer);
    expect(view.getUint32(0, true)).toBe(0x04034b50);
    // the end record: two files, and the directory where it says
    const end = archive.length - 22;
    expect(view.getUint32(end, true)).toBe(0x06054b50);
    expect(view.getUint16(end + 10, true)).toBe(2);
    expect(view.getUint32(view.getUint32(end + 16, true), true)).toBe(0x02014b50);
  });

  it('unpacks with the system unzip, names with diacritics included', () => {
    const dir = mkdtempSync(join(tmpdir(), 'zip-test-'));
    const file = join(dir, 'album.zip');
    writeFileSync(file, zip([{ name: 'ráno.jpg', data: bytes('first') }]));
    let out: string;
    try {
      out = execFileSync('unzip', ['-p', file], { encoding: 'utf8' });
      execFileSync('unzip', ['-tq', file]);
    } catch (error) {
      // a machine without unzip: the structure above is all there is to check
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return;
      throw error;
    }
    expect(out).toBe('first');
    expect(readFileSync(file).length).toBe(30 + 9 + 5 + 46 + 9 + 22);
  });
});
