/**
 * Seeded, seamless grayscale textures for the paper language (DESIGN.md § Paper & Texture,
 * § Materials). One neutral tile is multiplied over colour tokens, so all tiles are light.
 *
 * Usage: tsx tools/generate-textures.ts public/textures
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { gaussian, mulberry32 } from './lib/noise';

export type TextureKind = 'grain' | 'fibre' | 'cardboard';
export const TEXTURE_KINDS: readonly TextureKind[] = ['grain', 'fibre', 'cardboard'];

const clamp8 = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
const wrap = (v: number, size: number) => ((v % size) + size) % size;

/** 3×3 blur with wrapping coordinates so the tile stays seamless. */
function blurWrap(src: Float32Array, size: number, centreWeight: number): Float32Array {
  const out = new Float32Array(size * size);
  const edge = (1 - centreWeight) / 8;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let acc = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const w = dx === 0 && dy === 0 ? centreWeight : edge;
          acc += w * src[wrap(y + dy, size) * size + wrap(x + dx, size)];
        }
      }
      out[y * size + x] = acc;
    }
  }
  return out;
}

function fillGaussian(size: number, base: number, sigma: number, rand: () => number): Float32Array {
  const px = new Float32Array(size * size);
  for (let i = 0; i < px.length; i++) px[i] = base + gaussian(rand) * sigma;
  return px;
}

/** Short dark fibres drawn with wrapping so strokes crossing the edge continue on the other side. */
function addFibres(px: Float32Array, size: number, count: number, rand: () => number): void {
  for (let i = 0; i < count; i++) {
    let x = rand() * size;
    let y = rand() * size;
    const angle = rand() * Math.PI * 2;
    const length = 6 + rand() * 14;
    const darken = 6 + rand() * 6;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    for (let s = 0; s < length; s++) {
      px[wrap(Math.round(y), size) * size + wrap(Math.round(x), size)] -= darken;
      x += dx;
      y += dy;
    }
  }
}

function addCorrugation(px: Float32Array, size: number, period: number, amp: number): void {
  // integer number of waves per tile keeps the vertical repeat seamless
  const waves = Math.max(1, Math.round(size / period));
  for (let y = 0; y < size; y++) {
    const v = Math.sin((2 * Math.PI * waves * y) / size) * amp;
    for (let x = 0; x < size; x++) px[y * size + x] += v;
  }
}

export async function generateTexture(kind: TextureKind, size = 512, seed = 2027): Promise<Buffer> {
  const rand = mulberry32(seed + TEXTURE_KINDS.indexOf(kind) * 1000);
  let px: Float32Array;
  switch (kind) {
    case 'grain':
      px = blurWrap(fillGaussian(size, 0xf0, 6, rand), size, 0.5);
      break;
    case 'fibre':
      px = fillGaussian(size, 0xee, 5, rand);
      addFibres(px, size, 400, rand);
      px = blurWrap(px, size, 0.6);
      break;
    case 'cardboard':
      px = fillGaussian(size, 0xd8, 4, rand);
      addCorrugation(px, size, 7, 10);
      px = blurWrap(px, size, 0.6);
      break;
  }
  const raw = Buffer.alloc(size * size);
  for (let i = 0; i < raw.length; i++) raw[i] = clamp8(px[i]);
  return sharp(raw, { raw: { width: size, height: size, channels: 1 } })
    .toColourspace('b-w')
    .png({ compressionLevel: 9 })
    .toBuffer();
}

/**
 * Lossy encodings tuned to keep the grain: at the default quality 50 AVIF halved the standard
 * deviation and smoothed the fine detail into blotches (review 2026-11-08). The test checks the
 * encoded file, not the PNG.
 */
export async function encodeTexture(png: Buffer, format: 'avif' | 'webp'): Promise<Buffer> {
  const img = sharp(png).toColourspace('b-w');
  return format === 'avif'
    ? img.avif({ quality: 85, effort: 6, chromaSubsampling: '4:4:4' }).toBuffer()
    : img.webp({ quality: 92, effort: 6 }).toBuffer();
}

async function writeAll(outDir: string): Promise<void> {
  mkdirSync(outDir, { recursive: true });
  for (const kind of TEXTURE_KINDS) {
    const png = await generateTexture(kind);
    const base = join(outDir, `${kind}-512`);
    writeFileSync(`${base}.png`, png);
    writeFileSync(`${base}.avif`, await encodeTexture(png, 'avif'));
    writeFileSync(`${base}.webp`, await encodeTexture(png, 'webp'));
    console.log(`wrote ${base}.{png,avif,webp}`);
  }
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const outDir = process.argv[2];
  if (!outDir) {
    console.error('usage: generate-textures <outDir>');
    process.exit(2);
  }
  writeAll(outDir).catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
