import sharp from 'sharp';
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { contrastRatio } from './lib/contrast';
import {
  encodeTexture,
  generateTexture,
  MARKER,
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

describe('marker tile (spec § 4.7): lightens a navy fill, never darkens it', () => {
  let png: Buffer;
  let data: Buffer;
  const size = TEXTURE_SIZE;
  const hexOf = (rgb: number[]) =>
    `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
  const percentile = (d: Uint8Array | Buffer, p: number) => {
    const hist = new Array(256).fill(0);
    for (const v of d) hist[v]++;
    let acc = 0;
    for (let v = 0; v < 256; v++) {
      acc += hist[v];
      if (acc >= d.length * p) return v;
    }
    return 255;
  };
  /** autocorrelation at `lag` px along an angle measured from +x, counter-clockwise on screen */
  const autocorrelation = (angleDeg: number, lag: number) => {
    const dx = Math.round(Math.cos((angleDeg * Math.PI) / 180) * lag);
    const dy = -Math.round(Math.sin((angleDeg * Math.PI) / 180) * lag);
    let mean = 0;
    for (const v of data) mean += v;
    mean /= data.length;
    let acc = 0;
    let variance = 0;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const a = data[y * size + x] - mean;
        const b = data[((y + dy + size) % size) * size + ((x + dx + size) % size)] - mean;
        acc += a * b;
        variance += a * a;
      }
    }
    return acc / variance;
  };

  beforeAll(async () => {
    png = await generateTexture('marker');
    data = await sharp(png).toColourspace('b-w').raw().toBuffer();
  }, 60_000);

  it('only lifts: min ≥ 0x7F, p99 ≤ 0x90', () => {
    let min = 255;
    for (const v of data) if (v < min) min = v;
    expect(min).toBeGreaterThanOrEqual(0x7f);
    expect(percentile(data, 0.99)).toBeLessThanOrEqual(0x90);
  });

  it('is mostly full ink: mean 0x83–0x86, ≥ 70 % of pixels ≤ 0x82', () => {
    let sum = 0;
    let low = 0;
    for (const v of data) {
      sum += v;
      if (v <= 0x82) low++;
    }
    expect(sum / data.length).toBeGreaterThanOrEqual(0x83);
    expect(sum / data.length).toBeLessThanOrEqual(0x86);
    expect(low / data.length).toBeGreaterThanOrEqual(0.7);
  });

  it('is seamless: the wrap-around seam is no rougher than the inside of the tile', () => {
    const across = (x0: number, x1: number) => {
      let acc = 0;
      for (let y = 0; y < size; y++) acc += Math.abs(data[y * size + x0] - data[y * size + x1]);
      return acc / size;
    };
    expect(across(size - 1, 0)).toBeLessThan(across(511, 512) * 1.4);
    const down = (y0: number, y1: number) => {
      let acc = 0;
      for (let x = 0; x < size; x++) acc += Math.abs(data[y0 * size + x] - data[y1 * size + x]);
      return acc / size;
    };
    expect(down(size - 1, 0)).toBeLessThan(down(511, 512) * 1.4);
  });

  // measured past the width of a bundle: at 6 px the next but one hair of a 3 px spaced bundle answers
  it('runs along the strokes: autocorrelation at 12 px is ≥ 3× stronger along 82° than across', () => {
    const along = autocorrelation(MARKER.angle, 12);
    const acrossStrokes = Math.abs(autocorrelation(MARKER.angle - 90, 12));
    expect(along).toBeGreaterThanOrEqual(3 * acrossStrokes);
  });

  it('is deterministic', async () => {
    expect(Buffer.compare(await generateTexture('marker'), png)).toBe(0);
  });

  it('the page file is WebP q60 within 28 kB and keeps the ceiling', async () => {
    const out = TEXTURE_OUTPUT.marker;
    expect(out).toEqual({ format: 'webp', quality: 60 });
    const webp = await encodeTexture(png, out);
    expect(webp.length).toBeLessThanOrEqual(28_000);
    const decoded = await sharp(webp).toColourspace('b-w').raw().toBuffer();
    expect(percentile(decoded, 0.99)).toBeLessThanOrEqual(0x90);
  });

  it('worst pixel: navy lifted by the tile p99 in hard-light on parchment with grain −3 is ≥ 7 : 1', () => {
    const t = percentile(data, 0.99) / 255;
    const navy = [18, 48, 74];
    const lifted = navy.map((v) => {
      const c = v / 255;
      return (t < 0.5 ? 2 * c * t : 1 - 2 * (1 - c) * (1 - t)) * 255;
    });
    const parchment = hexOf([0xf3 - 3, 0xe3 - 3, 0xbf - 3]);
    expect(contrastRatio(hexOf(lifted), parchment)).toBeGreaterThanOrEqual(7);
    expect(readFileSync(new URL('../../DESIGN.md', import.meta.url), 'utf8')).toContain(
      'ink-navy: "#12304A"',
    );
  });
});
