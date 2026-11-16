import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { changedPixels, pixelDrift } from './pixel-match';

const SIDE = 64;

/** the raw grey levels of a test tile, a ramp so no two neighbours are alike */
function levels(): Buffer {
  const data = Buffer.alloc(SIDE * SIDE);
  for (let i = 0; i < data.length; i++) data[i] = (i * 37) % 256;
  return data;
}

function png(data: Buffer, compressionLevel = 6): Promise<Buffer> {
  return sharp(data, { raw: { width: SIDE, height: SIDE, channels: 1 } })
    .png({ compressionLevel })
    .toBuffer();
}

describe('changedPixels (tiles no encoder can move)', () => {
  it('counts a single pixel one level off', async () => {
    const moved = levels();
    moved[100] += 1;
    expect(await changedPixels(await png(levels()), await png(moved))).toBe(1);
  });

  it('is 0 for the same pixels in a PNG compressed differently', async () => {
    const [a, b] = await Promise.all([png(levels(), 9), png(levels(), 0)]);
    expect(a.equals(b)).toBe(false);
    expect(await changedPixels(a, b)).toBe(0);
  });
});

describe('pixelDrift (a tile that passes through a lossy decoder)', () => {
  it('counts a pixel two levels off as far', async () => {
    const moved = levels();
    moved[5] += 2;
    const drift = await pixelDrift(await png(levels()), await png(moved));
    expect(drift.far).toBe(1 / (SIDE * SIDE));
  });
});
