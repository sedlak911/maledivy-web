import { readFileSync } from 'node:fs';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { compositeStats, encodeRelief, generateRelief, LIGHT_DAY, RELIEF } from './generate-relief';

const height = readFileSync(new URL(`./${RELIEF.height}`, import.meta.url));
const TABLE: readonly [number, number, number] = [0xf8, 0xee, 0xd6];
const tiles = generateRelief(height, RELIEF);

/** how much relief a pixel carries: distance of the red channel from the tile's flat value */
async function amount(buf: Buffer, flat: 0 | 255): Promise<{ a: Buffer; size: number }> {
  const { data, info } = await sharp(buf).raw().toBuffer({ resolveWithObject: true });
  const a = Buffer.alloc(info.width * info.height);
  for (let i = 0; i < a.length; i++) a[i] = Math.abs(data[i * 3] - flat);
  return { a, size: info.width };
}

describe('generateRelief (height map → two full-amplitude blend tiles, spec § 4.1)', () => {
  it('writes two 1024² RGB tiles: shade white → shadow colour, light black → light colour', async () => {
    const { shade, light } = await tiles;
    for (const [buf, flat, rgb] of [
      [shade, 255, RELIEF.shadeRgb],
      [light, 0, RELIEF.lightRgb],
    ] as const) {
      const { data, info } = await sharp(buf).raw().toBuffer({ resolveWithObject: true });
      expect([info.width, info.height, info.channels]).toEqual([RELIEF.size, RELIEF.size, 3]);
      let flats = 0;
      let deep = 0;
      for (let i = 0; i < data.length; i += 3 * 97) {
        if (data[i] === flat) flats++;
        if (Math.abs(data[i] - flat) > 0.6 * Math.abs(rgb[0] - flat)) deep++;
        // every pixel lies on the line flat → rgb
        const t = (data[i] - flat) / (rgb[0] - flat);
        expect(Math.abs(data[i + 1] - (flat + (rgb[1] - flat) * t))).toBeLessThanOrEqual(1.5);
        expect(Math.abs(data[i + 2] - (flat + (rgb[2] - flat) * t))).toBeLessThanOrEqual(1.5);
      }
      expect(flats, 'flat pixels exist (the other sign lives there)').toBeGreaterThan(0);
      expect(deep, 'the tile uses its full amplitude').toBeGreaterThan(0);
    }
  });

  it('shade and light never overlap: a pixel is lit or shaded, not both', async () => {
    const { shade, light } = await tiles;
    const s = await amount(shade, 255);
    const l = await amount(light, 0);
    let both = 0;
    for (let i = 0; i < s.a.length; i++) if (s.a[i] > 0 && l.a[i] > 0) both++;
    expect(both / s.a.length).toBeLessThan(0.001);
  });

  it('is seamless: edge columns differ no more than interior neighbours', async () => {
    const { shade } = await tiles;
    const { a, size } = await amount(shade, 255);
    let edge = 0;
    let inner = 0;
    for (let y = 0; y < size; y++) {
      edge += Math.abs(a[y * size] - a[y * size + size - 1]);
      inner += Math.abs(a[y * size + 200] - a[y * size + 201]);
    }
    expect(edge / size).toBeLessThanOrEqual((inner / size) * 1.5 + 0.5);
  });

  it('on the table colour it reads as quiet paper: luminance SD 1.3–2 levels, peaks within ±4.5', async () => {
    const { shade, light } = await tiles;
    const s = await compositeStats(shade, light, TABLE);
    expect(s.sd).toBeGreaterThanOrEqual(1.3);
    expect(s.sd).toBeLessThanOrEqual(2);
    expect(s.max).toBeLessThanOrEqual(4.5);
    expect(s.min).toBeGreaterThanOrEqual(-4.5);
  });

  it('bumps span several texels, not single-texel sparkle', async () => {
    const { light } = await tiles;
    const { a, size } = await amount(light, 0);
    // neighbour correlation: smooth relief keeps most of its variance between adjacent texels
    let sq = 0;
    let dsq = 0;
    let mean = 0;
    for (let i = 0; i < a.length; i++) mean += a[i];
    mean /= a.length;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size - 1; x++) {
        const i = y * size + x;
        sq += (a[i] - mean) ** 2;
        dsq += (a[i] - a[i + 1]) ** 2;
      }
    }
    expect(dsq / sq, 'neighbour difference energy / variance (white noise ≈ 2)').toBeLessThan(0.5);
  });

  it('the shaded flank is the one turned away from the light', async () => {
    const { shade } = await tiles;
    const { a, size } = await amount(shade, 255);
    const { data: h } = await sharp(height)
      .toColourspace('b-w')
      .resize(size, size)
      .blur(RELIEF.smooth)
      .raw()
      .toBuffer({ resolveWithObject: true });
    // slope along the shadow throw: a surface rising toward down-right faces up-left, i.e. the
    // light; one falling that way is turned away from it and carries the shade
    let away = 0;
    let nAway = 0;
    let toward = 0;
    let nToward = 0;
    for (let y = 1; y < size - 1; y += 2) {
      for (let x = 1; x < size - 1; x += 2) {
        const i = y * size + x;
        const dx = h[i + 1] - h[i - 1];
        const dy = h[i + size] - h[i - size];
        const slope = dx * LIGHT_DAY.dx + dy * LIGHT_DAY.dy;
        if (slope < -2) {
          away += a[i];
          nAway++;
        } else if (slope > 2) {
          toward += a[i];
          nToward++;
        }
      }
    }
    expect(away / nAway).toBeGreaterThan((toward / nToward) * 2);
  });

  it('is deterministic, each webp stays under 110 kB and keeps the relief after decoding', async () => {
    const one = await tiles;
    const two = await generateRelief(height, RELIEF);
    expect(one.shade.equals(two.shade)).toBe(true);
    const shadeWebp = await encodeRelief(one.shade);
    const lightWebp = await encodeRelief(one.light);
    for (const webp of [shadeWebp, lightWebp]) {
      expect(webp.byteLength).toBeLessThan(110_000);
      expect((await sharp(webp).metadata()).hasAlpha).toBe(false);
    }
    const png = await compositeStats(one.shade, one.light, TABLE);
    const decoded = await compositeStats(
      await sharp(shadeWebp).png().toBuffer(),
      await sharp(lightWebp).png().toBuffer(),
      TABLE,
    );
    expect(decoded.sd, 'lossy encoding kept the modulation').toBeGreaterThan(png.sd * 0.85);
  });
});
