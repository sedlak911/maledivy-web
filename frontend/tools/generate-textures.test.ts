import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { beforeAll, describe, expect, it } from 'vitest';
import { relativeLuminance } from './lib/contrast';
import { pixelDrift, SAME_TILE } from './lib/pixel-match';
import {
  encodeTexture,
  generateTexture,
  MARKER,
  markerLift,
  TEXTURE_OUTPUT,
  TEXTURE_SIZE,
  TEXTURE_SOURCES_DIR,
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

  // ADR 0016: the big sheet, after the old demo's recycled paper (its own files are of unknown origin)
  it('speckle: centred on 0x80, a tile of 1024², flecks dark and light that grain does not have', async () => {
    const speckle = await stats(await generateTexture('speckle'));
    const grain = await stats(await generateTexture('grain'));
    expect(speckle.meta.width).toBe(TEXTURE_SIZE);
    expect(speckle.info.channels).toBe(1);
    expect(Math.abs(speckle.mean - 0x80)).toBeLessThanOrEqual(2);
    const share = (data: Buffer, mean: number, test: (d: number) => boolean) =>
      data.filter((v) => test(v - mean)).length / data.length;
    // a fleck is a few texels 40+ levels off the paper, which the grain's tooth never reaches
    expect(share(speckle.data, speckle.mean, (d) => d <= -40)).toBeGreaterThan(0.002);
    expect(share(speckle.data, speckle.mean, (d) => d >= 30)).toBeGreaterThan(0.002);
    expect(share(grain.data, grain.mean, (d) => d <= -40)).toBeLessThan(0.0005);
    // and the paper is cloudy, more than the grain's formation
    expect(blockSd(speckle.data, TEXTURE_SIZE)).toBeGreaterThan(blockSd(grain.data, TEXTURE_SIZE));
    // the tooth between the flecks is calm: most of the tile stays within ±12 of the mean
    expect(share(speckle.data, speckle.mean, (d) => Math.abs(d) <= 12)).toBeGreaterThan(0.85);
  });

  it('is deterministic for the same seed and differs for another seed', async () => {
    const a = await generateTexture('grain', TEXTURE_SIZE, 2027);
    const b = await generateTexture('grain', TEXTURE_SIZE, 2027);
    const c = await generateTexture('grain', TEXTURE_SIZE, 2028);
    expect(a.equals(b)).toBe(true);
    expect(a.equals(c)).toBe(false);
  });

  for (const kind of ['grain', 'speckle'] as TextureKind[]) {
    it(`${kind} tiles seamlessly: left/right and top/bottom edges stay as close as inner neighbours`, async () => {
      const size = TEXTURE_SIZE;
      const { data } = await stats(await generateTexture(kind));
      let edgeDiff = 0;
      let innerDiff = 0;
      for (let k = 0; k < size; k++) {
        edgeDiff += Math.abs(data[k * size] - data[k * size + size - 1]);
        edgeDiff += Math.abs(data[k] - data[(size - 1) * size + k]);
        innerDiff += Math.abs(data[k * size + size / 2 - 1] - data[k * size + size / 2]);
        innerDiff += Math.abs(data[(size / 2 - 1) * size + k] - data[(size / 2) * size + k]);
      }
      expect(edgeDiff / size).toBeLessThan((innerDiff / size) * 2 + 1);
    });
  }
});

describe('encodeTexture', () => {
  // the file the page loads, per kind (plan 7B, decision 5)
  const LIMIT: Record<string, number> = {
    grain: 76_000,
    fibre: 76_000,
    plastic: 76_000,
    speckle: 40_000,
  };
  for (const kind of ['grain', 'fibre', 'plastic', 'speckle'] as TextureKind[]) {
    it(`${kind}: the file the page loads keeps ≥ 80 % of the grain under ${LIMIT[kind] / 1000} kB`, async () => {
      const png = await generateTexture(kind);
      const encoded = await encodeTexture(png, TEXTURE_OUTPUT[kind]);
      const a = await stats(png);
      const b = await stats(encoded);
      expect(b.sd).toBeGreaterThanOrEqual(a.sd * 0.8);
      expect(encoded.length).toBeLessThan(LIMIT[kind]);
    });
  }
});

describe('marker tile (spec § 4.7): pen hairs baked over the heading colour', () => {
  const size = TEXTURE_SIZE;
  const chan = (c: number) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const NAVY = [0x12, 0x30, 0x4a];
  const PARCHMENT_L = relativeLuminance('#F0E0BC'); // parchment with the grain's worst −3
  let lift: Float32Array;
  let png: Buffer;
  let webp: Buffer;

  /** autocorrelation at `lag` px along an angle measured from +x, counter-clockwise on screen */
  const autocorrelation = (angleDeg: number, lag: number) => {
    const dx = Math.round(Math.cos((angleDeg * Math.PI) / 180) * lag);
    const dy = -Math.round(Math.sin((angleDeg * Math.PI) / 180) * lag);
    let mean = 0;
    for (const v of lift) mean += v;
    mean /= lift.length;
    let acc = 0;
    let variance = 0;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const a = lift[y * size + x] - mean;
        const b = lift[((y + dy + size) % size) * size + ((x + dx + size) % size)] - mean;
        acc += a * b;
        variance += a * a;
      }
    }
    return acc / variance;
  };

  beforeAll(async () => {
    lift = markerLift();
    png = await generateTexture('marker');
    webp = await encodeTexture(png, TEXTURE_OUTPUT.marker);
  }, 60_000);

  it('only lifts, up to the ceiling, and most of the tile is plain ink', () => {
    let low = 0;
    let sum = 0;
    let max = 0;
    let min = Infinity;
    for (const v of lift) {
      sum += v;
      if (v <= 2) low++;
      if (v > max) max = v;
      if (v < min) min = v;
    }
    expect(min).toBeGreaterThanOrEqual(0);
    expect(max).toBeLessThanOrEqual(MARKER.lift);
    expect(low / lift.length).toBeGreaterThanOrEqual(0.7);
    expect(sum / lift.length).toBeGreaterThanOrEqual(1.5);
  });

  it('is opaque and baked over the heading colour: its commonest pixel is the ink', async () => {
    const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
    expect(info.channels).toBe(3);
    const counts = new Map<number, number>();
    for (let i = 0; i < data.length; i += 3) {
      const key = (data[i] << 16) + (data[i + 1] << 8) + data[i + 2];
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    const common = [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0];
    const rgb = [(common >> 16) & 255, (common >> 8) & 255, common & 255];
    rgb.forEach((v, ch) => expect(Math.abs(v - NAVY[ch])).toBeLessThanOrEqual(2));
  });

  it('is seamless: the wrap-around seam is no rougher than the inside of the tile', () => {
    const across = (x0: number, x1: number) => {
      let acc = 0;
      for (let y = 0; y < size; y++) acc += Math.abs(lift[y * size + x0] - lift[y * size + x1]);
      return acc / size;
    };
    expect(across(size - 1, 0)).toBeLessThan(across(511, 512) * 1.4);
    const down = (y0: number, y1: number) => {
      let acc = 0;
      for (let x = 0; x < size; x++) acc += Math.abs(lift[y0 * size + x] - lift[y1 * size + x]);
      return acc / size;
    };
    expect(down(size - 1, 0)).toBeLessThan(down(511, 512) * 1.4);
  });

  // measured past the width of a bundle: at 6 px the next but one hair of a bundle answers
  it('runs along the strokes: autocorrelation at 12 px is ≥ 3× stronger along 82° than across', () => {
    const along = autocorrelation(MARKER.angle, 12);
    const acrossStrokes = Math.abs(autocorrelation(MARKER.angle - 90, 12));
    expect(along).toBeGreaterThanOrEqual(3 * acrossStrokes);
  });

  it('is deterministic', async () => {
    expect(Buffer.compare(await generateTexture('marker'), png)).toBe(0);
  });

  it('the page file stays within 28 kB', () => {
    expect(webp.length).toBeLessThanOrEqual(28_000);
  });

  it('the worst pixel of the file the page loads is ≥ 7 : 1 on parchment with grain −3', async () => {
    const { data } = await sharp(webp).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    let worst = 0;
    for (let i = 0; i < data.length; i += 3) {
      const L = 0.2126 * chan(data[i]) + 0.7152 * chan(data[i + 1]) + 0.0722 * chan(data[i + 2]);
      if (L > worst) worst = L;
    }
    expect((PARCHMENT_L + 0.05) / (worst + 0.05)).toBeGreaterThanOrEqual(7);
  });
});

describe('the PNG tiles in src/assets/textures are what the generator makes', () => {
  it.each(['grain', 'fibre', 'plastic'] as const)(
    '%s: pixel for pixel, within rounding',
    async (kind) => {
      const made = await generateTexture(kind);
      const kept = readFileSync(join(TEXTURE_SOURCES_DIR, `${kind}-${TEXTURE_SIZE}.png`));
      const drift = await pixelDrift(made, kept);
      expect(
        drift.mean,
        `${kind}: the tile changed; after a sharp upgrade that is sharp, not the generator (SOURCES.md)`,
      ).toBeLessThanOrEqual(SAME_TILE.mean);
      expect(drift.far, `${kind}: too many pixels moved`).toBeLessThanOrEqual(SAME_TILE.far);
    },
  );

  it('the steps after a sharp upgrade run the pixel tests before the generators', () => {
    const steps = readFileSync('public/textures/SOURCES.md', 'utf8');
    const tests = steps.indexOf(
      'npx vitest run tools/generate-textures.test.ts tools/import-texture.test.ts',
    );
    expect(tests).toBeGreaterThan(-1);
    expect(tests).toBeLessThan(steps.indexOf('npm run textures', tests));
  });
});
