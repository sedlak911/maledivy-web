import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { svgPathProperties } from 'svg-path-properties';
import { describe, expect, it } from 'vitest';
import { CLOUD_DESIGNS, CLOUD_NAMES, cloudBox, cloudPath, cloudSvg } from './generate-clouds';

/** review P11: more cloud shapes, each cut around round bumps, with smaller shallow ones underneath */
describe('clouds', () => {
  const sample = (d: string, n = 400) => {
    const path = new svgPathProperties(d);
    const length = path.getTotalLength();
    return Array.from({ length: n }, (_, i) => path.getPointAtLength((i / n) * length));
  };

  it('there are four shapes, no two alike in their proportions', () => {
    expect(CLOUD_NAMES).toHaveLength(4);
    const ratios = CLOUD_NAMES.map((name) => {
      const [, , w, h] = cloudBox(CLOUD_DESIGNS[name]);
      return Math.round((w / h) * 10) / 10;
    });
    expect(new Set(ratios).size).toBe(4);
  });

  for (const name of CLOUD_NAMES) {
    const design = CLOUD_DESIGNS[name];

    it(`${name}: the underside is a row of shallow bumps, not a straight cut`, () => {
      // the owner, 2026-11-10: a flat bottom looked cut off
      const under = sample(cloudPath(design), 2000)
        .filter((p) => p.y >= design.base - 0.5)
        .sort((a, b) => a.x - b.x);
      // one rounded dip per bump of the underside
      const dips = under.filter(
        (p, i) =>
          i > 0 &&
          i < under.length - 1 &&
          p.y >= under[i - 1]!.y &&
          p.y > under[i + 1]!.y &&
          p.y > design.base + 3,
      );
      expect(dips).toHaveLength(design.under.length);
      // shallow: far flatter than the bumps on top
      const deepest = Math.max(...under.map((p) => p.y)) - design.base;
      const smallest = Math.min(...design.bumps.map((b) => b.r));
      expect(deepest).toBeGreaterThan(5);
      expect(deepest).toBeLessThan(smallest / 2);
      // and nowhere a straight run along the cut
      const flat = under.filter((p) => Math.abs(p.y - design.base) < 0.5);
      const xs = flat.map((p) => p.x);
      const run = xs.slice(1).reduce(
        (acc, x, i) => {
          const len = x - xs[i]! < 2 ? acc.len + (x - xs[i]!) : 0;
          return { len, max: Math.max(acc.max, len) };
        },
        { len: 0, max: 0 },
      );
      expect(run.max).toBeLessThan(10);
    });

    it(`${name}: every bump shows a round top above the cut`, () => {
      const points = sample(cloudPath(design), 2000);
      for (const bump of design.bumps) {
        const top = points.filter((p) => Math.abs(p.x - bump.x) < 3);
        const highest = Math.min(...top.map((p) => p.y));
        // the bump's own crown, or a neighbour's arc above it: never a dent below it
        expect(highest, `${name} bump at ${bump.x}`).toBeLessThanOrEqual(bump.y - bump.r + 1);
      }
    });

    it(`${name}: the outline stays inside its box`, () => {
      const [x, y, w, h] = cloudBox(design);
      for (const p of sample(cloudPath(design))) {
        expect(p.x).toBeGreaterThanOrEqual(x);
        expect(p.x).toBeLessThanOrEqual(x + w);
        expect(p.y).toBeGreaterThanOrEqual(y);
        expect(p.y).toBeLessThanOrEqual(y + h);
      }
    });

    it(`${name}: the committed source is what the generator writes`, () => {
      const file = resolve(__dirname, `../src/assets/shapes/${name}.svg`);
      expect(readFileSync(file, 'utf8')).toBe(cloudSvg(design));
    });
  }
});
