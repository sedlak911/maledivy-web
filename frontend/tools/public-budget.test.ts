import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { TEXTURE_SOURCES_DIR } from './generate-textures';

const PUBLIC = fileURLToPath(new URL('../public/', import.meta.url));

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
  );
}

describe('public/ is what the site ships', () => {
  it('public/ ships no texture intermediates', () => {
    expect(walk(join(PUBLIC, 'textures')).filter((f) => /-1024\.png$/.test(f))).toEqual([]);
  });

  it('public/ stays within 6 000 000 bytes', () => {
    const total = walk(PUBLIC).reduce((sum, f) => sum + statSync(f).size, 0);
    expect(total).toBeLessThanOrEqual(6_000_000);
  });

  it('the texture intermediates the generators read exist', () => {
    // generate-brand.ts reads these three; generate-textures.ts writes them
    for (const name of ['cardboard', 'fibre', 'grain', 'plastic']) {
      expect(existsSync(join(TEXTURE_SOURCES_DIR, `${name}-1024.png`)), name).toBe(true);
    }
  });
});
