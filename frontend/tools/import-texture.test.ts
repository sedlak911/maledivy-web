import { readFileSync } from 'node:fs';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { importTexture, TEXTURE_SOURCES } from './import-texture';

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

describe('importTexture (CC0 photo → grayscale multiply tile)', () => {
  const src = readFileSync(new URL('./sources/cardboard002-ambientcg-1k.jpg', import.meta.url));

  it('cardboard: 512×512 single-channel PNG, light enough to multiply over paper-sand', async () => {
    const { meta, info, mean, sd } = await stats(
      await importTexture(src, TEXTURE_SOURCES.cardboard),
    );
    expect(meta.width).toBe(512);
    expect(meta.height).toBe(512);
    expect(info.channels).toBe(1);
    expect(mean).toBeGreaterThanOrEqual(0xc8);
    expect(mean).toBeLessThanOrEqual(0xe8);
    // visibly cardboard, not a flat tint: the photo's own contrast is stretched to the target
    expect(sd).toBeGreaterThanOrEqual(TEXTURE_SOURCES.cardboard.sd * 0.8);
    expect(sd).toBeLessThanOrEqual(TEXTURE_SOURCES.cardboard.sd * 1.2);
  });

  it('keeps the source tile seamless after resampling', async () => {
    const { data } = await stats(await importTexture(src, TEXTURE_SOURCES.cardboard));
    let edgeDiff = 0;
    let innerDiff = 0;
    for (let y = 0; y < 512; y++) {
      edgeDiff += Math.abs(data[y * 512] - data[y * 512 + 511]);
      innerDiff += Math.abs(data[y * 512 + 255] - data[y * 512 + 256]);
    }
    expect(edgeDiff / 512).toBeLessThan((innerDiff / 512) * 2 + 1);
  });

  it('is deterministic', async () => {
    const a = await importTexture(src, TEXTURE_SOURCES.cardboard);
    const b = await importTexture(src, TEXTURE_SOURCES.cardboard);
    expect(a.equals(b)).toBe(true);
  });
});
