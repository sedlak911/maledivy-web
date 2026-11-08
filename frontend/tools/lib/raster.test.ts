import { describe, expect, it } from 'vitest';
import {
  close,
  countHoles,
  dilate,
  distanceTransform,
  erode,
  fillHoles,
  labelComponents,
  type Mask,
  open,
  removeIslands,
  signedDistance,
} from './raster';

const blank = (width: number, height: number): Mask => ({
  data: new Uint8Array(width * height),
  width,
  height,
});

const rect = (m: Mask, x0: number, y0: number, w: number, h: number) => {
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) m.data[y * m.width + x] = 1;
};

const disc = (m: Mask, cx: number, cy: number, r: number) => {
  for (let y = 0; y < m.height; y++)
    for (let x = 0; x < m.width; x++)
      if (Math.hypot(x - cx, y - cy) <= r) m.data[y * m.width + x] = 1;
};

const area = (m: Mask) => m.data.reduce((a, b) => a + b, 0);

describe('raster primitives', () => {
  const shapes = () => {
    const m = blank(64, 64);
    rect(m, 4, 4, 20, 10);
    disc(m, 44, 44, 6);
    m.data[60 * 64 + 2] = 1;
    m.data[2 * 64 + 60] = 1;
    return m;
  };

  it('labels components with areas; removeIslands drops the two 1 px specks and keeps 2 shapes', () => {
    const m = shapes();
    const { count, areas } = labelComponents(m);
    expect(count).toBe(4);
    expect(areas.filter((a) => a === 1)).toHaveLength(2);
    const clean = removeIslands(m, 0.0005 * 20); // 1 %: the specks are 0.3 % of the ink each
    expect(labelComponents(clean).count).toBe(2);
    expect(area(clean)).toBe(area(m) - 2);
  });

  it('distance transform is euclidean and zero inside', () => {
    const m = shapes();
    const dt = distanceTransform(m);
    expect(dt[9 * 64 + 14]).toBe(0);
    // the point 3 left and 4 above the rectangle's corner (4, 4) is 5 px from it
    expect(dt[(4 - 4) * 64 + (4 - 3)]).toBeCloseTo(5, 5);
  });

  it('signedDistance is negative inside, zero-ish on the boundary, positive outside', () => {
    const m = blank(32, 32);
    rect(m, 8, 8, 16, 16);
    const sd = signedDistance(m);
    expect(sd[16 * 32 + 16]).toBeLessThan(-5);
    expect(sd[8 * 32 + 8]).toBeLessThanOrEqual(0);
    expect(sd[8 * 32 + 8]).toBeGreaterThanOrEqual(-1);
    expect(sd[2 * 32 + 16]).toBeCloseTo(6, 5);
  });

  it('open with r 1.5 removes 1 px protrusions but keeps a 3 px bar', () => {
    const m = blank(40, 20);
    rect(m, 4, 8, 30, 3);
    m.data[7 * 40 + 10] = 1; // a 1 px spur on the bar
    const opened = open(m, 1.5); // r 1 still fits a plus-shaped element under the spur
    expect(opened.data[7 * 40 + 10]).toBe(0);
    expect(opened.data[9 * 40 + 20]).toBe(1);
    expect(area(opened)).toBeGreaterThan(area(m) * 0.8);
  });

  it('close with r 2 bridges a 3 px gap', () => {
    const m = blank(40, 20);
    rect(m, 4, 5, 10, 10);
    rect(m, 17, 5, 10, 10);
    expect(labelComponents(m).count).toBe(2);
    expect(labelComponents(close(m, 2)).count).toBe(1);
  });

  it('dilate grows and erode shrinks by the radius', () => {
    const m = blank(40, 40);
    rect(m, 15, 15, 10, 10);
    const grown = dilate(m, 3);
    expect(grown.data[12 * 40 + 20]).toBe(1);
    expect(grown.data[11 * 40 + 20]).toBe(0);
    const shrunk = erode(m, 3);
    expect(shrunk.data[18 * 40 + 20]).toBe(1);
    expect(shrunk.data[17 * 40 + 20]).toBe(0);
  });

  it('fillHoles fills a ring; countHoles reports 1 before and 0 after', () => {
    const m = blank(32, 32);
    disc(m, 16, 16, 10);
    for (let y = 0; y < 32; y++)
      for (let x = 0; x < 32; x++) if (Math.hypot(x - 16, y - 16) <= 5) m.data[y * 32 + x] = 0;
    expect(countHoles(m)).toBe(1);
    const filled = fillHoles(m);
    expect(countHoles(filled)).toBe(0);
    expect(filled.data[16 * 32 + 16]).toBe(1);
  });
});
