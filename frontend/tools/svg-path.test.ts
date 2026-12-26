import { resolve } from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { SHAPE_NAMES } from '../src/components/materials/shapes';
import { generateShapeFiles, rawEdgeFiles } from './generate-edges';
import { compactPathData, compactSvg, simplifyPathData } from './lib/svg-path';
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

describe('simplifyPathData', () => {
  /** how far a point lies from the nearest side of a polyline */
  const off = ([px, py]: [number, number], line: [number, number][]) =>
    Math.min(
      ...line.slice(1).map(([bx, by], i) => {
        const [ax, ay] = line[i]!;
        const [dx, dy] = [bx - ax, by - ay];
        const t = ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1);
        const at = Math.min(1, Math.max(0, t));
        return Math.hypot(px - ax - at * dx, py - ay - at * dy);
      }),
    );

  it('a straight run is its two ends, a corner stays', () => {
    expect(simplifyPathData('M0 0 L1 0 L2 0.05 L3 0 L4 0 L4 3', 0.1)).toBe('M0 0 L4 0 L4 3');
  });

  it('no point of the outline lies farther from the simple one than it may', () => {
    const rnd = mulberry32(11);
    const points = Array.from({ length: 900 }, (_, i): [number, number] => {
      const turn = (i / 900) * Math.PI * 2;
      const r = 200 + 9 * Math.sin(turn * 7) + rnd() * 0.4;
      return [
        Math.round((r * Math.cos(turn) + 250) * 100) / 100,
        Math.round((r * Math.sin(turn) + 250) * 100) / 100,
      ];
    });
    const d = `${points.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')} Z`;
    const simple = simplifyPathData(d, 0.1);
    const kept = absolute(simple);
    expect(kept.length).toBeLessThan(points.length * 0.7);
    expect(kept[0]).toEqual(points[0]);
    expect(simple.endsWith('Z')).toBe(true);
    for (const point of points) expect(off(point, [...kept, kept[0]!])).toBeLessThanOrEqual(0.1001);
  });

  it('each piece of a path is its own, and one with curves is left as it is', () => {
    expect(simplifyPathData('M0 0 L1 0 L2 0 Z M5 5 L6 6 L7 7 Z', 0.1)).toBe(
      'M0 0 L2 0 Z M5 5 L7 7 Z',
    );
    expect(simplifyPathData('M0 0 Q5 3 10 0 L12 0 L14 0', 0.1)).toBe('M0 0 Q5 3 10 0 L12 0 L14 0');
  });

  // it reads the points before compactPathData does: what it cannot pair would be gone without a word
  it('numbers that make no points are an error that shows the path, never a shape without them', () => {
    for (const d of ['M0,0 L5,0 L5,5 Z', 'M0 0 L1 1 L2 L3 3', 'M0 0 L1 1 L2']) {
      expect(() => simplifyPathData(d, 0.1), d).toThrow(d);
      expect(() => compactSvg(`<svg><path d="${d}"/></svg>`), d).toThrow(d);
    }
  });
});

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

  it('compactSvg rewrites a d in single quotes too (Z84)', () => {
    expect(compactSvg("<svg><path d='M0 0 L1.04 1 Z'/></svg>")).toBe(
      "<svg><path d='m0 0l1 1z'/></svg>",
    );
    expect(compactSvg('<svg><path fill="red" d="M0 0 L2 2"/></svg>')).toBe(
      '<svg><path fill="red" d="m0 0l2 2"/></svg>',
    );
  });

  it('an odd count of coordinates is an error that shows the path (Z89)', () => {
    expect(() => compactPathData('M0 0 L1 1 L2')).toThrow(/odd.*M0 0 L1 1 L2/);
    expect(() => compactPathData('M0 0 L1 1 L2 L3 3')).toThrow(/M0 0 L1 1 L2 L3 3/);
  });

  it('compactSvg rewrites every d of an svg and nothing else', () => {
    const svg = '<svg viewBox="0 0 2 2"><path d="M0 0 L1.04 1 Z"/><path d="M1 1 L2 2"/></svg>';
    expect(compactSvg(svg)).toBe(
      '<svg viewBox="0 0 2 2"><path d="m0 0l1 1z"/><path d="m1 1l1 1"/></svg>',
    );
  });
});

const alpha = async (svg: string, width = 2560): Promise<Buffer> =>
  sharp(Buffer.from(svg)).resize({ width }).ensureAlpha().extractChannel(3).raw().toBuffer();

describe('a compact shape draws the same outline', () => {
  const root = resolve(import.meta.dirname, '..');
  const files = generateShapeFiles(resolve(root, 'src/assets/shapes'));
  const wanted = files.filter(([file]) => {
    const [name] = file.replace(/\.svg$/, '').split('.');
    return file.startsWith('sea-tile-') || (SHAPE_NAMES as readonly string[]).includes(name!);
  });

  it('draws the five outlines of every shape and both sea tiles', () => {
    expect(wanted.length).toBe(SHAPE_NAMES.length * 5 + 2);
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

describe('a compact strip draws the same edge (Z92)', () => {
  const root = resolve(import.meta.dirname, '..');
  const strips = [...rawEdgeFiles(root)].filter(([path]) => path.startsWith('public/edges/'));

  it('covers every strip the generator writes', () => {
    expect(strips.length).toBeGreaterThanOrEqual(49);
  });

  /**
   * 2560 px wide, or 3 times the tile for a tile drawn small (the underline is 96 px wide, a 1.5 px
   * stroke: at 2560 px a deviation of 0.05 would show 27 times, a size no one ever sees it at)
   */
  const renderWidth = (svg: string) => Math.min(2560, 3 * +/viewBox="0 0 (\d+)/.exec(svg)![1]!);

  it.each(strips)(
    'a compact strip draws the same edge at 2560 px: %s',
    async (_path, svg) => {
      const compact = compactSvg(svg);
      // curves are left as they are: nothing to compare
      if (compact === svg) return;
      const width = renderWidth(svg);
      const [before, after] = await Promise.all([alpha(svg, width), alpha(compact, width)]);
      expect(after.length).toBe(before.length);
      let inside = 0;
      let differ = 0;
      for (let i = 0; i < before.length; i++) {
        if (before[i]! > 127) inside++;
        if (Math.abs(before[i]! - after[i]!) > 127) differ++;
      }
      expect(inside).toBeGreaterThan(0);
      expect(differ / inside).toBeLessThanOrEqual(0.002);
    },
    30_000,
  );

  it('the measure finds a strip that was drawn differently', async () => {
    const [, svg] = strips.find(([path]) => path.includes('torn-top-1'))!;
    const shifted = svg.replace(/d="M([\d.]+) /, (_all, x: string) => `d="M${+x + 40} `);
    expect(shifted).not.toBe(svg);
    const [before, after] = await Promise.all([alpha(svg), alpha(shifted)]);
    let differ = 0;
    for (let i = 0; i < before.length; i++) if (Math.abs(before[i]! - after[i]!) > 127) differ++;
    expect(differ).toBeGreaterThan(0);
  });
});
