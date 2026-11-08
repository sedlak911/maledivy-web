import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import {
  encodeTexture,
  generateTexture,
  TEXTURE_OUTPUT,
  TEXTURE_SIZE,
  type TextureKind,
} from './generate-textures';

async function stats(png: Buffer) {
  const img = sharp(png);
  const meta = await img.metadata();
  const { data, info } = await img.toColourspace('b-w').raw().toBuffer({ resolveWithObject: true });
  let sum = 0;
  for (const v of data) sum += v;
  const mean = sum / data.length;
  let sq = 0;
  for (const v of data) sq += (v - mean) ** 2;
  return { meta, data, info, mean, sd: Math.sqrt(sq / data.length) };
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

/** mean of 64×64 blocks: paper "formation" shows up as block-to-block variation */
function blockSd(data: Buffer, size: number, block = 64): number {
  const means: number[] = [];
  for (let by = 0; by < size; by += block) {
    for (let bx = 0; bx < size; bx += block) {
      let s = 0;
      for (let y = by; y < by + block; y++)
        for (let x = bx; x < bx + block; x++) s += data[y * size + x];
      means.push(s / (block * block));
    }
  }
  const m = means.reduce((a, b) => a + b, 0) / means.length;
  return Math.sqrt(means.reduce((a, v) => a + (v - m) ** 2, 0) / means.length);
}

describe('generateTexture (hard-light tiles centred on mid grey)', () => {
  for (const kind of ['grain', 'fibre'] as TextureKind[]) {
    it(`${kind}: ${TEXTURE_SIZE}² single-channel PNG centred on 0x80 so the token colour survives`, async () => {
      const { meta, info, mean, sd } = await stats(await generateTexture(kind));
      expect(meta.width).toBe(TEXTURE_SIZE);
      expect(meta.height).toBe(TEXTURE_SIZE);
      expect(info.channels).toBe(1);
      expect(mean).toBeGreaterThanOrEqual(0x80 - 2);
      expect(mean).toBeLessThanOrEqual(0x80 + 2);
      // review 2: spread ≈ 10 so hard-light leaves ≈ 1.2 / 2.5 / 6 levels at table / text / deco strength
      expect(sd).toBeGreaterThanOrEqual(8);
      expect(sd).toBeLessThanOrEqual(13);
    });
  }

  it('grain has a little paper formation (slow mottling) but no sponge blotches', async () => {
    const { data } = await stats(await generateTexture('grain'));
    // review 3: 40 px blotches at 4.4 SD read as sponge paint; keep the slow part ≤ 1.5 SD
    expect(blockSd(data, TEXTURE_SIZE)).toBeGreaterThan(0.5);
    expect(blockSd(data, TEXTURE_SIZE)).toBeLessThanOrEqual(1.5);
  });

  it('plastic is fine speckle only: no formation, no fibres, SD 8–12', async () => {
    const plastic = await stats(await generateTexture('plastic'));
    const grain = await stats(await generateTexture('grain'));
    expect(plastic.sd).toBeGreaterThanOrEqual(8);
    expect(plastic.sd).toBeLessThanOrEqual(12);
    expect(blockSd(plastic.data, TEXTURE_SIZE)).toBeLessThan(0.5);
    expect(roughness(plastic.data, TEXTURE_SIZE, 'x')).toBeGreaterThan(
      roughness(grain.data, TEXTURE_SIZE, 'x') * 0.9,
    );
    expect(TEXTURE_OUTPUT.plastic.format).toBe('webp');
  });

  it('fibre is rougher than plain grain (the fibres are visible)', async () => {
    const grain = await stats(await generateTexture('grain'));
    const fibre = await stats(await generateTexture('fibre'));
    expect(roughness(fibre.data, TEXTURE_SIZE, 'x')).toBeGreaterThan(
      roughness(grain.data, TEXTURE_SIZE, 'x'),
    );
  });

  it('is deterministic for the same seed and differs for another seed', async () => {
    const a = await generateTexture('grain', TEXTURE_SIZE, 2027);
    const b = await generateTexture('grain', TEXTURE_SIZE, 2027);
    const c = await generateTexture('grain', TEXTURE_SIZE, 2028);
    expect(a.equals(b)).toBe(true);
    expect(a.equals(c)).toBe(false);
  });

  it('tiles seamlessly: left/right edges stay as close as inner neighbours', async () => {
    const size = TEXTURE_SIZE;
    const { data } = await stats(await generateTexture('grain'));
    let edgeDiff = 0;
    let innerDiff = 0;
    for (let y = 0; y < size; y++) {
      edgeDiff += Math.abs(data[y * size] - data[y * size + size - 1]);
      innerDiff += Math.abs(data[y * size + size / 2 - 1] - data[y * size + size / 2]);
    }
    expect(edgeDiff / size).toBeLessThan((innerDiff / size) * 2 + 1);
  });
});

describe('encodeTexture', () => {
  for (const kind of ['grain', 'fibre', 'plastic'] as TextureKind[]) {
    it(`${kind}: the file the page loads keeps ≥ 80 % of the grain under 110 kB`, async () => {
      const png = await generateTexture(kind);
      const encoded = await encodeTexture(png, TEXTURE_OUTPUT[kind]);
      const a = await stats(png);
      const b = await stats(encoded);
      expect(b.sd).toBeGreaterThanOrEqual(a.sd * 0.8);
      expect(encoded.length).toBeLessThan(110_000);
    });
  }
});
