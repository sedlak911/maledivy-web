import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { encodeTexture, TEXTURE_CENTRE, TEXTURE_SOURCES_DIR } from './generate-textures';
import { pixelDrift, SAME_TILE } from './lib/pixel-match';
import { readSource } from './lib/source-file';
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

/** mean of 128×128 blocks: lighting/stains left in the photo show up as block variation */
function blockSd(data: Buffer, size: number, block = 128): number {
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

describe.each(['cardboard'] as const)('importTexture %s (CC0 photo → tile)', (name) => {
  const spec = TEXTURE_SOURCES[name];
  const src = readSource(spec.file, new URL(import.meta.url), spec);

  it('single-channel PNG centred on mid grey at the target contrast', async () => {
    const { meta, info, mean, sd } = await stats(await importTexture(src, spec));
    expect(meta.width).toBe(spec.size);
    expect(meta.height).toBe(spec.size);
    expect(info.channels).toBe(1);
    expect(mean).toBeGreaterThanOrEqual(TEXTURE_CENTRE - 2);
    expect(mean).toBeLessThanOrEqual(TEXTURE_CENTRE + 2);
    expect(sd).toBeGreaterThanOrEqual(spec.sd * 0.8);
    expect(sd).toBeLessThanOrEqual(spec.sd * 1.2);
  });

  it('high-pass removed the photo lighting: no 100–200 px blotches that repeat per tile', async () => {
    const { data } = await stats(await importTexture(src, spec));
    expect(blockSd(data, spec.size)).toBeLessThan(1.2);
  });

  it('keeps the source tile seamless after resampling', async () => {
    const { data } = await stats(await importTexture(src, spec));
    const size = spec.size;
    let edgeDiff = 0;
    let innerDiff = 0;
    for (let y = 0; y < size; y++) {
      edgeDiff += Math.abs(data[y * size] - data[y * size + size - 1]);
      innerDiff += Math.abs(data[y * size + size / 2 - 1] - data[y * size + size / 2]);
    }
    expect(edgeDiff / size).toBeLessThan((innerDiff / size) * 2 + 1);
  });

  it('the encoded file keeps the texture under 110 kB', async () => {
    const png = await importTexture(src, spec);
    const encoded = await encodeTexture(png, spec.output);
    const a = await stats(png);
    const b = await stats(encoded);
    expect(b.sd).toBeGreaterThanOrEqual(a.sd * 0.9);
    expect(encoded.length).toBeLessThan(110_000);
  });

  it('cardboard keeps ≥ 95 % of its grain under 65 kB', async () => {
    const png = await importTexture(src, spec);
    const encoded = await encodeTexture(png, spec.output);
    const a = await stats(png);
    const b = await stats(encoded);
    expect(b.sd).toBeGreaterThanOrEqual(a.sd * 0.95);
    expect(encoded.length).toBeLessThan(65_000);
  });

  it('is deterministic', async () => {
    const a = await importTexture(src, spec);
    const b = await importTexture(src, spec);
    expect(a.equals(b)).toBe(true);
  });

  it('the PNG in src/assets/textures is what the importer makes, pixel for pixel, within rounding', async () => {
    const made = await importTexture(src, spec);
    const kept = readFileSync(join(TEXTURE_SOURCES_DIR, `cardboard-${spec.size}.png`));
    const drift = await pixelDrift(made, kept);
    const why =
      'cardboard: the tile changed; after a sharp upgrade that is the JPEG decoder in sharp (SOURCES.md)';
    expect(drift.mean, why).toBeLessThanOrEqual(SAME_TILE.mean);
    expect(drift.far, why).toBeLessThanOrEqual(SAME_TILE.far);
  });
});
