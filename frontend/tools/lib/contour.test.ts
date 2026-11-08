import { describe, expect, it } from 'vitest';
import {
  douglasPeucker,
  flattenTopRun,
  largestOutline,
  marchingSquares,
  type Pt,
  polygonArea,
  toPathD,
} from './contour';
import type { Mask } from './raster';

const blank = (width: number, height: number): Mask => ({
  data: new Uint8Array(width * height),
  width,
  height,
});

const disc = (m: Mask, cx: number, cy: number, r: number, value = 1) => {
  for (let y = 0; y < m.height; y++)
    for (let x = 0; x < m.width; x++)
      if (Math.hypot(x - cx, y - cy) <= r) m.data[y * m.width + x] = value;
};

const perimeter = (p: Pt[]) =>
  p.reduce((sum, [x, y], i) => {
    const [nx, ny] = p[(i + 1) % p.length];
    return sum + Math.hypot(nx - x, ny - y);
  }, 0);

describe('contour', () => {
  it('traces a 10×10 square to area 99.5: straight sides on the pixel boundary, corners chamfered by ⅛ px²', () => {
    const m = blank(20, 20);
    for (let y = 5; y < 15; y++) for (let x = 5; x < 15; x++) m.data[y * 20 + x] = 1;
    const outline = largestOutline(m);
    expect(Math.abs(polygonArea(outline))).toBeCloseTo(99.5, 6);
    expect(Math.min(...outline.map(([x]) => x))).toBe(5);
    expect(Math.max(...outline.map(([x]) => x))).toBe(15);
  });

  it('traces a circle: perimeter within 10 %, simplified to ≤ 40 points keeping the area ±3 %', () => {
    const m = blank(64, 64);
    disc(m, 32, 32, 20);
    const outline = largestOutline(m);
    expect(perimeter(outline)).toBeGreaterThan(2 * Math.PI * 20 * 0.9);
    expect(perimeter(outline)).toBeLessThan(2 * Math.PI * 20 * 1.1);
    const simple = douglasPeucker(outline, 1);
    expect(simple.length).toBeLessThanOrEqual(40);
    expect(simple.length).toBeGreaterThanOrEqual(6);
    const a = Math.abs(polygonArea(outline));
    expect(Math.abs(Math.abs(polygonArea(simple)) - a) / a).toBeLessThan(0.03);
  });

  it('a ring has two contours of opposite orientation', () => {
    const m = blank(64, 64);
    disc(m, 32, 32, 20);
    disc(m, 32, 32, 10, 0);
    const contours = marchingSquares(m);
    expect(contours).toHaveLength(2);
    const [a, b] = contours.map(polygonArea);
    expect(Math.sign(a)).toBe(-Math.sign(b));
  });

  it('keeps a shape that touches the image border closed', () => {
    const m = blank(8, 8);
    m.data.fill(1);
    expect(Math.abs(polygonArea(largestOutline(m)))).toBeCloseTo(63.5, 6);
  });

  it('flattenTopRun bridges the valleys of the top edge between two x positions, nothing else', () => {
    // counter-clockwise on screen, like marchingSquares: the top edge runs right to left
    const crown: Pt[] = [
      [0, 100],
      [100, 100],
      [100, 40],
      [80, 10],
      [60, 30],
      [40, 5],
      [20, 25],
      [0, 40],
    ];
    const flat = flattenTopRun(crown, 10, 90);
    expect(flat).toContainEqual([80, 10]);
    expect(flat).toContainEqual([40, 5]);
    expect(flat).not.toContainEqual([60, 30]);
    // the rest of the outline is untouched, and the label only ever grows
    for (const pt of [
      [0, 100],
      [100, 100],
      [100, 40],
      [0, 40],
    ] as Pt[]) {
      expect(flat).toContainEqual(pt);
    }
    expect(Math.abs(polygonArea(flat))).toBeGreaterThan(Math.abs(polygonArea(crown)));
    expect(Math.sign(polygonArea(flat))).toBe(Math.sign(polygonArea(crown)));
  });

  it('flattenTopRun leaves a polygon without vertices in the span alone', () => {
    const square: Pt[] = [
      [0, 10],
      [10, 10],
      [10, 0],
      [0, 0],
    ];
    expect(flattenTopRun(square, 4, 6)).toEqual(square);
  });

  it('toPathD writes M … Z and scales', () => {
    const d = toPathD(
      [
        [0, 0],
        [10, 0],
        [10, 10],
      ],
      0.5,
    );
    expect(d).toBe('M0 0 L5 0 L5 5 Z');
  });
});
