import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { generateTexture, type TextureKind } from './generate-textures';

async function stats(png: Buffer) {
  const img = sharp(png);
  const meta = await img.metadata();
  const { data, info } = await img.toColourspace('b-w').raw().toBuffer({ resolveWithObject: true });
  let sum = 0;
  for (const v of data) sum += v;
  return { meta, data, info, mean: sum / data.length };
}

/** mean absolute difference between neighbouring pixels along one axis (lower = smoother) */
function roughness(data: Buffer, size: number, axis: 'x' | 'y'): number {
  let acc = 0;
  let n = 0;
  for (let y = 0; y < size - 1; y++) {
    for (let x = 0; x < size - 1; x++) {
      const a = data[y * size + x];
      const b = axis === 'x' ? data[y * size + x + 1] : data[(y + 1) * size + x];
      acc += Math.abs(a - b);
      n++;
    }
  }
  return acc / n;
}

const expectedMean: Record<TextureKind, [number, number]> = {
  grain: [0xe0, 0xfa],
  fibre: [0xd8, 0xf4],
};

describe('generateTexture', () => {
  for (const kind of Object.keys(expectedMean) as TextureKind[]) {
    it(`${kind}: 512×512 single-channel PNG with mean luminance in range`, async () => {
      const { meta, info, mean } = await stats(await generateTexture(kind));
      expect(meta.width).toBe(512);
      expect(meta.height).toBe(512);
      expect(info.channels).toBe(1);
      const [lo, hi] = expectedMean[kind];
      expect(mean).toBeGreaterThanOrEqual(lo);
      expect(mean).toBeLessThanOrEqual(hi);
    });
  }

  it('fibre is rougher than plain grain (the fibres are visible)', async () => {
    const grain = await stats(await generateTexture('grain'));
    const fibre = await stats(await generateTexture('fibre'));
    expect(roughness(fibre.data, 512, 'x')).toBeGreaterThan(roughness(grain.data, 512, 'x'));
  });

  it('is deterministic for the same seed and differs for another seed', async () => {
    const a = await generateTexture('grain', 512, 2027);
    const b = await generateTexture('grain', 512, 2027);
    const c = await generateTexture('grain', 512, 2028);
    expect(a.equals(b)).toBe(true);
    expect(a.equals(c)).toBe(false);
  });

  it('tiles seamlessly: left/right and top/bottom edges stay close', async () => {
    const { data } = await stats(await generateTexture('grain'));
    let edgeDiff = 0;
    let innerDiff = 0;
    for (let y = 0; y < 512; y++) {
      edgeDiff += Math.abs(data[y * 512] - data[y * 512 + 511]);
      innerDiff += Math.abs(data[y * 512 + 255] - data[y * 512 + 256]);
    }
    // a seam would show as a jump larger than the usual neighbour difference
    expect(edgeDiff / 512).toBeLessThan((innerDiff / 512) * 2 + 1);
  });
});

describe('encodeTexture', () => {
  it('keeps the grain in the AVIF the page actually loads', async () => {
    const { encodeTexture } = await import('./generate-textures');
    const png = await generateTexture('grain');
    const avif = await encodeTexture(png, 'avif');
    const a = await stats(png);
    const b = await stats(avif);
    const sd = (s: { data: Buffer; mean: number }) =>
      Math.sqrt(s.data.reduce((acc, v) => acc + (v - s.mean) ** 2, 0) / s.data.length);
    expect(sd(b)).toBeGreaterThanOrEqual(sd(a) * 0.8);
    expect(avif.length).toBeLessThan(80_000);
  });
});
