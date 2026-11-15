import { resolve } from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { SHAPE_NAMES } from '../src/components/materials/shapes';
import { generateShapeFiles } from './generate-edges';
import { compactPathData, compactSvg } from './lib/svg-path';
import { mulberry32 } from './lib/noise';

/** the points of an absolute M/L/Z path and of a compact m/l/z one, as numbers */
const absolute = (d: string): [number, number][] =>
  [...d.matchAll(/(-?\d*\.?\d+)\s+(-?\d*\.?\d+)/g)].map((m) => [+m[1]!, +m[2]!]);

function walk(compact: string): [number, number][] {
  const points: [number, number][] = [];
  let x = 0;
  let y = 0;
  let sx = 0;
  let sy = 0;
  for (const part of compact.match(/[mlz][^mlz]*/g) ?? []) {
    const letter = part[0];
    if (letter === 'z') {
      x = sx;
      y = sy;
      continue;
    }
    const nums = part
      .slice(1)
      .match(/-?(?:\d+\.?\d*|\.\d+)/g)!
      .map(Number);
    for (let i = 0; i < nums.length; i += 2) {
      x += nums[i]!;
      y += nums[i + 1]!;
      points.push([x, y]);
      if (letter === 'm' && i === 0) {
        sx = x;
        sy = y;
      }
    }
  }
  return points;
}

describe('compactPathData', () => {
  it('every point of a compact path lies within 0.05 of the original', () => {
    const d = 'M0.02 150.1 L0.84 149.87 L2.14 149.57 L-2.87 0.04 L3.84 -0.06 Z';
    const compact = compactPathData(d);
    const want = absolute(d);
    const got = walk(compact);
    expect(got).toHaveLength(want.length);
    got.forEach(([x, y], i) => {
      expect(Math.abs(x - want[i]![0])).toBeLessThanOrEqual(0.05 + 1e-9);
      expect(Math.abs(y - want[i]![1])).toBeLessThanOrEqual(0.05 + 1e-9);
    });
    expect(compact).toBe('m0 150.1l.8-.2 1.3-.3-5-149.6 6.7-.1z');
  });

  it('writes no leading zero, one pair letter and a space only before a non-negative number', () => {
    expect(compactPathData('M1 1 L1.5 0.5 L1 1 L0 0 Z M5 5 L6 6 Z')).toBe(
      'm1 1l.5-.5-.5 .5-1-1zm4 4l1 1z',
    );
  });

  it('a long path does not drift', () => {
    const rnd = mulberry32(7);
    let x = 0;
    let y = 0;
    const points: [number, number][] = [];
    for (let i = 0; i < 5000; i++) {
      x += (rnd() - 0.5) * 3.337;
      y += (rnd() - 0.5) * 3.337;
      points.push([Math.round(x * 100) / 100, Math.round(y * 100) / 100]);
    }
    const d = points.map(([px, py], i) => `${i === 0 ? 'M' : 'L'}${px} ${py}`).join(' ');
    const got = walk(compactPathData(d));
    expect(got).toHaveLength(5000);
    const last = got[4999]!;
    expect(Math.abs(last[0] - points[4999]![0])).toBeLessThanOrEqual(0.05 + 1e-9);
    expect(Math.abs(last[1] - points[4999]![1])).toBeLessThanOrEqual(0.05 + 1e-9);
  });

  it('a path with curves is left as it is', () => {
    const d = 'M0 0 Q5.25 3.11 10 0 L12.5 4.25';
    expect(compactPathData(d)).toBe(d);
    const svg = `<svg><path d="${d}"/></svg>`;
    expect(compactSvg(svg)).toBe(svg);
  });

  it('compactSvg rewrites every d of an svg and nothing else', () => {
    const svg = '<svg viewBox="0 0 2 2"><path d="M0 0 L1.04 1 Z"/><path d="M1 1 L2 2"/></svg>';
    expect(compactSvg(svg)).toBe(
      '<svg viewBox="0 0 2 2"><path d="m0 0l1 1z"/><path d="m1 1l1 1"/></svg>',
    );
  });
});

const alpha = async (svg: string): Promise<Buffer> =>
  sharp(Buffer.from(svg)).resize({ width: 2560 }).ensureAlpha().extractChannel(3).raw().toBuffer();

describe('a compact shape draws the same outline', () => {
  const root = resolve(import.meta.dirname, '..');
  const files = generateShapeFiles(resolve(root, 'src/assets/shapes'));
  const wanted = files.filter(([file]) => {
    const [name, outline] = file.replace(/\.svg$/, '').split('.');
    return (
      file.startsWith('sea-tile-') ||
      ((SHAPE_NAMES as readonly string[]).includes(name!) &&
        (outline === 'cut-1' || outline === 'torn'))
    );
  });

  it('draws a shape and a sea tile for every name', () => {
    expect(wanted.length).toBe(SHAPE_NAMES.length * 2 + 2);
  });

  it.each(wanted)(
    'a compact shape draws the same outline at 2560 px: %s',
    async (_file, svg) => {
      const [before, after] = await Promise.all([alpha(svg), alpha(compactSvg(svg))]);
      expect(after.length).toBe(before.length);
      let inside = 0;
      let differ = 0;
      for (let i = 0; i < before.length; i++) {
        if (before[i]! > 127) inside++;
        if (Math.abs(before[i]! - after[i]!) > 127) differ++;
      }
      expect(differ / inside).toBeLessThanOrEqual(0.002);
    },
    30_000,
  );
});
