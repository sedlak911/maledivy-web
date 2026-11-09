import { describe, expect, it } from 'vitest';
import { generateSeaTile, seaProfile, SEA_TILE } from './generate-edges';

/** The hero's sea loops by exactly one tile: a seam would jump once a minute, for ever. */
describe('the sea tile', () => {
  it.each(Array.from({ length: 20 }, (_, i) => i + 1))('closes on itself: seed %i', (seed) => {
    const ys = seaProfile(seed, 40);
    expect(ys.at(-1)).toBe(ys[0]);
    const step = (i: number) => ys[i + 1]! - ys[i]!;
    const bends = ys.slice(1, -1).map((_, i) => Math.abs(step(i + 1) - step(i)));
    // the bend across the seam is no sharper than the bends along the tile
    const seam = Math.abs(step(0) - step(ys.length - 2));
    expect(seam).toBeLessThanOrEqual(Math.max(...bends) + 0.2);
  });

  it('keeps the crest in its band', () => {
    for (const seed of [1, 2, 3, 11, 23]) {
      for (const y of seaProfile(seed, 40)) {
        expect(y).toBeGreaterThanOrEqual(16);
        expect(y).toBeLessThanOrEqual(64);
      }
    }
  });

  it('the same seed gives the same tile, another seed another', () => {
    expect(generateSeaTile(1, 40)).toBe(generateSeaTile(1, 40));
    expect(generateSeaTile(1, 40)).not.toBe(generateSeaTile(2, 40));
  });

  it('stays small enough to inline as a mask', () => {
    expect(Buffer.byteLength(generateSeaTile(1, 40))).toBeLessThanOrEqual(6000);
  });

  it('is one period wide and stretches to the box it is laid in', () => {
    expect(SEA_TILE.width).toBe(1024);
    const svg = generateSeaTile(1, 40);
    expect(svg).toContain('viewBox="0 0 1024 200"');
    expect(svg).toContain('preserveAspectRatio="none"');
  });
});
