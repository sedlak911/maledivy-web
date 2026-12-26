/**
 * Build-time edge generator (DESIGN.md § Paper & Texture → Okraje).
 * - Seamless repeat-x strips for torn / deckle / pinking edges of sheets (public/edges/), plus
 *   the white fibre rim that sits behind a torn edge (torn-rim-*).
 * - Hero shapes: every src/assets/shapes/*.svg becomes <name>.cut-{1,2,3}.svg (straight scissor runs
 *   with small kinks), <name>.torn.svg (fBm tear) and <name>.torn-rim.svg.
 * - What falls in the hero, two layers of each kind (public/edges/falling-*, src/lib/hero-scene.ts).
 * - cutPolygon(): the per-sheet clip-path that takes the ruler-straight rectangle away.
 * Everything is deterministic from a seed, so output is committed and diffable. Amplitudes are
 * in CSS px; shapes convert through their design width so every piece tears by the same px.
 *
 * Usage: tsx tools/generate-edges.ts
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { svgPathProperties } from 'svg-path-properties';
import { FALLING, FALLING_SEED, fallingFile, weatherTile } from '../src/lib/hero-scene';
import { compactSvg } from './lib/svg-path';
import { cutOutline, cutPolygon } from './lib/cut';
import { fbm1d, gaussian, mulberry32, smoothstep01 } from './lib/noise';
import { parseDesignMd, resolveRef } from './tokens-from-design';
import { isMain } from './lib/is-main.mjs';

export { cutOutline, cutPolygon };

export type EdgeStyle = 'cut' | 'torn' | 'deckle' | 'pinking';
export type StripStyle = Exclude<EdgeStyle, 'cut'>;
export type Side = 'top' | 'bottom';

/** peak-to-peak amplitudes in px, baked into the shapes: no token, CSS never reads them */
export const AMPLITUDE = { cut: 1.4, torn: 8, deckle: 2.5, pinking: 4 } as const;
/** strip heights in px (DESIGN.md tokens --edge-*-depth) */
export const STRIP_DEPTH: Record<StripStyle, number> = { torn: 16, deckle: 6, pinking: 5 };
/** width at which each hero shape is designed to render, px; roughness is scaled by it */
export const DESIGN_WIDTH_PX: Record<string, number> = {
  cloud: 320,
  'cloud-long': 320,
  'cloud-tall': 320,
  'cloud-puff': 200,
  sun: 260,
  'palm-leaf': 420,
  'palm-tree-trunk': 120,
  beach: 1440,
  sea: 1440,
  coconut: 118,
  // a seat of the cinema's row (components/album/Cinema.astro), at its widest
  seat: 64,
};

/** strips are laid once at natural size (mask-size max(1920px, 100%)): no seam under 1920 px */
export /** scissor strokes on cut shapes, px at design width: short enough to stay round at 2× */
const CUT_STROKE = { minPx: 6, maxPx: 14, kinkPx: 0.25, jogPx: 0.4 } as const;

const STRIP_WIDTH = 1920;
const TAPER_PX = 16;
const fmt = (n: number) => (Math.round(n * 100) / 100).toString();
const octaves = (periods: number[]) => periods.map((period) => ({ period, amp: period ** 0.75 }));

function sampled(fn: (x: number) => number, width: number): number[] {
  const out: number[] = [];
  for (let x = 0; x <= width; x++) out.push(fn(x));
  return out;
}

/** scale a zero-mean sequence so its peak-to-peak equals `pp` */
function normalise(values: number[], pp: number): number[] {
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const centred = values.map((v) => v - mean);
  const range = Math.max(...centred) - Math.min(...centred) || 1;
  return centred.map((v) => (v * pp) / range);
}

/** 0.2 at both ends of the strip rising to 1 within TAPER_PX: a sheet corner lands on calm paper */
const taper = (x: number, width: number) =>
  0.2 + 0.8 * smoothstep01(Math.min(x, width - x) / TAPER_PX);

/**
 * y per px across the strip (x = 0 … width inclusive), inside [0, STRIP_DEPTH]. For a top strip
 * y is where the paper starts (larger y = more paper torn away). Periodic by construction.
 */
export function stripProfile(style: StripStyle, seed: number, width = STRIP_WIDTH): number[] {
  const depth = STRIP_DEPTH[style];
  const n = width;
  const ys: number[] = [];

  if (style === 'pinking') {
    // 90° teeth: period 8 px, 4 px deep, slope exactly ±1 px/px
    for (let x = 0; x <= n; x++) ys.push(0.5 + Math.abs(((x % 8) / 8) * 2 - 1) * AMPLITUDE.pinking);
    return ys;
  }

  if (style === 'deckle') {
    // a slow 2.5 px wave (the mould's edge) plus 1–1.5 px hairs: the fibres that dried past it
    const wave = normalise(
      sampled(fbm1d(seed, width, octaves([48, 24, 12])), width),
      AMPLITUDE.deckle,
    );
    const hair = normalise(sampled(fbm1d(seed + 31, width, octaves([4, 2])), width), 1.4);
    for (let x = 0; x <= n; x++) {
      const y = depth / 2 + (wave[x] + hair[x]) * taper(x, width);
      ys.push(Math.min(depth - 0.3, Math.max(0.3, y)));
    }
    ys[n] = ys[0];
    return ys;
  }

  // torn: fBm tear — mid frequencies carry the tear (a real tear is jagged, not hilly): coarse
  // 5.5 px + fine 2.5 px peak-to-peak, plus a few asymmetric bites
  const coarse = normalise(
    sampled(
      fbm1d(
        seed,
        width,
        [128, 64, 32, 16].map((period) => ({ period, amp: period ** 0.5 })),
      ),
      width,
    ),
    5.5,
  );
  const fine = normalise(sampled(fbm1d(seed + 77, width, octaves([8, 4, 2])), width), 2.5);
  const rand = mulberry32(seed * 7 + 3);
  const bites = Array.from({ length: 2 + Math.floor(rand() * 3) }, () => ({
    x0: rand() * width,
    w: 12 + rand() * 10,
    depth: 3 + rand() * 2,
    steepLeft: rand() < 0.5,
  }));
  const bite = (x: number) =>
    bites.reduce((acc, b) => {
      const dx = ((((x - b.x0 + width / 2) % width) + width) % width) - width / 2;
      const u = dx / b.w;
      const k = u < 0 === b.steepLeft ? 3 : 1.2;
      return acc + b.depth * Math.exp(-((u * k) ** 2));
    }, 0);
  const base = 6;
  for (let x = 0; x <= n; x++) {
    const y = base + taper(x, width) * (coarse[x] + fine[x] + bite(x));
    ys.push(Math.min(depth - 0.5, Math.max(0.5, y)));
  }
  ys[n] = ys[0];
  return ys;
}

/**
 * The cut face of cardboard: one tile of 44 flutes (period 6 px ± 8 %, tile exactly 264 px so
 * `--flute-x` can be seeded 0–263), each an arch shaded inside (shadow-rgb .3) with a light
 * crest, no strokes — a 1 px sine read as rick-rack trim (review 3). 2–4 flutes are crushed, at
 * irregular positions: with 15 flutes and one crush the dent repeated every 90 px (review 5).
 * Laid repeat-x at 5 px height between two light liners.
 */
export const FLUTE_TILE_PX = 264;
export function generateFlute(seed: number): string {
  const rand = mulberry32(seed * 23 + 11);
  const n = 44;
  const crushedCount = 2 + Math.floor(rand() * 3);
  const crushed = new Set<number>();
  const gaps = new Set<number>();
  while (crushed.size < crushedCount) {
    const i = Math.floor(rand() * n);
    const sorted = [...crushed, i].sort((a, b) => a - b);
    const newGaps = sorted.slice(1).map((v, k) => v - sorted[k]);
    // no two crushes closer than 3 flutes, no two equal gaps: nothing to read as a rhythm
    if (newGaps.some((g) => g < 3) || new Set(newGaps).size !== newGaps.length) continue;
    crushed.add(i);
    gaps.clear();
  }
  const raw = Array.from({ length: n }, () => 6 * (0.92 + rand() * 0.16));
  const norm = FLUTE_TILE_PX / raw.reduce((a, b) => a + b, 0);
  const widths = raw.map((w) => w * norm);
  const total = FLUTE_TILE_PX;
  let x = 0;
  const paths: string[] = [];
  widths.forEach((w, i) => {
    const h = crushed.has(i) ? 1.4 + rand() * 0.4 : 3.4 + rand() * 0.8;
    const apex = 5 - h; // where the arch actually peaks (control point sits at 5 − 2h)
    const cx = x + w / 2;
    paths.push(
      `<path class="f" fill="#3C2614" fill-opacity=".3" d="M${fmt(x)} 5 Q${fmt(cx)} ${fmt(5 - 2 * h)} ${fmt(x + w)} 5 Z"/>`,
    );
    paths.push(
      `<path class="c" fill="#fff" fill-opacity=".12" d="M${fmt(x + w * 0.28)} ${fmt(apex + h * 0.45)} Q${fmt(cx)} ${fmt(apex - h * 0.35)} ${fmt(x + w * 0.72)} ${fmt(apex + h * 0.45)} Z"/>`,
    );
    x += w;
  });
  // intrinsic width/height: without them the tile stretched to the face width (review 4)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${fmt(total)}" height="5" viewBox="0 0 ${fmt(total)} 5">${paths.join('')}</svg>\n`;
}

/**
 * One whole strip of washi tape as a 100 × 20 mask (design width 100 px, stretched to the
 * strip): long edges straight, both short ends torn into 6–9 teeth 0.8–2 px deep along a line
 * slanted 8–20°. Each seed gives a different pair of ends, never a mirrored pair.
 */
export function generateTape(seed: number): string {
  const w = 100;
  const h = 20;
  const rand = mulberry32(seed * 19 + 7);
  const end = (x0: number, dir: 1 | -1): Array<[number, number]> => {
    const teeth = 6 + Math.floor(rand() * 4);
    const slant = Math.tan(((8 + rand() * 12) * Math.PI) / 180) * (rand() < 0.5 ? 1 : -1);
    const step = h / teeth;
    const pts: Array<[number, number]> = [];
    for (let i = 0; i <= teeth; i++) {
      const y = i * step;
      if (i > 0) {
        const tipY = y - step / 2;
        const depth = 0.8 + rand() * 1.2;
        pts.push([x0 + dir * slant * tipY + dir * depth, tipY]);
      }
      pts.push([x0 + dir * slant * y, y]);
    }
    return pts;
  };
  const left = end(3, 1); // top → bottom
  const right = end(w - 3, -1).reverse(); // bottom → top
  const d = `M${[...left, ...right].map(([x, y]) => `${fmt(x)} ${fmt(y)}`).join(' L')} Z`;
  return svgWrap(w, h, `<path fill="#000" d="${d}"/>`);
}

/** the wave drawn under a link, px; DESIGN.md § Components → Odkazy */
export const UNDERLINE_TILE = { width: 96, height: 6 } as const;

/**
 * A hand-drawn wave as one repeat-x tile: two sines with whole periods across the tile, so the
 * ends meet, in a single 1.5 px stroke of a colour baked into the tile (a mask would need one
 * more layer per link). Swings at most 1.2 px either way, so the stroke stays inside.
 */
export function generateUnderline(seed: number, ink: string): string {
  const rand = mulberry32(seed * 29 + 13);
  const { width, height } = UNDERLINE_TILE;
  const slow = 3 + Math.floor(rand() * 2);
  const quick = 7 + Math.floor(rand() * 3);
  const slowPhase = rand() * 2 * Math.PI;
  const quickPhase = rand() * 2 * Math.PI;
  const y = (x: number) => {
    const t = ((x % width) / width) * 2 * Math.PI;
    return (
      height / 2 + 0.8 * Math.sin(slow * t + slowPhase) + 0.4 * Math.sin(quick * t + quickPhase)
    );
  };
  const points: string[] = [];
  for (let x = 0; x <= width; x += 2) points.push(`${x} ${fmt(y(x))}`);
  const d = `M${points.join(' L')}`;
  // intrinsic width/height, or the tile would stretch to whatever box it lands in
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><path fill="none" stroke="${ink}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="${d}"/></svg>\n`;
}

/**
 * The fibre rim behind a torn edge, as a y profile 0–6 px outside the paper line: hidden under
 * the paper on about half the edge, a slow wander up to 2.7 px elsewhere, plus extra width on
 * steep flanks, where real paper shows more of its core.
 */
export function rimProfile(paper: number[], seed: number): number[] {
  const n = paper.length - 1;
  const slow = fbm1d(seed + 5, n, [{ period: 64, amp: 1 }]);
  const rim: number[] = [];
  for (let i = 0; i <= n; i++) {
    const prev = paper[(((i - 1) % n) + n) % n];
    const next = paper[(i + 1) % n];
    const slope = Math.abs(next - prev) / 2;
    const wander = (Math.max(-1, Math.min(1, slow(i))) + 1) / 2; // 0..1
    // the core shows only where the tear lifted the top layer: about half the edge, in runs
    const gap = Math.min(6, Math.max(0, 4 * wander - 1.3) + 0.8 * slope);
    rim.push(Math.max(0, paper[i] - gap));
  }
  rim[n] = rim[0];
  return rim;
}

const flip = (y: number, side: Side, depth: number) => (side === 'top' ? y : depth - y);

function stripPath(ys: number[], side: Side, width: number, depth: number): string {
  const pts = ys.map((y, x) => `${fmt(x)} ${fmt(flip(y, side, depth))}`);
  return side === 'top'
    ? `M${pts[0]} ${pts
        .slice(1)
        .map((p) => `L${p}`)
        .join(' ')} L${width} ${depth} L0 ${depth} Z`
    : `M0 0 L${width} 0 ${[...pts]
        .reverse()
        .map((p) => `L${p}`)
        .join(' ')} Z`;
}

const svgWrap = (width: number, depth: number, paths: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${depth}" preserveAspectRatio="none">${paths}</svg>\n`;

/** Black-filled, opaque SVG usable as a CSS mask tile (repeat-x). */
export function generateStrip(
  style: StripStyle,
  side: Side,
  seed: number,
  width = STRIP_WIDTH,
): string {
  const depth = STRIP_DEPTH[style];
  const ys = stripProfile(style, seed, width);
  return svgWrap(width, depth, `<path fill="#000" d="${stripPath(ys, side, width, depth)}"/>`);
}

/**
 * The feather of a deckle edge: the thin, lighter fringe of fibres 0.8–1.5 px outside the paper
 * line. Rendered by the same rim element as a torn edge, tinted toward the paper.
 */
export function generateDeckleRimStrip(side: Side, seed: number, width = STRIP_WIDTH): string {
  const depth = STRIP_DEPTH.deckle;
  const paper = stripProfile('deckle', seed, width);
  const slow = fbm1d(seed + 9, width, [{ period: 48, amp: 1 }]);
  const rim = paper.map((y, i) => {
    const wander = (Math.max(-1, Math.min(1, slow(i))) + 1) / 2;
    return Math.max(0, y - (0.8 + 0.7 * wander));
  });
  rim[width] = rim[0];
  return svgWrap(width, depth, `<path fill="#000" d="${stripPath(rim, side, width, depth)}"/>`);
}

/** Mask for the rim element behind a torn edge: rim profile with short fibre spikes. */
export function generateRimStrip(side: Side, seed: number, width = STRIP_WIDTH): string {
  const depth = STRIP_DEPTH.torn;
  const rim = rimProfile(stripProfile('torn', seed, width), seed);
  const paper = stripProfile('torn', seed, width);
  const rand = mulberry32(seed * 13 + 1);
  const pts: string[] = [];
  // fibres: lognormal length 0.4–2.5 px, leaning up to ±40° from the normal, about one per
  // 4 px, mostly where the core shows (review 3: equal perpendicular ticks read as a comb)
  let nextFibre = 2 + Math.floor(rand() * 4);
  for (let x = 0; x <= width; x++) {
    const y = rim[x];
    const inRun = paper[x] - y > 0.3;
    if (x === nextFibre && x > 1 && x < width - 2 && (inRun || rand() < 0.3)) {
      const len = Math.min(2.5, Math.max(0.4, Math.exp(0.45 * gaussian(rand))));
      const lean = Math.tan(((rand() * 80 - 40) * Math.PI) / 180) * len;
      pts.push(`${fmt(x - 0.3)} ${fmt(flip(y, side, depth))}`);
      pts.push(`${fmt(x + lean)} ${fmt(flip(Math.max(0, y - len), side, depth))}`);
      pts.push(`${fmt(x + 0.3)} ${fmt(flip(y, side, depth))}`);
      nextFibre = x + 2 + Math.floor(rand() * 5);
    } else {
      if (x === nextFibre) nextFibre = x + 2 + Math.floor(rand() * 5);
      pts.push(`${fmt(x)} ${fmt(flip(y, side, depth))}`);
    }
  }
  const d =
    side === 'top'
      ? `M${pts[0]} ${pts
          .slice(1)
          .map((p) => `L${p}`)
          .join(' ')} L${width} ${depth} L0 ${depth} Z`
      : `M0 0 L${width} 0 ${[...pts]
          .reverse()
          .map((p) => `L${p}`)
          .join(' ')} Z`;
  return svgWrap(width, depth, `<path fill="#000" d="${d}"/>`);
}

interface Sample {
  x: number;
  y: number;
  nx: number;
  ny: number;
}

function sampleAt(props: InstanceType<typeof svgPathProperties>, l: number): Sample {
  const p = props.getPointAtLength(l);
  const t = props.getTangentAtLength(l);
  return { x: p.x, y: p.y, nx: -t.y, ny: t.x };
}

function pathBboxWidth(props: InstanceType<typeof svgPathProperties>, total: number): number {
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < 200; i++) {
    const { x } = props.getPointAtLength((i / 200) * total);
    min = Math.min(min, x);
    max = Math.max(max, x);
  }
  return max - min || 1;
}

/**
 * Torn outline of a closed path plus its rim, as point lists in viewBox units (one sample per
 * px). The same recipe as the strips: coarse 5.5 + fine 2.5 px peak-to-peak plus a few bites,
 * and a rim that shows the core only in runs. `offPx`/`gapPx` are the px values behind them.
 */
export function tornShape(
  d: string,
  seed: number,
  designWidthPx: number,
  viewBoxWidth?: number,
): {
  paper: Array<[number, number]>;
  rim: Array<[number, number]>;
  offPx: number[];
  gapPx: number[];
} {
  const props = new svgPathProperties(d);
  const total = props.getTotalLength();
  const scale = (viewBoxWidth ?? pathBboxWidth(props, total)) / designWidthPx; // units per px
  const lengthPx = total / scale;
  const n = Math.max(120, Math.round(lengthPx));
  const along = (i: number) => (i / n) * lengthPx; // position in px
  const coarseFn = fbm1d(
    seed,
    lengthPx,
    [128, 64, 32, 16].map((period) => ({ period, amp: period ** 0.5 })),
  );
  const fineFn = fbm1d(seed + 77, lengthPx, octaves([8, 4, 2]));
  const coarse = normalise(
    Array.from({ length: n }, (_, i) => coarseFn(along(i))),
    5.5,
  );
  const fine = normalise(
    Array.from({ length: n }, (_, i) => fineFn(along(i))),
    2.5,
  );
  const rand = mulberry32(seed * 7 + 3);
  const biteCount = Math.max(2, Math.round((lengthPx / 640) * (2 + rand() * 3)));
  const bites = Array.from({ length: biteCount }, () => ({
    x0: rand() * lengthPx,
    w: 12 + rand() * 10,
    depth: 3 + rand() * 2,
    steepLeft: rand() < 0.5,
  }));
  const bite = (x: number) =>
    bites.reduce((acc, b) => {
      const dx = ((((x - b.x0 + lengthPx / 2) % lengthPx) + lengthPx) % lengthPx) - lengthPx / 2;
      const u = dx / b.w;
      const k = u < 0 === b.steepLeft ? 3 : 1.2;
      return acc + b.depth * Math.exp(-((u * k) ** 2));
    }, 0);
  const offPx = Array.from({ length: n }, (_, i) => coarse[i] + fine[i] - bite(along(i)));
  const slow = fbm1d(seed + 5, lengthPx, [{ period: 64, amp: 1 }]);
  const gapPx: number[] = [];
  const paper: Array<[number, number]> = [];
  const rim: Array<[number, number]> = [];
  for (let i = 0; i < n; i++) {
    const s = sampleAt(props, (i / n) * total);
    const slope = Math.abs(offPx[(i + 1) % n] - offPx[(i - 1 + n) % n]) / 2;
    const wander = (Math.max(-1, Math.min(1, slow(along(i)))) + 1) / 2;
    const gap = Math.min(6, Math.max(0, 4 * wander - 1.3) + 0.8 * slope);
    gapPx.push(gap);
    const off = offPx[i] * scale;
    paper.push([s.x + s.nx * off, s.y + s.ny * off]);
    rim.push([s.x + s.nx * (off - gap * scale), s.y + s.ny * (off - gap * scale)]);
  }
  return { paper, rim, offPx, gapPx };
}

const polyline = (pts: Array<[number, number]>) =>
  `${pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${fmt(x)} ${fmt(y)}`).join(' ')} Z`;

/**
 * Roughen a closed path. `cut`: scissor strokes of 8–24 px, slightly bowed, with small kinks
 * where they meet. `torn`: the strip recipe (fBm tear, AMPLITUDE.torn px peak-to-peak, bites).
 * Both are scaled from px to viewBox units through designWidthPx.
 */
export function roughenPath(
  d: string,
  style: 'cut' | 'torn',
  seed: number,
  designWidthPx: number,
  viewBoxWidth?: number,
): string {
  if (style === 'torn') return polyline(tornShape(d, seed, designWidthPx, viewBoxWidth).paper);

  const props = new svgPathProperties(d);
  const total = props.getTotalLength();
  const scale = (viewBoxWidth ?? pathBboxWidth(props, total)) / designWidthPx;
  const rand = mulberry32(seed * 17 + 5);
  const pts: Array<[number, number]> = [];
  let l = 0;
  let k = 0;
  // scissor strokes of 6–14 px, each bowed 0.3–0.6 px (a blade follows a slight arc), with a
  // 0.25 px kink where strokes meet and a 0.4 px restart jog now and then (review 3: equal
  // straight segments made a circle low-poly; review 4: 8–24 px faceted a coconut at 2×)
  while (l < total - CUT_STROKE.minPx * scale) {
    const segment = Math.min(
      (CUT_STROKE.minPx + rand() * (CUT_STROKE.maxPx - CUT_STROKE.minPx)) * scale,
      total - l,
    );
    const kink = (rand() * 2 - 1) * (k % 9 === 8 ? CUT_STROKE.jogPx : CUT_STROKE.kinkPx) * scale;
    // review 5: an outward bow of 0.3–0.6 px with 2–3 samples read as tents; a blade cuts a
    // chord flatter than the arc, so the stroke bows *inward* 0.1–0.25 px and is sampled every 2 px
    const bow = -(0.1 + rand() * 0.15) * scale;
    // the stroke follows the curve, sampled every ~5 px: the kink fades out, the bow peaks mid-way
    const steps = Math.max(4, Math.ceil(segment / (2 * scale)));
    for (let i = 0; i < steps; i++) {
      const t = i / steps;
      const s = sampleAt(props, l + t * segment);
      const off = kink * (1 - t) + bow * Math.sin(Math.PI * t);
      pts.push([s.x + s.nx * off, s.y + s.ny * off]);
    }
    l += segment;
    k++;
  }
  return polyline(pts);
}

function parseShape(svg: string): { x: number; y: number; w: number; h: number; d: string } {
  const viewBox = svg.match(/viewBox="([^"]+)"/)?.[1];
  const d = svg.match(/\sd="([^"]+)"/)?.[1];
  if (!viewBox || !d) throw new Error('shape svg needs viewBox and a single path d');
  const [x, y, w, h] = viewBox.split(/\s+/).map(Number);
  return { x, y, w, h, d: d.replace(/\s+/g, ' ').trim() };
}

function shapeSvg(vb: { x: number; y: number; w: number; h: number }, pad: number, d: string) {
  const box = `${vb.x - pad} ${vb.y - pad} ${vb.w + 2 * pad} ${vb.h + 2 * pad}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" preserveAspectRatio="xMidYMid meet"><path fill="#000" d="${d}"/></svg>\n`;
}

/* ---------- rip bands (spec § 4.3): the table torn open over a sheet ---------- */

/**
 * The day light's shadow throw per px of height (tokens --light-dx / --light-dy). The rip bands
 * are baked for it, like the relief tiles: a lighting from another side needs a mirrored set.
 */
export const LIGHT_THROW = { dx: 0.55, dy: 0.85 } as const;
/** rip band tiles are the torn strip plus room for the far shade to reach below the deepest tear */
export const RIP_DEPTH = STRIP_DEPTH.torn + 14;
/** reach of each band in px of height: near crescent, far crescent (fakes the blur), lit rim */
export const RIP_BAND = { 'shade-near': 3.5, 'shade-far': 16, rim: 2.5 } as const;
/** spec § 4.3: the crescent is at most 4 px wide, even on a flank squarely facing the light */
export const RIP_NEAR_MAX_PX = 4;
export type RipBand = keyof typeof RIP_BAND;

/**
 * Top and bottom of a rip band per px, in tile coordinates (y down, RIP_DEPTH tall). The table is
 * the layer above the hole, so its shadow is the table's own region shifted by the light throw:
 * under the top tear p(x) the shade fills p(x) … p(x − dx) + dy. The rim at the bottom tear is the
 * table minus itself shifted the same way, RIP_DEPTH − q(x) … RIP_DEPTH − q(x − dx) + dy: a band
 * that thickens on flanks facing the light (dx·q′ + dy) and thins on those turned away, like
 * Lambert shading of the edge. Flanks turned away can leave either band empty.
 */
export function ripBandProfile(
  kind: RipBand,
  seed: number,
  width = STRIP_WIDTH,
): { top: number[]; bottom: number[] } {
  const paper = stripProfile('torn', seed, width);
  const n = width;
  const dx = LIGHT_THROW.dx * RIP_BAND[kind];
  const dy = LIGHT_THROW.dy * RIP_BAND[kind];
  const at = (x: number) => {
    const xi = ((x % n) + n) % n;
    const i = Math.floor(xi);
    const f = xi - i;
    return paper[i] * (1 - f) + paper[(i + 1) % n] * f;
  };
  const top: number[] = [];
  const bottom: number[] = [];
  for (let x = 0; x <= n; x++) {
    if (kind === 'rim') {
      const edge = RIP_DEPTH - paper[x];
      top.push(edge);
      bottom.push(Math.min(RIP_DEPTH, Math.max(edge, RIP_DEPTH - at(x - dx) + dy)));
    } else {
      top.push(paper[x]);
      const reach = kind === 'shade-near' ? RIP_NEAR_MAX_PX : Infinity;
      bottom.push(Math.min(paper[x] + reach, Math.max(paper[x], at(x - dx) + dy)));
    }
  }
  return { top, bottom };
}

/** falloff steps per band: a cast shadow is darkest at the edge and fades out; the rim is fibre */
export const RIP_STEPS: Record<RipBand, number> = { 'shade-near': 4, 'shade-far': 8, rim: 1 };

/**
 * Mask tile of RIP_DEPTH px: the band between the two profiles as N nested black layers, layer j
 * reaching j/N of the way from the edge at fill-opacity 1/j. Stacked, ring k gets alpha
 * 1 − (k − 1)/N: a linear falloff from the edge without seams (review: two flat stripes read as a
 * drawn double line).
 */
export function generateRipBand(kind: RipBand, seed: number, width = STRIP_WIDTH): string {
  const { top, bottom } = ripBandProfile(kind, seed, width);
  const steps = RIP_STEPS[kind];
  const fwd = top.map((y, x) => `L${fmt(x)} ${fmt(y)}`);
  const paths: string[] = [];
  for (let j = 1; j <= steps; j++) {
    const back = bottom
      .map((y, x) => `L${fmt(x)} ${fmt(top[x] + ((y - top[x]) * j) / steps)}`)
      .reverse();
    const d = `M${fmt(0)} ${fmt(top[0])} ${fwd.slice(1).join(' ')} ${back.join(' ')} Z`;
    const opacity = steps === 1 ? '' : ` fill-opacity="${fmt(1 / j)}"`;
    paths.push(`<path fill="#000"${opacity} d="${d}"/>`);
  }
  return svgWrap(width, RIP_DEPTH, paths.join(''));
}

/** Everything CSS needs to know about the strips: the token sheet Layout imports. */
export function edgeTokensCss(): string {
  const lines = [
    `--edge-strip-width: ${STRIP_WIDTH}px;`,
    ...Object.entries(STRIP_DEPTH).map(([k, v]) => `--edge-${k}-depth: ${v}px;`),
    `--edge-rip-depth: ${RIP_DEPTH}px;`,
  ];
  for (const style of ['torn', 'deckle', 'pinking', 'torn-rim', 'deckle-rim']) {
    for (const side of ['top', 'bottom']) {
      for (const v of [1, 2, 3]) {
        lines.push(`--edge-${style}-${side}-${v}: url('/edges/${style}-${side}-${v}.svg');`);
      }
    }
  }
  for (const band of ['shade-near-top', 'shade-far-top', 'rim-bottom']) {
    for (const v of [1, 2, 3]) {
      lines.push(`--edge-rip-${band}-${v}: url('/edges/rip-${band}-${v}.svg');`);
    }
  }
  for (const v of [1, 2, 3]) lines.push(`--edge-tape-${v}: url('/edges/tape-${v}.svg');`);
  for (const v of [1, 2, 3]) {
    lines.push(`--edge-underline-${v}: url('/edges/underline-${v}.svg');`);
    lines.push(`--edge-underline-on-dark-${v}: url('/edges/underline-on-dark-${v}.svg');`);
  }
  lines.push(`--edge-underline-size: ${UNDERLINE_TILE.width}px ${UNDERLINE_TILE.height}px;`);
  lines.push(`--edge-flute: url('/edges/flute.svg');`);
  return [
    '/* generated by tools/generate-edges.ts (npm run edges) — do not edit by hand */',
    '@layer tokens {',
    '  :root {',
    ...lines.map((l) => `    ${l}`),
    '  }',
    '}',
    '',
  ].join('\n');
}

/** one period of the hero's sea: twice the grain tile, so the loop lands on the same grain too */
export const SEA_TILE = { width: 1024, height: 200 } as const;
const SEA_STEP = 16;
const SEA_WAVES = [
  { cycles: 2, amp: 11 },
  { cycles: 3, amp: 7 },
  { cycles: 5, amp: 3.5 },
  { cycles: 7, amp: 2 },
] as const;

/** the waterline in straight scissor runs; whole cycles per tile, so it closes on itself */
/** the two tones of the hero's sea: the back one always shows between the sky and the front one */
export const SEA_FRONT = { seed: 11, crest: 40, gain: 0.5 };
export const SEA_BACK = { seed: 23, crest: 36, gain: 0.6 };

export function seaProfile(seed: number, crest: number, gain = 1): number[] {
  const rand = mulberry32(seed);
  const waves = SEA_WAVES.map(({ cycles, amp }) => ({
    cycles,
    amp: amp * (0.8 + 0.2 * rand()) * gain,
    phase: rand() * Math.PI * 2,
  }));
  const count = SEA_TILE.width / SEA_STEP;
  const ys = Array.from({ length: count + 1 }, (_, i) => {
    const t = (i / count) * Math.PI * 2;
    const y = waves.reduce((sum, w) => sum + w.amp * Math.sin(w.cycles * t + w.phase), crest);
    return Math.round(y * 10) / 10;
  });
  ys[count] = ys[0]!;
  return ys;
}

export function generateSeaTile(seed: number, crest: number, gain = 1): string {
  const { width, height } = SEA_TILE;
  const run = seaProfile(seed, crest, gain)
    .map((y, i) => `${i === 0 ? 'M' : 'L'}${i * SEA_STEP} ${y}`)
    .join(' ');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none"><path d="${run} L${width} ${height} L0 ${height} Z"/></svg>\n`;
}

/** Every outline of src/assets/shapes/*.svg (five per shape) and the two sea tiles: [file name, svg]. */
export function generateShapeFiles(shapesDir: string): [string, string][] {
  const out: [string, string][] = [];
  const shapes = readdirSync(shapesDir).filter((f) => f.endsWith('.svg'));
  for (const file of shapes) {
    const name = basename(file, '.svg');
    const designWidth = DESIGN_WIDTH_PX[name];
    if (!designWidth) throw new Error(`add ${name} to DESIGN_WIDTH_PX in tools/generate-edges.ts`);
    const shape = parseShape(readFileSync(join(shapesDir, file), 'utf8'));
    const seed = [...name].reduce((s, c) => s * 31 + c.charCodeAt(0), 7) >>> 0;
    const scale = shape.w / designWidth;
    const padCut = Math.ceil(1.5 * scale) + 1;
    const padTorn = Math.ceil((AMPLITUDE.torn / 2 + 3) * scale) + 1;
    // three scissor runs per shape: six identical coconuts in a row read as a stamp (review 5)
    for (const variant of [1, 2, 3]) {
      out.push([
        `${name}.cut-${variant}.svg`,
        shapeSvg(
          shape,
          padCut,
          roughenPath(shape.d, 'cut', seed + 10 * variant, designWidth, shape.w),
        ),
      ]);
    }
    const torn = tornShape(shape.d, seed + 1, designWidth, shape.w);
    out.push([`${name}.torn.svg`, shapeSvg(shape, padTorn, polyline(torn.paper))]);
    out.push([`${name}.torn-rim.svg`, shapeSvg(shape, padTorn, polyline(torn.rim))]);
  }
  out.push([
    'sea-tile-front.svg',
    generateSeaTile(SEA_FRONT.seed, SEA_FRONT.crest, SEA_FRONT.gain),
  ]);
  out.push(['sea-tile-back.svg', generateSeaTile(SEA_BACK.seed, SEA_BACK.crest, SEA_BACK.gain)]);
  return out;
}

/**
 * Every file the generator writes, as frontend-relative path -> content, before compactSvg:
 * the CSS tokens, the strips of public/edges/ and the shape outlines of src/assets/shapes/generated/.
 * The raster test holds the compact files to these.
 */
export function rawEdgeFiles(root: string): Map<string, string> {
  const files = new Map<string, string>();
  const shapesDir = join(root, 'src/assets/shapes');
  files.set('src/styles/edges.generated.css', edgeTokensCss());

  const strip = (name: string, svg: string) => files.set(`public/edges/${name}.svg`, svg);
  for (const side of ['top', 'bottom'] as Side[]) {
    for (const variant of [1, 2, 3]) {
      const seed = 2027 + variant * 17 + (side === 'top' ? 0 : 500);
      for (const style of ['torn', 'deckle', 'pinking'] as StripStyle[]) {
        strip(`${style}-${side}-${variant}`, generateStrip(style, side, seed));
      }
      strip(`torn-rim-${side}-${variant}`, generateRimStrip(side, seed));
      strip(`deckle-rim-${side}-${variant}`, generateDeckleRimStrip(side, seed));
      // rip bands follow the same tear as torn-<side>-<variant>: same seed, same phase
      for (const kind of (side === 'top' ? ['shade-near', 'shade-far'] : ['rim']) as RipBand[]) {
        strip(`rip-${kind}-${side}-${variant}`, generateRipBand(kind, seed));
      }
    }
  }
  for (const variant of [1, 2, 3]) {
    strip(`tape-${variant}`, generateTape(2027 + variant * 17));
  }
  strip('flute', generateFlute(2027));
  for (const kind of FALLING) {
    for (const depth of ['near', 'far'] as const) {
      strip(fallingFile(kind, depth), weatherTile(kind, FALLING_SEED[depth]));
    }
  }
  const design = parseDesignMd(readFileSync(resolve(root, '../DESIGN.md'), 'utf8'));
  for (const variant of [1, 2, 3]) {
    const seed = 2027 + variant * 31;
    strip(`underline-${variant}`, generateUnderline(seed, resolveRef(design, design.colors.link)));
    strip(
      `underline-on-dark-${variant}`,
      generateUnderline(seed, resolveRef(design, design.colors['on-dark'])),
    );
  }
  for (const [file, svg] of generateShapeFiles(shapesDir)) {
    files.set(`src/assets/shapes/generated/${file}`, svg);
  }
  return files;
}

/** what is committed: every output, the SVGs through compactSvg in this one place */
export function generateEdgeFiles(root: string): Map<string, string> {
  return new Map(
    [...rawEdgeFiles(root)].map(([path, content]) => [
      path,
      path.endsWith('.svg') ? compactSvg(content) : content,
    ]),
  );
}

function writeAll(root: string): void {
  const files = generateEdgeFiles(root);
  for (const [path, content] of files) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), content);
  }
  console.log(`wrote ${files.size} files (CSS tokens, strips, shape outlines)`);
}

if (isMain(import.meta.url)) writeAll(resolve(fileURLToPath(import.meta.url), '../..'));
