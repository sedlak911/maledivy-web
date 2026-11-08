import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { materialStyle, tapeStyle } from '../src/components/materials/types';
import { cutPolygon } from './lib/cut';
import { parseDesignMd, resolveRef } from './tokens-from-design';

const generated = readFileSync(resolve(__dirname, '../src/styles/edges.generated.css'), 'utf8');
const handWritten = readFileSync(resolve(__dirname, '../src/styles/tokens.css'), 'utf8');

const varsUsed = (style: string) => [...style.matchAll(/var\((--edge-[\w-]+)\)/g)].map((m) => m[1]);
const defined = (name: string) => new RegExp(`${name}:\\s*[^;]+;`).test(generated);

describe('edges.generated.css (written by tools/generate-edges.ts)', () => {
  it('defines every strip token a sheet can ask for, for every edge style and variant', () => {
    for (const edge of ['torn', 'deckle', 'pinking'] as const) {
      for (const seed of [0, 1, 2]) {
        const style = materialStyle({
          color: 'cream',
          tiltSign: 1,
          seed,
          edge,
          cut: cutPolygon,
          isSheet: true,
        });
        const used = varsUsed(style);
        expect(used.length).toBeGreaterThanOrEqual(3);
        for (const name of used) expect(defined(name), `${edge} seed ${seed}: ${name}`).toBe(true);
      }
    }
  });

  it('defines the three wave tiles of both sets, and bakes them in the colours of DESIGN.md', () => {
    const tokens = parseDesignMd(readFileSync(resolve(__dirname, '../../DESIGN.md'), 'utf8'));
    for (const v of [1, 2, 3]) {
      expect(generated).toContain(`--edge-underline-${v}: url('/edges/underline-${v}.svg')`);
      expect(generated).toContain(
        `--edge-underline-on-dark-${v}: url('/edges/underline-on-dark-${v}.svg')`,
      );
      const tile = (name: string) =>
        readFileSync(resolve(__dirname, `../public/edges/${name}-${v}.svg`), 'utf8');
      expect(tile('underline')).toContain(`stroke="${resolveRef(tokens, tokens.colors.link)}"`);
      expect(tile('underline-on-dark')).toContain(
        `stroke="${resolveRef(tokens, tokens.colors['on-dark'])}"`,
      );
    }
    expect(generated).toContain('--edge-underline-size: 96px 6px');
  });

  it('defines every tape end a photo can ask for', () => {
    for (const seed of [0, 1, 2, 3, 4, 5]) {
      for (const name of varsUsed(tapeStyle(seed))) expect(defined(name), name).toBe(true);
    }
  });

  it('carries the strip geometry the generator owns; tokens.css keeps no edge URLs', () => {
    expect(generated).toContain('--edge-strip-width: 1920px');
    expect(generated).toContain('--edge-torn-depth: 16px');
    expect(generated).toContain("--edge-tape-1: url('/edges/tape-1.svg')");
    expect(generated).toContain("--edge-flute: url('/edges/flute.svg')");
    expect(handWritten).not.toContain('--edge-flute');
    expect(generated).not.toContain('--edge-tape-left');
    expect(handWritten).not.toContain("url('/edges/");
    expect(handWritten).not.toContain('--edge-torn-depth');
  });
});

describe('rip bands (spec § 4.3)', () => {
  it('publishes the three band masks per variant and the band depth', () => {
    for (const v of [1, 2, 3]) {
      expect(generated).toContain(
        `--edge-rip-shade-near-top-${v}: url('/edges/rip-shade-near-top-${v}.svg')`,
      );
      expect(generated).toContain(
        `--edge-rip-shade-far-top-${v}: url('/edges/rip-shade-far-top-${v}.svg')`,
      );
      expect(generated).toContain(
        `--edge-rip-rim-bottom-${v}: url('/edges/rip-rim-bottom-${v}.svg')`,
      );
    }
    expect(generated).toContain('--edge-rip-depth: 30px');
    expect(handWritten).not.toContain('--edge-rip-depth');
  });
});
