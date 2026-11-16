/**
 * Relief of the table (DESIGN.md § Paper & Texture, spec § 4.1): a height map of real paper is
 * shaded with the day light (Lambert), low-passed by σ 2 texels (single-texel sparkle is the
 * grain the owner rejected; the spec wants bumps of 4–12 CSS px), high-passed so only the bumps remain, normalised, and split by sign into
 * two full-amplitude RGB tiles: `relief-shade` runs from white (flat) to the shadow colour and
 * `relief-light` from black (flat) to the highlight colour. The page lays each on a pseudo of
 * `body` with `mix-blend-mode: multiply` / `screen` and a small `opacity` (RELIEF.shadeAlpha /
 * lightAlpha): the tile carries the shape at full contrast, where lossy WebP keeps it, and the
 * opacity sets the strength. Low-amplitude tiles were flattened by WebP below q90; alpha tiles
 * cost 230–540 kB because libwebp stores alpha near-losslessly.
 *
 * 1024 texels shown at --tex-size 512 px: two texels per CSS px, sharp on 2× displays, so the
 * paper's tooth reads at 2–4 px like drawing paper at arm's length (512 texels at 512 px were a
 * blurred 2×2 block per texel and read as stucco).
 *
 * These tiles are the one exception to the grey-centred-at-0x80 rule and to the light contract:
 * they are baked for the day light. A lighting from another side would need a mirrored set.
 *
 * Usage: tsx tools/generate-relief.ts public/textures
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { boxBlurWrap } from './lib/noise';
import { isMain } from './lib/is-main.mjs';
import { readSource } from './lib/source-file';

/** the day light of tokens.css: shadow thrown along (dx, dy); the light itself sits at (-dx, -dy, z) */
export const LIGHT_DAY = { dx: 0.55, dy: 0.85, z: 0.7 } as const;

export interface ReliefSpec {
  /** grey height map, path relative to tools/ (white = high) */
  height: string;
  /** high-pass radius in texels: anything slower is lighting or a stain, not bumps */
  highPass: number;
  /** gaussian low-pass σ in texels applied to the shading before the split */
  smooth: number;
  size: number;
  /** vertical exaggeration of the height map (grey levels → texels) */
  heightScale: number;
  /** opacity of the multiply (shade) and screen (light) layers on the table; the sheet uses half.
   *  Calibrated by compositeStats in the tests: SD ≈ 1.6 levels, peaks within ±4.5 on paper-table
   *  (the owner asked for a finer, quieter table than the spec's 2–3 levels) */
  shadeAlpha: number;
  lightAlpha: number;
  shadeRgb: readonly [number, number, number];
  lightRgb: readonly [number, number, number];
  license: string;
  url: string;
}

/** the tiles `writeAll` writes, as `<name>-<size>.webp`; a test matches them to the tokens */
export const RELIEF_TILES = ['relief-shade', 'relief-light'] as const;

export const RELIEF: ReliefSpec = {
  height: 'sources/paper001-ambientcg-1k-displacement.jpg',
  highPass: 24,
  smooth: 2,
  size: 1024,
  heightScale: 1.2,
  shadeAlpha: 0.02,
  lightAlpha: 0.22,
  shadeRgb: [60, 38, 20],
  lightRgb: [253, 252, 247],
  license: 'CC0 1.0',
  url: 'https://ambientcg.com/view?id=Paper001',
};

/* q12 is enough: the tiles are full-amplitude and read through a .03 / .35 opacity, so block
   artefacts vanish; at 1024² q25 cost 117 + 129 kB and q10 87 + 98 kB with the same 98 % of the
   decoded modulation. No PNG reference is written: 1 MB each, and the tests build the tiles */
export const RELIEF_WEBP = { quality: 12, effort: 6 } as const;

const clamp8 = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
const wrap = (v: number, size: number) => ((v % size) + size) % size;

/** separable gaussian blur with wrapping coordinates (σ in texels; σ ≤ 0 returns the input) */
export function blurWrap(src: Float32Array, size: number, sigma: number): Float32Array {
  if (sigma <= 0) return src;
  const radius = Math.ceil(sigma * 3);
  const kernel = Array.from({ length: 2 * radius + 1 }, (_, i) =>
    Math.exp(-((i - radius) ** 2) / (2 * sigma * sigma)),
  );
  const norm = kernel.reduce((a, b) => a + b, 0);
  const pass = (data: Float32Array, dx: number, dy: number) => {
    const out = new Float32Array(size * size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        let acc = 0;
        for (let k = -radius; k <= radius; k++) {
          acc += kernel[k + radius] * data[wrap(y + k * dy, size) * size + wrap(x + k * dx, size)];
        }
        out[y * size + x] = acc / norm;
      }
    }
    return out;
  };
  return pass(pass(src, 1, 0), 0, 1);
}

/** Lambert shading of a wrapping height field under a directional light, mean removed */
export function lambertShade(
  height: Float32Array,
  size: number,
  heightScale: number,
  light = LIGHT_DAY,
): Float32Array {
  const len = Math.hypot(light.dx, light.dy, light.z);
  const lx = -light.dx / len;
  const ly = -light.dy / len;
  const lz = light.z / len;
  const out = new Float32Array(size * size);
  let sum = 0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dhdx =
        ((height[y * size + wrap(x + 1, size)] - height[y * size + wrap(x - 1, size)]) / 2) *
        heightScale;
      const dhdy =
        ((height[wrap(y + 1, size) * size + x] - height[wrap(y - 1, size) * size + x]) / 2) *
        heightScale;
      const n = Math.hypot(dhdx, dhdy, 1);
      const shade = (-dhdx * lx - dhdy * ly + lz) / n;
      out[y * size + x] = shade;
      sum += shade;
    }
  }
  const mean = sum / out.length;
  for (let i = 0; i < out.length; i++) out[i] -= mean;
  return out;
}

/** RGB tile: `from` where the amount is 0, mixed toward `rgb` by the amount (no alpha channel) */
function blendTile(
  amount: Float32Array,
  size: number,
  from: number,
  rgb: readonly [number, number, number],
): Promise<Buffer> {
  const px = Buffer.alloc(size * size * 3);
  for (let i = 0; i < amount.length; i++) {
    for (let k = 0; k < 3; k++) px[i * 3 + k] = clamp8(from + (rgb[k] - from) * amount[i]);
  }
  return sharp(px, { raw: { width: size, height: size, channels: 3 } })
    .png({ compressionLevel: 9 })
    .toBuffer();
}

export async function generateRelief(
  src: Buffer,
  spec: ReliefSpec,
): Promise<{ shade: Buffer; light: Buffer }> {
  const size = spec.size;
  const { data } = await sharp(src)
    .toColourspace('b-w')
    .resize(size, size, { fit: 'fill', kernel: 'lanczos3' })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const height = Float32Array.from(data);
  const shaded = blurWrap(lambertShade(height, size, spec.heightScale), size, spec.smooth);
  const low = boxBlurWrap(shaded, size, spec.highPass);
  const high = new Float32Array(size * size);
  let sq = 0;
  for (let i = 0; i < high.length; i++) {
    high[i] = shaded[i] - low[i];
    sq += high[i] ** 2;
  }
  const sd = Math.sqrt(sq / high.length) || 1;
  const shadeA = new Float32Array(size * size);
  const lightA = new Float32Array(size * size);
  for (let i = 0; i < high.length; i++) {
    const v = high[i] / sd; // in standard deviations
    const knee = Math.tanh(Math.abs(v) / 2); // soft: 1 SD → .46, 3 SD → .9, spikes never clip hard
    if (v < 0) shadeA[i] = knee;
    else lightA[i] = knee;
  }
  return {
    shade: await blendTile(shadeA, size, 255, spec.shadeRgb),
    light: await blendTile(lightA, size, 0, spec.lightRgb),
  };
}

export function encodeRelief(png: Buffer): Promise<Buffer> {
  return sharp(png).webp(RELIEF_WEBP).toBuffer();
}

const luma = (r: number, g: number, b: number) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

/**
 * Luminance statistics of the page composite: base, then the shade tile multiplied at
 * `shadeAlpha`, then the light tile screened at `lightAlpha` (what the two body pseudos do).
 */
export async function compositeStats(
  shade: Buffer,
  light: Buffer,
  base: readonly [number, number, number],
  alphas: { shadeAlpha: number; lightAlpha: number } = RELIEF,
): Promise<{ sd: number; max: number; min: number }> {
  const s = await sharp(shade).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const l = await sharp(light).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const n = s.info.width * s.info.height;
  const baseY = luma(...base);
  let sum = 0;
  let sq = 0;
  let max = -Infinity;
  let min = Infinity;
  for (let i = 0; i < n; i++) {
    const c = [0, 1, 2].map((k) => {
      const b = base[k];
      const multiplied = (b * s.data[i * 3 + k]) / 255;
      const afterShade = b * (1 - alphas.shadeAlpha) + multiplied * alphas.shadeAlpha;
      const screened = 255 - ((255 - afterShade) * (255 - l.data[i * 3 + k])) / 255;
      return afterShade * (1 - alphas.lightAlpha) + screened * alphas.lightAlpha;
    });
    const d = luma(c[0], c[1], c[2]) - baseY;
    sum += d;
    sq += d * d;
    if (d > max) max = d;
    if (d < min) min = d;
  }
  const mean = sum / n;
  return { sd: Math.sqrt(sq / n - mean * mean), max, min };
}

async function writeAll(outDir: string): Promise<void> {
  mkdirSync(outDir, { recursive: true });
  const src = readSource(RELIEF.height, new URL(import.meta.url), RELIEF);
  const { shade, light } = await generateRelief(src, RELIEF);
  const png = { 'relief-shade': shade, 'relief-light': light };
  for (const name of RELIEF_TILES) {
    const base = join(outDir, `${name}-${RELIEF.size}`);
    writeFileSync(`${base}.webp`, await encodeRelief(png[name]));
    console.log(`wrote ${base}.webp from ${RELIEF.height} (${RELIEF.license})`);
  }
}

if (isMain(import.meta.url)) {
  const outDir = process.argv[2];
  if (!outDir) {
    console.error('usage: generate-relief <outDir>');
    process.exit(2);
  }
  writeAll(outDir).catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
