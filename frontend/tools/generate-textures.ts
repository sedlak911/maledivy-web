/**
 * Seeded, seamless grayscale textures for the paper language (DESIGN.md § Paper & Texture).
 * Tiles are centred on mid grey (0x80) and blended with `hard-light`, so the average colour of
 * a textured paper stays the token colour; `multiply` darkened everything by ~6 %. Spread ≈ 12:
 * `hard-light` then leaves ≈ 1.4 / 3 / 7 levels at table / text / deco strength (`soft-light`
 * showed nothing on light papers).
 * 1024 px tiles shown at 512 px keep their grain on 2× screens.
 *
 * grain  = formation (slow 2-D mottling) + tooth (fine gaussian) + a few fibres
 * fibre  = the same with three times the fibres (recycled paper: parchment, sand)
 * plastic = fine speckle only, no formation, no fibres (drone bezel, GoPro housing)
 * marker = worn-tip felt pen strokes for the display headings: only lifts above 0x80 (spec § 4.7)
 * cardboard is a photographic CC0 tile, see tools/import-texture.ts
 *
 * Usage: tsx tools/generate-textures.ts public/textures
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { gaussian, mulberry32, smoothstep01, valueNoise2d } from './lib/noise';

export type TextureKind = 'grain' | 'fibre' | 'plastic' | 'marker';
export const TEXTURE_KINDS: readonly TextureKind[] = ['grain', 'fibre', 'plastic', 'marker'];
export const TEXTURE_SIZE = 1024;
export const TEXTURE_CENTRE = 0x80;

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

/** paper formation: two octaves of wrapping 2-D value noise (≈ 48 px and 12 px cells) */
function formation(size: number, seed: number): Float32Array {
  const coarse = valueNoise2d(seed, Math.round(size / 48), Math.round(size / 48));
  const fine = valueNoise2d(seed + 1, Math.round(size / 12), Math.round(size / 12));
  const cc = Math.round(size / 48);
  const cf = Math.round(size / 12);
  const px = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      // review 3: ±12 read as sponge paint; the slow part stays ≤ 1.5 SD, the speckle carries the rest
      px[y * size + x] = 5 * coarse(u * cc, v * cc) + 4 * fine(u * cf, v * cf);
    }
  }
  return px;
}

/** tooth: fine gaussian speckle, softened once */
function tooth(size: number, sigma: number, rand: () => number): Float32Array {
  const px = new Float32Array(size * size);
  for (let i = 0; i < px.length; i++) px[i] = gaussian(rand) * sigma;
  return blurWrap(px, size, 0.5);
}

/** Short dark fibres drawn with wrapping so strokes crossing the edge continue on the other side. */
function addFibres(
  px: Float32Array,
  size: number,
  count: number,
  lengthPx: [number, number],
  darken: [number, number],
  rand: () => number,
): void {
  for (let i = 0; i < count; i++) {
    let x = rand() * size;
    let y = rand() * size;
    const angle = rand() * Math.PI * 2;
    const length = lengthPx[0] + rand() * (lengthPx[1] - lengthPx[0]);
    const d = darken[0] + rand() * (darken[1] - darken[0]);
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    for (let s = 0; s < length; s++) {
      px[wrap(Math.round(y), size) * size + wrap(Math.round(x), size)] -= d;
      x += dx;
      y += dy;
    }
  }
}

/**
 * Felt pen strokes (spec § 4.7), lengths in em of the heading: the 1024 tile shows at 8 em, so the
 * strokes scale with the type. `lift` is the ceiling above 0x80: hard-light on navy at +15 gives
 * 7.18 : 1 on parchment with grain −3; the spec's +16 lands at 6.97, under the 7 : 1 floor.
 */
export const MARKER = {
  em: 128,
  strokes: 1470,
  bundle: [3, 6],
  gap: [0.02, 0.03],
  length: [0.3, 0.9],
  width: [0.012, 0.03],
  angle: 82,
  angleSpread: 12,
  lift: 15,
  dryShare: 0.15,
  dryLift: [2, 5],
} as const;

/** One stroke as a gaussian ridge with soft ends; overlaps keep the higher value, wrap in both axes. */
function drawStroke(
  lift: Float32Array,
  size: number,
  stroke: { x: number; y: number; angle: number; length: number; width: number; amp: number },
): void {
  const { x, y, angle, length, width, amp } = stroke;
  const dx = Math.cos(angle);
  const dy = -Math.sin(angle);
  const sigma = width / 2.355;
  const reach = Math.ceil(3 * sigma + 1);
  const half = length / 2;
  const x0 = Math.floor(x - Math.abs(dx) * half - reach);
  const x1 = Math.ceil(x + Math.abs(dx) * half + reach);
  const y0 = Math.floor(y - Math.abs(dy) * half - reach);
  const y1 = Math.ceil(y + Math.abs(dy) * half + reach);
  for (let py = y0; py <= y1; py++) {
    for (let px = x0; px <= x1; px++) {
      const along = (px - x) * dx + (py - y) * dy;
      if (Math.abs(along) > half) continue;
      const across = -(px - x) * dy + (py - y) * dx;
      if (Math.abs(across) > reach) continue;
      const ends = smoothstep01((half - Math.abs(along)) / (0.15 * length));
      // flatter than a gaussian: a pen hair lays an even line with a short falloff
      const value = amp * ends * Math.exp(-(((across * across) / (2 * sigma * sigma)) ** 2));
      const i = wrap(py, size) * size + wrap(px, size);
      if (value > lift[i]) lift[i] = value;
    }
  }
}

function markerTile(size: number, seed: number): Float32Array {
  const rand = mulberry32(seed + TEXTURE_KINDS.indexOf('marker') * 1000);
  const between = ([lo, hi]: readonly [number, number]) => lo + rand() * (hi - lo);
  const M = MARKER;
  const lift = new Float32Array(size * size);

  // dry patches: wide soft streaks along the strokes, 2–5 levels, on 15 % of the tile
  const dryArea = 1.5 * 0.2 * M.em * M.em * (size / 1024) ** 2;
  const dryCount = Math.round((M.dryShare * size * size) / dryArea);
  for (let k = 0; k < dryCount; k++) {
    drawStroke(lift, size, {
      x: rand() * size,
      y: rand() * size,
      angle: ((M.angle + (rand() * 2 - 1) * M.angleSpread) * Math.PI) / 180,
      length: (1 + rand()) * M.em * (size / 1024),
      width: (0.15 + rand() * 0.1) * M.em * (size / 1024),
      amp: between(M.dryLift),
    });
  }

  // a worn tip draws a bundle of parallel hairs
  const scale = (size / 1024) * M.em;
  let drawn = 0;
  while (drawn < M.strokes) {
    const count = Math.round(between(M.bundle));
    const angle = ((M.angle + (rand() * 2 - 1) * M.angleSpread) * Math.PI) / 180;
    const nx = Math.sin(angle);
    const ny = Math.cos(angle);
    const cx = rand() * size;
    const cy = rand() * size;
    const gap = between(M.gap) * scale;
    const bundleLength = between(M.length) * scale;
    for (let k = 0; k < count; k++) {
      const offset = (k - (count - 1) / 2) * gap;
      const slip = (rand() - 0.5) * 0.25 * bundleLength;
      drawStroke(lift, size, {
        x: cx + nx * offset + Math.cos(angle) * slip,
        y: cy + ny * offset - Math.sin(angle) * slip,
        angle,
        length: bundleLength * (0.7 + rand() * 0.3),
        width: between(M.width) * scale,
        amp: M.lift * (0.9 + rand() * 0.1),
      });
    }
    drawn += count;
  }
  return lift;
}

export async function generateTexture(
  kind: TextureKind,
  size = TEXTURE_SIZE,
  seed = 2027,
): Promise<Buffer> {
  if (kind === 'marker') {
    const lift = markerTile(size, seed);
    const raw = Buffer.alloc(size * size);
    for (let i = 0; i < raw.length; i++) raw[i] = clamp8(TEXTURE_CENTRE + lift[i]);
    return sharp(raw, { raw: { width: size, height: size, channels: 1 } })
      .toColourspace('b-w')
      .png({ compressionLevel: 9 })
      .toBuffer();
  }
  const rand = mulberry32(seed + TEXTURE_KINDS.indexOf(kind) * 1000);
  const form = kind === 'plastic' ? null : formation(size, seed);
  const speck = tooth(size, 18, rand);
  const px = new Float32Array(size * size);
  for (let i = 0; i < px.length; i++) px[i] = TEXTURE_CENTRE + (form ? form[i] : 0) + speck[i];
  const perTile = (size / 512) ** 2;
  // fibres: sparse, near-straight strokes; longer and denser on recycled paper
  if (kind === 'grain') addFibres(px, size, Math.round(120 * perTile), [2, 5], [3, 5], rand);
  if (kind === 'fibre') addFibres(px, size, Math.round(360 * perTile), [4, 12], [5, 9], rand);

  const raw = Buffer.alloc(size * size);
  for (let i = 0; i < raw.length; i++) raw[i] = clamp8(px[i]);
  return sharp(raw, { raw: { width: size, height: size, channels: 1 } })
    .toColourspace('b-w')
    .png({ compressionLevel: 9 })
    .toBuffer();
}

export interface TextureOutput {
  format: 'avif' | 'webp';
  quality: number;
}

/**
 * One lossy file per tile, format chosen per content (measured 2026-11-08 on the 1024 tiles):
 * random grain survives WebP far better per kB (q80: 53 kB, 83 % of the PNG's σ) than AVIF
 * (q70: 96 kB, 86 %); the photographic cardboard compresses well as AVIF (q60: 85 kB, 97 %).
 * The tests check the encoded file the page loads, not the PNG.
 */
export const TEXTURE_OUTPUT: Record<TextureKind, TextureOutput> = {
  grain: { format: 'webp', quality: 50 },
  fibre: { format: 'webp', quality: 50 },
  plastic: { format: 'webp', quality: 50 },
  marker: { format: 'webp', quality: 60 },
};

export async function encodeTexture(png: Buffer, out: TextureOutput): Promise<Buffer> {
  const img = sharp(png).toColourspace('b-w');
  return out.format === 'avif'
    ? img.avif({ quality: out.quality, effort: 6, chromaSubsampling: '4:4:4' }).toBuffer()
    : img.webp({ quality: out.quality, effort: 6 }).toBuffer();
}

async function writeAll(outDir: string): Promise<void> {
  mkdirSync(outDir, { recursive: true });
  for (const kind of TEXTURE_KINDS) {
    const png = await generateTexture(kind);
    const base = join(outDir, `${kind}-${TEXTURE_SIZE}`);
    const out = TEXTURE_OUTPUT[kind];
    writeFileSync(`${base}.png`, png);
    writeFileSync(`${base}.${out.format}`, await encodeTexture(png, out));
    console.log(`wrote ${base}.{png,${out.format}}`);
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
