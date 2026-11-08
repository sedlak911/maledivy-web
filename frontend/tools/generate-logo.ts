/**
 * Build-time logo (DESIGN.md § Logo, spec § 4.7): a child sprays the word through a stencil onto
 * white paper, cuts it out with scissors and glues it to cardboard. From the owner's auto-traced
 * SVG this cleans a master (islands, opening), derives the spray from its signed distance field
 * (sharp stencil edge, fine mist and speckle outside, no drips), cuts a label around the word and
 * composes ink over grained paper-rim. Deterministic per seed; output is committed.
 *
 * All LOGO_SPEC lengths are multiples of H, the height of the MALEDIVY row.
 *
 * Usage: tsx tools/generate-logo.ts public/brand
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { douglasPeucker, largestOutline, marchingSquares, type Pt, toPathD } from './lib/contour';
import { mulberry32, smoothstep01, valueNoise2d } from './lib/noise';
import {
  close,
  dilate,
  fillHoles,
  type Mask,
  open,
  removeIslands,
  signedDistance,
} from './lib/raster';
import { roughenPath } from './generate-edges';
import { generateTexture } from './generate-textures';
import { parseDesignMd } from './tokens-from-design';

export const LOGO_SEED = 2027;
export const RASTER_WIDTH = 3600;

export const LOGO_SPEC = {
  islandShare: 0.0005,
  openRadius: 0.004,
  edge: 0.006,
  fillMin: 0.93,
  blotch: 0.4,
  holeShare: 0.015,
  mistAlpha: 0.1,
  mistFalloff: 0.4,
  /** spec's 0.35 costs 40 % over the file budget and reads as pepper on the hero; 0.25 fits both */
  speckleAlpha: 0.25,
  lambda: 0.025,
  /** the mist and the speckle end here, 4λ from the glyph; the rest of the margin stays clean */
  reach: 0.1,
  dotRadius: [0.003, 0.009],
  /** dot radius = lo + (hi − lo)·u^dotSkew: a spray is mostly fine droplets and a few big ones */
  dotSkew: 3,
  holeRadius: [0.002, 0.0045],
  holeDepth: 0.3,
  dotAlpha: [0.55, 1],
  margin: { hero: 0.14, nav: 0.2 },
  closeRadius: 0.22,
  simplify: 0.03,
  labelGrain: 0.35,
} as const;

export type LogoVariant = 'nav' | 'hero';

/** CSS px the label is designed for: scales the scissor strokes and the paper grain */
const DESIGN_WIDTH: Record<LogoVariant, number> = { nav: 240, hero: 600 };

const SOURCE_SVG = fileURLToPath(new URL('../src/assets/brand/logo-source.svg', import.meta.url));
const DESIGN_MD = fileURLToPath(new URL('../../DESIGN.md', import.meta.url));

const hexRgb = (hex: string): [number, number, number] => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];

export interface Row {
  y0: number;
  y1: number;
  x0: number;
  x1: number;
}

/** Horizontal bands that contain ink, y1 and x1 exclusive. */
function findRows(m: Mask): Row[] {
  const rows: Row[] = [];
  let current: Row | null = null;
  for (let y = 0; y < m.height; y++) {
    let first = -1;
    let last = -1;
    for (let x = 0; x < m.width; x++) {
      if (m.data[y * m.width + x]) {
        if (first < 0) first = x;
        last = x;
      }
    }
    if (first >= 0) {
      current ??= { y0: y, y1: y + 1, x0: first, x1: last + 1 };
      current.y1 = y + 1;
      current.x0 = Math.min(current.x0, first);
      current.x1 = Math.max(current.x1, last + 1);
    } else if (current) {
      rows.push(current);
      current = null;
    }
  }
  if (current) rows.push(current);
  return rows;
}

/** Rasterise the source at `width` px and clean it: islands < 0.05 %, opening 0.004 H. */
export async function loadMaster(
  svg: Buffer,
  width = RASTER_WIDTH,
): Promise<{ raw: Mask; clean: Mask; rows: Row[]; capHeight: number }> {
  const text = svg.toString('utf8');
  const box = text.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  if (!box) throw new Error('logo source needs a viewBox="0 0 w h"');
  const height = Math.round((width * Number(box[2])) / Number(box[1]));
  // the source declares 40 × 8 mm: state the raster size so librsvg draws at it instead of scaling up
  const sized = text.replace(
    /\swidth="[^"]+"\s+height="[^"]+"/,
    ` width="${width}" height="${height}"`,
  );
  const { data, info } = await sharp(Buffer.from(sized))
    .flatten({ background: '#fff' })
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const raw: Mask = {
    data: new Uint8Array(info.width * info.height),
    width: info.width,
    height: info.height,
  };
  for (let i = 0; i < raw.data.length; i++) raw.data[i] = data[i] < 128 ? 1 : 0;
  const rawRows = findRows(raw);
  const H = rawRows.at(-1)!.y1 - rawRows.at(-1)!.y0;
  const clean = open(removeIslands(raw, LOGO_SPEC.islandShare), LOGO_SPEC.openRadius * H);
  const rows = findRows(clean);
  const capHeight = rows.at(-1)!.y1 - rows.at(-1)!.y0;
  return { raw, clean, rows, capHeight };
}

/** Screen two alphas: a coat over a coat. */
const over = (a: number, b: number) => 1 - (1 - a) * (1 - b);

/** Paint an antialiased dot, `apply` receives the pixel index and the dot's coverage. */
function stamp(
  m: { width: number; height: number },
  cx: number,
  cy: number,
  r: number,
  apply: (i: number, coverage: number) => void,
): void {
  const x0 = Math.max(0, Math.floor(cx - r - 1));
  const x1 = Math.min(m.width - 1, Math.ceil(cx + r + 1));
  const y0 = Math.max(0, Math.floor(cy - r - 1));
  const y1 = Math.min(m.height - 1, Math.ceil(cy + r + 1));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const coverage = Math.max(0, Math.min(1, r + 0.5 - Math.hypot(x - cx, y - cy)));
      if (coverage > 0) apply(y * m.width + x, coverage);
    }
  }
}

/**
 * Ink alpha per pixel. Inside: a sharp stencil edge and an uneven coat with pinholes. Outside:
 * mist and speckle falling off with the distance from the stencil, ending at `reach`. No drips:
 * the board lies flat on the table and is sprayed from above.
 */
export function sprayField(
  glyphs: Mask,
  sdf: Float32Array,
  H: number,
  rand: () => number,
): Float32Array {
  const { width, height } = glyphs;
  const S = LOGO_SPEC;
  const edge = S.edge * H;
  const lambda = S.lambda * H;
  const reach = S.reach * H;
  const mistScale = S.mistFalloff * lambda;
  const between = (lo: number, hi: number) => lo + rand() * (hi - lo);

  const cells = (px: number) => Math.max(1, Math.round(px / (S.blotch * H)));
  const blotch = valueNoise2d(Math.floor(rand() * 2 ** 31), cells(width), cells(height));
  const cellX = width / cells(width);
  const cellY = height / cells(height);

  const out = new Float32Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const d = sdf[i];
      if (d >= reach) continue;
      let a = 0;
      if (d < edge) {
        const coat = S.fillMin + ((1 - S.fillMin) * (blotch(x / cellX, y / cellY) + 1)) / 2;
        a = smoothstep01((edge - d) / (2 * edge)) * coat;
      }
      if (d > 0) a = over(a, S.mistAlpha * Math.exp(-d / mistScale));
      out[i] = a;
    }
  }

  const trials = (n: number, fn: () => void) => {
    for (let k = 0; k < n; k++) fn();
  };

  // pinholes: 1.5 % of the coat is thin; trials land anywhere, so the count is per canvas pixel
  const [hMin, hMax] = S.holeRadius.map((v) => v * H);
  const meanHole = Math.PI * ((hMin + hMax) / 2) ** 2;
  trials(Math.round((S.holeShare * width * height) / meanHole), () => {
    const cx = rand() * width;
    const cy = rand() * height;
    const r = between(hMin, hMax);
    const j = Math.floor(cy) * width + Math.floor(cx);
    if (sdf[j] > -r) return;
    stamp(glyphs, cx, cy, r, (i, coverage) => {
      out[i] *= 1 - S.holeDepth * coverage;
    });
  });

  // speckle: speckleAlpha·exp(−d/λ) of the area just outside the stencil is hit by a dot; trials cover
  // the whole canvas at the density of d = 0 and thin out by distance
  const [rMin, rMax] = S.dotRadius.map((v) => v * H);
  const dotRadius = (u: number) => rMin + (rMax - rMin) * u ** S.dotSkew;
  let meanDot = 0;
  for (let k = 0; k < 256; k++) meanDot += Math.PI * dotRadius((k + 0.5) / 256) ** 2;
  meanDot /= 256;
  trials(Math.round((width * height * S.speckleAlpha) / meanDot), () => {
    const cx = rand() * width;
    const cy = rand() * height;
    const r = dotRadius(rand());
    const alpha = between(S.dotAlpha[0], S.dotAlpha[1]);
    const keep = rand();
    const d = sdf[Math.floor(cy) * width + Math.floor(cx)];
    if (d <= 0 || d + r + 1 >= reach || keep > Math.exp(-d / lambda)) return;
    stamp(glyphs, cx, cy, r, (i, coverage) => {
      out[i] = over(out[i], alpha * coverage);
    });
  });
  return out;
}

/**
 * The label: grow the word by the margin, close the gaps between letters, cut straight scissor
 * strokes around it. Async because sharp rasterises the outline back (antialiased coverage).
 */
export async function labelOutline(
  glyphs: Mask,
  H: number,
  variant: LogoVariant,
  seed: number,
): Promise<{ polygon: Pt[]; mask: Mask; coverage: Uint8Array; d: string }> {
  const S = LOGO_SPEC;
  const closed = fillHoles(close(dilate(glyphs, S.margin[variant] * H), S.closeRadius * H));
  const polygon = douglasPeucker(largestOutline(closed), S.simplify * H);
  const xs = polygon.map(([x]) => x);
  const labelWidth = Math.max(...xs) - Math.min(...xs);
  const d = roughenPath(toPathD(polygon), 'cut', seed, DESIGN_WIDTH[variant], labelWidth);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${glyphs.width}" height="${glyphs.height}"><path fill="#fff" d="${d}"/></svg>`;
  const { data } = await sharp(Buffer.from(svg))
    .flatten({ background: '#000' })
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const coverage = Uint8Array.from(data);
  const mask: Mask = {
    data: coverage.map((v) => (v >= 128 ? 1 : 0)),
    width: glyphs.width,
    height: glyphs.height,
  };
  return { polygon, mask, coverage, d };
}

/** The word on a canvas large enough for the margin and the closing to see only background. */
function paddedGlyphs(master: Awaited<ReturnType<typeof loadMaster>>, variant: LogoVariant): Mask {
  const H = master.capHeight;
  const rows = variant === 'nav' ? master.rows.slice(-1) : master.rows;
  const pad = Math.ceil((LOGO_SPEC.margin[variant] + LOGO_SPEC.closeRadius) * H) + 4;
  const x0 = Math.min(...rows.map((r) => r.x0));
  const x1 = Math.max(...rows.map((r) => r.x1));
  const y0 = rows[0].y0;
  const y1 = rows.at(-1)!.y1;
  const width = x1 - x0 + 2 * pad;
  const height = y1 - y0 + 2 * pad;
  const data = new Uint8Array(width * height);
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      data[(y - y0 + pad) * width + x - x0 + pad] = master.clean.data[y * master.clean.width + x];
    }
  }
  return { data, width, height };
}

/** Grey tile → per-channel paper values with the mean restored (hard-light on near-white darkens). */
async function grainedPaper(paper: [number, number, number]) {
  const { data } = await sharp(await generateTexture('grain'))
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const size = Math.round(Math.sqrt(data.length));
  const channelLut = paper.map((value) => {
    const c = value / 255;
    const lut = new Float32Array(256);
    for (let t = 0; t < 256; t++) {
      const n = t / 255;
      const hard = n < 0.5 ? 2 * c * n : 1 - 2 * (1 - c) * (1 - n);
      lut[t] = value + (hard - c) * 255 * LOGO_SPEC.labelGrain;
    }
    let mean = 0;
    for (let i = 0; i < data.length; i++) mean += lut[data[i]];
    mean /= data.length;
    for (let t = 0; t < 256; t++) lut[t] += value - mean;
    return lut;
  });
  /** bilinear over the wrapping tile, u and v in texels */
  const sample = (u: number, v: number) => {
    const iu = Math.floor(u);
    const iv = Math.floor(v);
    const fu = u - iu;
    const fv = v - iv;
    const at = (x: number, y: number) => data[(y & (size - 1)) * size + (x & (size - 1))];
    const a = at(iu, iv) + (at(iu + 1, iv) - at(iu, iv)) * fu;
    const b = at(iu, iv + 1) + (at(iu + 1, iv + 1) - at(iu, iv + 1)) * fu;
    return Math.round(a + (b - a) * fv);
  };
  return { channelLut, sample };
}

export interface RenderedLogo {
  rgba: Buffer;
  width: number;
  height: number;
  polygon: Pt[];
  capHeight: number;
  /** share of the label covered by glyphs */
  inkArea: number;
  /** cropped with the image: ink alpha, signed distance, the glyphs */
  spray: Float32Array;
  sdf: Float32Array;
  glyphs: Mask;
}

export async function renderLogo(variant: LogoVariant, seed = LOGO_SEED): Promise<RenderedLogo> {
  const tokens = parseDesignMd(readFileSync(DESIGN_MD, 'utf8'));
  const ink = hexRgb(tokens.colors.ink);
  const rim = hexRgb(tokens.colors['paper-rim']);
  const master = await loadMaster(readFileSync(SOURCE_SVG));
  const H = master.capHeight;

  const full = paddedGlyphs(master, variant);
  const sdfFull = signedDistance(full);
  const sprayFull = sprayField(full, sdfFull, H, mulberry32(seed));
  const label = await labelOutline(full, H, variant, seed);

  // crop to the label
  let [x0, y0, x1, y1] = [full.width, full.height, 0, 0];
  for (let y = 0; y < full.height; y++) {
    for (let x = 0; x < full.width; x++) {
      if (label.coverage[y * full.width + x]) {
        x0 = Math.min(x0, x);
        y0 = Math.min(y0, y);
        x1 = Math.max(x1, x + 1);
        y1 = Math.max(y1, y + 1);
      }
    }
  }
  const width = x1 - x0;
  const height = y1 - y0;

  const { channelLut, sample } = await grainedPaper(rim);
  const texel = width / (DESIGN_WIDTH[variant] * 2); // two tile texels per CSS px, like the sheets
  const rgba = Buffer.alloc(width * height * 4);
  const spray = new Float32Array(width * height);
  const sdf = new Float32Array(width * height);
  const glyphData = new Uint8Array(width * height);
  let glyphArea = 0;
  let labelArea = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const from = (y + y0) * full.width + x + x0;
      const i = y * width + x;
      const coverage = label.coverage[from];
      // ink never crosses the cut; the mist ends well before it anyway
      const a = coverage ? sprayFull[from] : 0;
      spray[i] = a;
      sdf[i] = sdfFull[from];
      glyphData[i] = full.data[from];
      glyphArea += full.data[from];
      if (coverage >= 128) labelArea++;
      const t = sample(x / texel, y / texel);
      for (let ch = 0; ch < 3; ch++) {
        const paper = channelLut[ch][t];
        rgba[i * 4 + ch] = Math.max(0, Math.min(255, Math.round(paper + (ink[ch] - paper) * a)));
      }
      rgba[i * 4 + 3] = coverage;
    }
  }
  const polygon = label.polygon.map(([x, y]): Pt => [x - x0, y - y0]);
  return {
    rgba,
    width,
    height,
    polygon,
    capHeight: H,
    inkArea: glyphArea / labelArea,
    spray,
    sdf,
    glyphs: { data: glyphData, width, height },
  };
}

export const LOGO_SIZES: Record<LogoVariant, readonly number[]> = {
  nav: [240, 480, 720],
  hero: [600, 1200, 1760],
};
/** bytes, for the largest width of each variant (spec § 4.7) */
export const LOGO_BUDGET = {
  nav: { avif: 10_000, webp: 16_000 },
  hero: { avif: 40_000, webp: 65_000 },
} as const;

export interface LogoMeta {
  variant: LogoVariant;
  sizes: number[];
  /** width / height of the label image */
  aspect: number;
  /** the label's straight scissor runs, % of its width and height */
  polygon: Array<[number, number]>;
  /** H / height of the label */
  capHeightShare: number;
}

/**
 * Quality per width, measured 2026-11-08. Thousands of droplets are incompressible, so the spec's
 * q55 / q70 land at 96 / 116 kB on the largest hero: the largest width takes what fits its budget
 * and keeps the stencil edge. The smaller widths are far under budget and show every lost detail
 * (they serve the phones, at q28 the label went soft), so they keep the spec's quality.
 */
export const LOGO_QUALITY: Record<number, { avif: number; webp: number }> = {
  240: { avif: 55, webp: 70 },
  480: { avif: 45, webp: 60 },
  720: { avif: 28, webp: 45 },
  600: { avif: 55, webp: 70 },
  1200: { avif: 40, webp: 55 },
  1760: { avif: 28, webp: 45 },
};

export async function encodeLogo(
  rgba: Buffer,
  width: number,
  height: number,
  targetWidth: number,
): Promise<{ avif: Buffer; webp: Buffer }> {
  const q = LOGO_QUALITY[targetWidth];
  const resized = () =>
    sharp(rgba, { raw: { width, height, channels: 4 } }).resize({
      width: targetWidth,
      kernel: 'lanczos3',
    });
  const [avif, webp] = await Promise.all([
    resized().avif({ quality: q.avif, chromaSubsampling: '4:4:4', effort: 6 }).toBuffer(),
    resized().webp({ quality: q.webp, alphaQuality: 60, effort: 6 }).toBuffer(),
  ]);
  return { avif, webp };
}

/** The cleaned master as one vector path in the source's units, for OG, print and the favicon. */
export function flatSvg(clean: Mask, fill: string): string {
  const viewWidth = 4000;
  const viewHeight = Math.round((viewWidth * clean.height) / clean.width);
  const scale = viewWidth / clean.width;
  const d = marchingSquares(clean)
    .map((contour) => toPathD(douglasPeucker(contour, 0.5), scale, 1))
    .join(' ');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${viewWidth} ${viewHeight}"><path fill="${fill}" fill-rule="evenodd" d="${d}"/></svg>\n`;
}

export async function writeAll(outDir: string, metaPath: string): Promise<void> {
  mkdirSync(outDir, { recursive: true });
  mkdirSync(dirname(metaPath), { recursive: true });
  const round = (n: number) => Math.round(n * 100) / 100;
  const percent = (v: number, of: number) => round(Math.max(0, Math.min(100, (v / of) * 100)));
  const meta: Partial<Record<LogoVariant, LogoMeta>> = {};
  for (const variant of ['nav', 'hero'] as const) {
    const r = await renderLogo(variant);
    for (const w of LOGO_SIZES[variant]) {
      const { avif, webp } = await encodeLogo(r.rgba, r.width, r.height, w);
      writeFileSync(join(outDir, `logo-${variant}-${w}.avif`), avif);
      writeFileSync(join(outDir, `logo-${variant}-${w}.webp`), webp);
    }
    meta[variant] = {
      variant,
      sizes: [...LOGO_SIZES[variant]],
      aspect: round(r.width / r.height),
      // the scissor strokes run a hair inside the polygon, which can overshoot the crop by < 1 %
      polygon: r.polygon.map(([x, y]) => [percent(x, r.width), percent(y, r.height)]),
      capHeightShare: round(r.capHeight / r.height),
    };
  }
  writeFileSync(metaPath, `${JSON.stringify({ ...meta, seed: LOGO_SEED })}\n`);
  const tokens = parseDesignMd(readFileSync(DESIGN_MD, 'utf8'));
  const { clean } = await loadMaster(readFileSync(SOURCE_SVG));
  writeFileSync(join(outDir, 'logo-flat.svg'), flatSvg(clean, tokens.colors.ink));
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const outDir = process.argv[2];
  if (!outDir) {
    console.error('usage: generate-logo <outDir>');
    process.exit(2);
  }
  const metaPath = fileURLToPath(
    new URL('../src/assets/brand/logo.generated.json', import.meta.url),
  );
  writeAll(outDir, metaPath).catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
