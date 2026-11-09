import sharp from 'sharp';
import { beforeAll, describe, expect, it } from 'vitest';
import { relativeLuminance } from './lib/contrast';
import {
  encodeTexture,
  generateTexture,
  MARKER,
  markerLift,
  TEXTURE_KINDS,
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

describe('wood tile (ADR 0012): the birch plywood of the kids table', () => {
  const size = TEXTURE_SIZE;
  let data: Buffer;
  let mean: number;
  let sd: number;

  beforeAll(async () => {
    expect(TEXTURE_KINDS).toContain('wood');
    const webp = await encodeTexture(await generateTexture('wood'), TEXTURE_OUTPUT.wood);
    ({ data, mean, sd } = await stats(webp));
  }, 60_000);

  /** mean absolute difference between column (row) a and column (row) b */
  const between = (axis: 'x' | 'y', a: number, b: number) => {
    let acc = 0;
    for (let i = 0; i < size; i++) {
      acc +=
        axis === 'x'
          ? Math.abs(data[i * size + a] - data[i * size + b])
          : Math.abs(data[a * size + i] - data[b * size + i]);
    }
    return acc / size;
  };

  it('the wood tile is centred on mid grey, so the table keeps the colour of paper-table', () => {
    expect(mean).toBeGreaterThanOrEqual(128 - 3);
    expect(mean).toBeLessThanOrEqual(128 + 3);
  });

  it('its grain runs along the board', () => {
    expect(roughness(data, size, 'x')).toBeLessThan(0.5 * roughness(data, size, 'y'));
  });

  it('it tiles without a seam', () => {
    let columns = 0;
    let rows = 0;
    for (let i = 0; i < size - 1; i++) {
      columns += between('x', i, i + 1);
      rows += between('y', i, i + 1);
    }
    expect(between('x', size - 1, 0)).toBeLessThanOrEqual(1.5 * (columns / (size - 1)));
    expect(between('y', size - 1, 0)).toBeLessThanOrEqual(1.5 * (rows / (size - 1)));
  });

  it('calm enough beside the notes', () => {
    expect(sd).toBeGreaterThanOrEqual(5);
    expect(sd).toBeLessThanOrEqual(12);
  });
});
