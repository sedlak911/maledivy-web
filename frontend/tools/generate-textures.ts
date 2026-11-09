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
 * marker = worn-tip felt pen hairs for the display headings, opaque: baked over the heading colour
 * wood   = rotary-cut birch veneer of the kids' table (ADR 0012), grain along x
 * cardboard is a photographic CC0 tile, see tools/import-texture.ts
 *
 * Usage: tsx tools/generate-textures.ts public/textures
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { gaussian, mulberry32, smoothstep01, valueNoise2d } from './lib/noise';
import { parseDesignMd, resolveRef } from './tokens-from-design';

export type TextureKind = 'grain' | 'fibre' | 'plastic' | 'marker' | 'wood';
export const TEXTURE_KINDS: readonly TextureKind[] = [
  'grain',
  'fibre',
  'plastic',
  'marker',
  'wood',
];
export const TEXTURE_SIZE = 1024;
export const TEXTURE_CENTRE = 0x80;
const DESIGN_MD = fileURLToPath(new URL('../../DESIGN.md', import.meta.url));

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
 * strokes scale with the type. Long thin hairs with tapered ends: shorter and wider ones read as
 * wash. `lift` is the ceiling above 0x80: lossy encoding overshoots it by up to 6 levels, and +10
 * keeps the worst pixel of the file the page loads at ≥ 7 : 1 on parchment with grain −3.
 */
export const MARKER = {
  em: 128,
  strokes: 1100,
  bundle: [3, 6],
  gap: [0.016, 0.034],
  length: [0.6, 1.6],
  width: [0.008, 0.02],
  angle: 82,
  angleSpread: 12,
  lift: 10,
  dryShare: 0.15,
  dryLift: [2, 5],
} as const;

/**
 * One pen hair: a flat-topped line with a 1 texel soft edge that thins and fades toward both ends
 * (a gaussian ridge read as airbrush). Overlaps keep the higher value; wraps in both axes.
 */
function drawStroke(
  lift: Float32Array,
  size: number,
  stroke: { x: number; y: number; angle: number; length: number; width: number; amp: number },
): void {
  const { x, y, angle, length, width, amp } = stroke;
  const dx = Math.cos(angle);
  const dy = -Math.sin(angle);
  const half = length / 2;
  const reach = Math.ceil(width / 2 + 2);
  const x0 = Math.floor(x - Math.abs(dx) * half - reach);
  const x1 = Math.ceil(x + Math.abs(dx) * half + reach);
  const y0 = Math.floor(y - Math.abs(dy) * half - reach);
  const y1 = Math.ceil(y + Math.abs(dy) * half + reach);
  for (let py = y0; py <= y1; py++) {
    for (let px = x0; px <= x1; px++) {
      const along = (px - x) * dx + (py - y) * dy;
      if (Math.abs(along) > half) continue;
      const ends = smoothstep01((half - Math.abs(along)) / (0.2 * length));
      const across = Math.abs(-(px - x) * dy + (py - y) * dx);
      const edge = (width / 2) * (0.4 + 0.6 * ends) - across;
      const value = amp * ends * Math.max(0, Math.min(1, edge + 0.5));
      if (value <= 0) continue;
      const i = wrap(py, size) * size + wrap(px, size);
      if (value > lift[i]) lift[i] = value;
    }
  }
}

/** Levels above the tile's centre: 0 is plain ink, MARKER.lift the palest pen stroke. */
export function markerLift(size = TEXTURE_SIZE, seed = 2027): Float32Array {
  const rand = mulberry32(seed + TEXTURE_KINDS.indexOf('marker') * 1000);
  const between = ([lo, hi]: readonly [number, number]) => lo + rand() * (hi - lo);
  const M = MARKER;
  const lift = new Float32Array(size * size);
  const scale = (size / 1024) * M.em;

  // dry patches: wide soft streaks along the strokes, 2–5 levels, on 15 % of the tile
  const dryArea = 1.5 * 0.2 * scale * scale;
  const dryCount = Math.round((M.dryShare * size * size) / dryArea);
  for (let k = 0; k < dryCount; k++) {
    drawStroke(lift, size, {
      x: rand() * size,
      y: rand() * size,
      angle: ((M.angle + (rand() * 2 - 1) * M.angleSpread) * Math.PI) / 180,
      length: (1 + rand()) * scale,
      width: (0.15 + rand() * 0.1) * scale,
      amp: between(M.dryLift),
    });
  }

  // a worn tip draws a bundle of hairs, unevenly spaced
  let drawn = 0;
  while (drawn < M.strokes) {
    const count = Math.round(between(M.bundle));
    const angle = ((M.angle + (rand() * 2 - 1) * M.angleSpread) * Math.PI) / 180;
    const nx = Math.sin(angle);
    const ny = Math.cos(angle);
    const cx = rand() * size;
    const cy = rand() * size;
    const bundleLength = between(M.length) * scale;
    let offset = 0;
    for (let k = 0; k < count; k++) {
      const slip = (rand() - 0.5) * 0.25 * bundleLength;
      drawStroke(lift, size, {
        x: cx + nx * offset + Math.cos(angle) * slip,
        y: cy + ny * offset - Math.sin(angle) * slip,
        angle,
        length: bundleLength * (0.7 + rand() * 0.3),
        width: between(M.width) * scale,
        amp: M.lift * (0.9 + rand() * 0.1),
      });
      offset += between(M.gap) * scale;
    }
    drawn += count;
  }
  return lift;
}

/**
 * Birch veneer in levels around the centre: cell sizes in px (along the board × across it) and
 * amplitudes. The figure is stretched 24× along the board, the bands 6×; the wave shifts rows.
 */
export const WOOD = {
  figure: { along: 72, across: 3, amp: 9 },
  bands: { along: 192, across: 32, amp: 13 },
  wave: { cell: 128, px: 6 },
} as const;

/**
 * Rotary-cut birch plywood (ADR 0012): a fine figure, broad soft bands and a gentle wave, no knots.
 * Every layer wraps on the tile, as the paper formation does. Values 0–1, centred on 0.5.
 */
export function woodGrain(size = TEXTURE_SIZE, seed = 2027): Float32Array {
  const base = seed + TEXTURE_KINDS.indexOf('wood') * 1000;
  const cells = (px: number) => Math.max(1, Math.round(size / px));
  const W = WOOD;
  const fx = cells(W.figure.along);
  const fy = cells(W.figure.across);
  const bx = cells(W.bands.along);
  const by = cells(W.bands.across);
  const wc = cells(W.wave.cell);
  const figure = valueNoise2d(base + 1, fx, fy);
  const bands = valueNoise2d(base + 2, bx, by);
  const wave = valueNoise2d(base + 3, wc, wc);
  const out = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = (y + W.wave.px * wave((x / size) * wc, (y / size) * wc)) / size;
      const level = W.figure.amp * figure(u * fx, v * fy) + W.bands.amp * bands(u * bx, v * by);
      out[y * size + x] = 0.5 + level / 255;
    }
  }
  return out;
}

/** The heading colour as it is written in DESIGN.md: the tile is baked from it. */
function headingRgb(): [number, number, number] {
  const tokens = parseDesignMd(readFileSync(DESIGN_MD, 'utf8'));
  const hex = resolveRef(tokens, tokens.colors.heading);
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
}

/**
 * Opaque, already blended: hard-light of the stroke tile over the heading colour. WebKit ignored
 * background-blend-mode under background-clip: text until 2026 (bug 267129), which painted the
 * grey tile as is, at 3 : 1. An opaque tile needs no blending anywhere, at the price of one
 * regeneration when the heading colour changes.
 */
function bakeMarker(lift: Float32Array, size: number): Promise<Buffer> {
  const ink = headingRgb();
  const raw = Buffer.alloc(size * size * 3);
  for (let i = 0; i < lift.length; i++) {
    const n = (TEXTURE_CENTRE + lift[i]) / 255;
    for (let ch = 0; ch < 3; ch++) {
      const c = ink[ch] / 255;
      raw[i * 3 + ch] = clamp8((n < 0.5 ? 2 * c * n : 1 - 2 * (1 - c) * (1 - n)) * 255);
    }
  }
  return sharp(raw, { raw: { width: size, height: size, channels: 3 } })
    .png({ compressionLevel: 9 })
    .toBuffer();
}

export async function generateTexture(
  kind: TextureKind,
  size = TEXTURE_SIZE,
  seed = 2027,
): Promise<Buffer> {
  if (kind === 'marker') return bakeMarker(markerLift(size, seed), size);
  if (kind === 'wood')
    return greyPng(
      woodGrain(size, seed).map((v) => v * 255),
      size,
    );
  const rand = mulberry32(seed + TEXTURE_KINDS.indexOf(kind) * 1000);
  const form = kind === 'plastic' ? null : formation(size, seed);
  const speck = tooth(size, 18, rand);
  const px = new Float32Array(size * size);
  for (let i = 0; i < px.length; i++) px[i] = TEXTURE_CENTRE + (form ? form[i] : 0) + speck[i];
  const perTile = (size / 512) ** 2;
  // fibres: sparse, near-straight strokes; longer and denser on recycled paper
  if (kind === 'grain') addFibres(px, size, Math.round(120 * perTile), [2, 5], [3, 5], rand);
  if (kind === 'fibre') addFibres(px, size, Math.round(360 * perTile), [4, 12], [5, 9], rand);

  return greyPng(px, size);
}

function greyPng(px: Float32Array, size: number): Promise<Buffer> {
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
  /** keep the colour channels; everything else is a grey tile */
  colour?: boolean;
  /** WebP near-lossless: a lossy codec codes the blocks at both edges of the tile apart and leaves a
   * seam one level high, which shows on wood, whose neighbours along the grain differ by 0.1 */
  nearLossless?: boolean;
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
  marker: { format: 'webp', quality: 70, colour: true },
  wood: { format: 'webp', quality: 60, nearLossless: true },
};

/** tiles whose PNG is not written: the marker is RGB (390 kB) and its tests build it themselves,
 * the wood tile is only ever loaded as WebP (code review C4) */
const NO_PNG: ReadonlySet<TextureKind> = new Set(['marker', 'wood']);

export async function encodeTexture(png: Buffer, out: TextureOutput): Promise<Buffer> {
  const img = out.colour ? sharp(png) : sharp(png).toColourspace('b-w');
  return out.format === 'avif'
    ? img.avif({ quality: out.quality, effort: 6, chromaSubsampling: '4:4:4' }).toBuffer()
    : img.webp({ quality: out.quality, effort: 6, nearLossless: out.nearLossless }).toBuffer();
}

async function writeAll(outDir: string): Promise<void> {
  mkdirSync(outDir, { recursive: true });
  for (const kind of TEXTURE_KINDS) {
    const png = await generateTexture(kind);
    const base = join(outDir, `${kind}-${TEXTURE_SIZE}`);
    const out = TEXTURE_OUTPUT[kind];
    if (!NO_PNG.has(kind)) writeFileSync(`${base}.png`, png);
    writeFileSync(`${base}.${out.format}`, await encodeTexture(png, out));
    console.log(`wrote ${base}.${NO_PNG.has(kind) ? out.format : `{png,${out.format}}`}`);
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
