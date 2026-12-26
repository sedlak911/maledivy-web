import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import {
  FALL_TILE,
  FALLING,
  fallingUrl,
  heroScene,
  starTile,
  TILE,
  weatherTile,
} from './hero-scene';

const scene = heroScene(2027);
const leaves = [...scene.palms.left, ...scene.palms.right];

describe('the hero scene', () => {
  it('is a function of the seed', () => {
    expect(heroScene(2027)).toEqual(scene);
    expect(heroScene(2028)).not.toEqual(scene);
  });

  it('has three near and five far clouds, one and two of them on a phone', () => {
    const near = scene.clouds.filter((c) => c.near);
    const far = scene.clouds.filter((c) => !c.near);
    expect(near).toHaveLength(3);
    expect(far).toHaveLength(5);
    expect(near.filter((c) => c.phone)).toHaveLength(1);
    expect(far.filter((c) => c.phone)).toHaveLength(2);
  });

  it('puts the clouds a phone shows first, for the weather to count them off', () => {
    const phone = scene.clouds.map((c) => c.phone);
    expect(phone.slice(0, 3)).toEqual([true, true, true]);
    expect(phone.slice(3).some(Boolean)).toBe(false);
  });

  // the owner, 2026-11-10: clouds came out right next to each other. Of one speed they never close up
  it('gives the clouds of a kind one crossing, the near ones the shorter', () => {
    const loops = (near: boolean) =>
      new Set(scene.clouds.filter((c) => c.near === near).map((c) => c.loopS));
    expect(loops(true).size).toBe(1);
    expect(loops(false).size).toBe(1);
    expect([...loops(true)][0]).toBeLessThan([...loops(false)][0]!);
  });

  /** where in its crossing a cloud is, once the loop runs: 0 at the left, 1 at the right */
  const phase = (c: (typeof scene.clouds)[number]) => (((-c.delayS / c.loopS) % 1) + 1) % 1;
  /** the smallest gap between clouds on the loop, which closes on itself */
  const smallestGap = (phases: number[]) => {
    const sorted = [...phases].sort((a, b) => a - b);
    return Math.min(...sorted.map((p, i) => (sorted[(i + 1) % sorted.length]! - p + 1) % 1 || 1));
  };

  it('spreads the clouds of a kind evenly over their crossing', () => {
    for (const near of [true, false]) {
      const kind = scene.clouds.filter((c) => c.near === near);
      expect(smallestGap(kind.map(phase))).toBeGreaterThanOrEqual(1 / kind.length - 0.05);
    }
  });

  it('spreads them too when the weather lets out only the first few', () => {
    for (let out = 2; out <= scene.clouds.length; out++) {
      for (const near of [true, false]) {
        const kind = scene.clouds.slice(0, out).filter((c) => c.near === near);
        if (kind.length < 2) continue;
        expect(smallestGap(kind.map(phase)), `${out} out`).toBeGreaterThanOrEqual(0.15);
      }
    }
  });

  it('cuts the clouds in four shapes, never two alike side by side (review P11)', () => {
    const shapes = scene.clouds.map((c) => c.shape);
    expect(new Set(shapes)).toEqual(new Set(['cloud', 'cloud-long', 'cloud-tall', 'cloud-puff']));
    for (const near of [true, false]) {
      const kind = scene.clouds.filter((c) => c.near === near).map((c) => c.shape);
      kind.slice(1).forEach((shape, i) => expect(shape).not.toBe(kind[i]));
    }
    // a phone shows three clouds: three shapes
    expect(new Set(scene.clouds.filter((c) => c.phone).map((c) => c.shape)).size).toBe(3);
  });

  // review P12: the bolts come out of the clouds
  it('hangs a bolt under one near and one far cloud, both of them on a phone', () => {
    const bolts = scene.clouds.filter((c) => c.bolt);
    expect(bolts.map((c) => c.near).sort()).toEqual([false, true]);
    expect(bolts.every((c) => c.phone)).toBe(true);
  });

  // the owner, 2026-11-10: a bolt flickers and is gone, and after a while one from another cloud
  it('lets the bolts take turns, the near one first', () => {
    const bolts = scene.clouds.filter((c) => c.bolt);
    expect(bolts.map((c) => c.boltTurn)).toEqual([0, 1]);
    expect(bolts[0]!.near).toBe(true);
  });

  it('keeps the near clouds flat, so they only graze the title', () => {
    for (const cloud of scene.clouds.filter((c) => c.near)) {
      expect(['cloud', 'cloud-long']).toContain(cloud.shape);
    }
  });

  it('keeps the clouds in their bands', () => {
    for (const cloud of scene.clouds) {
      const [low, high] = cloud.near ? [-9, -3] : [24, 38];
      expect(cloud.topPct).toBeGreaterThanOrEqual(low);
      expect(cloud.topPct).toBeLessThanOrEqual(high);
    }
  });

  it('starts every cloud somewhere inside its loop, or waiting off the left edge for its turn', () => {
    for (const cloud of scene.clouds) {
      expect(cloud.delayS).toBeLessThan(cloud.loopS);
      expect(cloud.delayS).toBeGreaterThan(-cloud.loopS);
    }
  });

  it('gives a palm six leaves, three a side, five on a phone', () => {
    for (const palm of [scene.palms.left, scene.palms.right]) {
      expect(palm).toHaveLength(6);
      expect(palm.filter((leaf) => leaf.flip)).toHaveLength(3);
      expect(palm.filter((leaf) => leaf.phone)).toHaveLength(5);
    }
  });

  it('droops the leaves so the crown reads as a palm', () => {
    for (const palm of [scene.palms.left, scene.palms.right]) {
      for (const flip of [false, true]) {
        const angles = palm
          .filter((leaf) => leaf.flip === flip)
          .map((leaf) => leaf.angleDeg)
          .sort((a, b) => b - a);
        [20, -5, -35].forEach((want, i) => {
          expect(Math.abs(angles[i]! - want)).toBeLessThanOrEqual(3);
        });
      }
    }
    expect(Math.min(...leaves.map((leaf) => leaf.angleDeg))).toBeGreaterThanOrEqual(-40);
  });

  it('gives every leaf its own phase', () => {
    for (const palm of [scene.palms.left, scene.palms.right]) {
      const delays = palm.map((leaf) => leaf.delayS);
      expect(new Set(delays).size).toBe(6);
      for (const delay of delays) {
        expect(delay).toBeLessThanOrEqual(0);
        expect(delay).toBeGreaterThan(-3.5);
      }
    }
  });
});

describe('the weather tiles', () => {
  it.each(['rain', 'snow', 'fall', 'petals'] as const)(
    '%s is the same for the same seed',
    (kind) => {
      expect(weatherTile(kind, 3)).toBe(weatherTile(kind, 3));
      expect(weatherTile(kind, 3)).not.toBe(weatherTile(kind, 4));
      expect(Buffer.byteLength(weatherTile(kind, 3))).toBeLessThanOrEqual(6000);
    },
  );

  it.each(['rain', 'snow', 'fall', 'petals'] as const)(
    '%s has no piece over the seam of the tile',
    (kind) => {
      const numbers = [...weatherTile(kind, 3).matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map(
        (match) => [Number(match[1]), Number(match[2])],
      );
      const wide = kind === 'fall' || kind === 'petals';
      const [width, height] = wide ? [FALL_TILE.width, FALL_TILE.height] : [TILE, TILE];
      for (const [x, y] of numbers) {
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(width);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThanOrEqual(height);
      }
    },
  );
});

describe('what falls lies in files, not in the page (ADR 0051)', () => {
  it.each(FALLING)('%s has its two layers in public/', (kind) => {
    for (const depth of ['near', 'far'] as const) {
      const file = new URL(`../../public${fallingUrl(kind, depth)}`, import.meta.url);
      expect(existsSync(file), `${file.pathname}: run make edges`).toBe(true);
    }
  });
});

describe('what falls, after the graphic review', () => {
  const flakes = (svg: string) => svg.match(/M[^Z]*Z/g) ?? [];

  it('autumn leaves come from a tile wider than a window, or they fall in a grid', () => {
    expect(FALL_TILE.width).toBeGreaterThanOrEqual(1440);
    expect(FALL_TILE.height).toBeGreaterThanOrEqual(800);
    const svg = weatherTile('fall', 2027);
    expect(svg).toContain(`viewBox="0 0 ${FALL_TILE.width} ${FALL_TILE.height}"`);
    expect(flakes(svg).length).toBeGreaterThanOrEqual(30);
  });

  // review P16: spring drops blossom, not leaves
  it('a spring petal is small and notched at its wide end, on a tile as wide as the leaves', () => {
    const svg = weatherTile('petals', 2027);
    expect(svg).toContain(`viewBox="0 0 ${FALL_TILE.width} ${FALL_TILE.height}"`);
    const petals = flakes(svg);
    expect(petals.length).toBeGreaterThanOrEqual(30);
    const size = (piece: string) => {
      const xs = [...piece.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map((m) => Number(m[1]));
      return Math.max(...xs) - Math.min(...xs);
    };
    const mean = (pieces: string[]) => pieces.reduce((sum, p) => sum + size(p), 0) / pieces.length;
    expect(mean(petals)).toBeLessThan(mean(flakes(weatherTile('fall', 2027))));
    for (const petal of petals) expect(petal.split('L').length).toBe(8);
  });

  it('a snowflake is cut with points, not a round dot', () => {
    const corners = flakes(weatherTile('snow', 2027)).map((flake) => flake.split('L').length);
    for (const count of corners) expect(count).toBe(12);
  });
});

describe('the star tile (Z84)', () => {
  it('draws its stars as a compact relative path, not as absolute M/L pairs', () => {
    const tile = starTile(2027);
    expect(tile).toMatch(/ d="m[-\d.]/);
    expect(tile).not.toMatch(/[ML]\d/);
    expect(tile.length).toBeLessThan(1800);
  });
});
