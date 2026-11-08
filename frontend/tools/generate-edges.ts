/**
 * Build-time edge generator (DESIGN.md § Paper & Texture → Okraje).
 * - Seamless repeat-x strips for torn / deckle / pinking edges of sheets (public/edges/), plus
 *   the white fibre rim that sits behind a torn edge (torn-rim-*).
 * - Hero shapes: every src/assets/shapes/*.svg becomes <name>.cut.svg (straight scissor runs
 *   with small kinks), <name>.torn.svg (fBm tear) and <name>.torn-rim.svg.
 * - cutPolygon(): the per-sheet clip-path that takes the ruler-straight rectangle away.
 * Everything is deterministic from a seed, so output is committed and diffable. Amplitudes are
 * in CSS px; shapes convert through their design width so every piece tears by the same px.
 *
 * Usage: tsx tools/generate-edges.ts
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { svgPathProperties } from 'svg-path-properties';
import { cutOutline, cutPolygon } from './lib/cut';
import { fbm1d, mulberry32, smoothstep01 } from './lib/noise';

export { cutOutline, cutPolygon };

export type EdgeStyle = 'cut' | 'torn' | 'deckle' | 'pinking';
export type StripStyle = Exclude<EdgeStyle, 'cut'>;
export type Side = 'top' | 'bottom';

/** peak-to-peak amplitudes in px (DESIGN.md tokens --edge-*-amp) */
export const AMPLITUDE = { cut: 1.4, torn: 8, deckle: 2.5, pinking: 4 } as const;
/** strip heights in px (DESIGN.md tokens --edge-*-depth) */
export const STRIP_DEPTH: Record<StripStyle, number> = { torn: 16, deckle: 6, pinking: 5 };
/** width at which each hero shape is designed to render, px; roughness is scaled by it */
export const DESIGN_WIDTH_PX: Record<string, number> = {
  cloud: 320,
  sun: 260,
  'palm-leaf': 420,
  'palm-tree-trunk': 120,
  beach: 1440,
  sea: 1440,
  coconut: 118,
};

/** strips are laid once at natural size (mask-size max(1920px, 100%)): no seam under 1920 px */
export const STRIP_WIDTH = 1920;
/** depth of the torn short ends of tape */
export const TAPE_END_PX = 8;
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
 * Torn short end of a strip of tape: an 8 × 64 px vertical mask. `left` keeps the tape to the
 * right of the torn line, `right` keeps it to the left. The long edges of tape stay straight.
 */
export function generateTapeEnd(side: 'left' | 'right', seed: number): string {
  const w = TAPE_END_PX;
  const h = 64;
  const ys = stripProfile('torn', seed + (side === 'left' ? 0 : 900), h);
  const min = Math.min(...ys);
  const max = Math.max(...ys);
  const xs = ys.map((y) => 0.5 + ((y - min) / (max - min || 1)) * (w - 1));
  const line = xs.map((x, i) => `${fmt(side === 'left' ? x : w - x)} ${i}`);
  const d =
    side === 'left'
      ? `M${line[0]} ${line
          .slice(1)
          .map((p) => `L${p}`)
          .join(' ')} L${w} ${h} L${w} 0 Z`
      : `M0 0 L0 ${h} ${[...line]
          .reverse()
          .map((p) => `L${p}`)
          .join(' ')} Z`;
  return svgWrap(w, h, `<path fill="#000" d="${d}"/>`);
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
  const rand = mulberry32(seed * 13 + 1);
  const pts: string[] = [];
  let nextSpike = 2 + Math.floor(rand() * 7);
  for (let x = 0; x <= width; x++) {
    const y = rim[x];
    if (x === nextSpike && x > 0 && x < width - 1) {
      const len = 1 + rand() * 1.5;
      pts.push(`${fmt(x - 0.2)} ${fmt(flip(y, side, depth))}`);
      pts.push(`${fmt(x)} ${fmt(flip(Math.max(0, y - len), side, depth))}`);
      pts.push(`${fmt(x + 0.2)} ${fmt(flip(y, side, depth))}`);
      nextSpike = x + 3 + Math.floor(rand() * 7);
    } else {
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

/** torn outline of a closed path plus its rim, both as point lists in viewBox units */
function tornSamples(
  d: string,
  seed: number,
  designWidthPx: number,
  viewBoxWidth?: number,
): { paper: Array<[number, number]>; rim: Array<[number, number]> } {
  const props = new svgPathProperties(d);
  const total = props.getTotalLength();
  const scale = (viewBoxWidth ?? pathBboxWidth(props, total)) / designWidthPx; // units per px
  const n = Math.max(120, Math.round(total / scale)); // one sample per px
  const tear = fbm1d(
    seed,
    total,
    octaves([64, 32, 16, 8, 4]).map((o) => ({ ...o, period: o.period * scale })),
  );
  const raw: number[] = [];
  for (let i = 0; i < n; i++) raw.push(tear((i / n) * total));
  const off = normalise(raw, AMPLITUDE.torn * scale);
  const slow = fbm1d(seed + 5, total, [{ period: 64 * scale, amp: 1 }]);
  const paper: Array<[number, number]> = [];
  const rim: Array<[number, number]> = [];
  for (let i = 0; i < n; i++) {
    const l = (i / n) * total;
    const s = sampleAt(props, l);
    const gap = (1 + 2 * ((Math.max(-1, Math.min(1, slow(l))) + 1) / 2)) * scale; // 1–3 px
    paper.push([s.x + s.nx * off[i], s.y + s.ny * off[i]]);
    rim.push([s.x + s.nx * (off[i] - gap), s.y + s.ny * (off[i] - gap)]);
  }
  return { paper, rim };
}

const polyline = (pts: Array<[number, number]>) =>
  `${pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${fmt(x)} ${fmt(y)}`).join(' ')} Z`;

/**
 * Roughen a closed path. `cut`: straight scissor snips of 4–12 px with ±0.4 px kinks at the
 * ends (and a 1 px kink now and then). `torn`: fBm tear of AMPLITUDE.torn px peak-to-peak.
 * Both are scaled from px to viewBox units through designWidthPx.
 */
export function roughenPath(
  d: string,
  style: 'cut' | 'torn',
  seed: number,
  designWidthPx: number,
  viewBoxWidth?: number,
): string {
  if (style === 'torn') return polyline(tornSamples(d, seed, designWidthPx, viewBoxWidth).paper);

  const props = new svgPathProperties(d);
  const total = props.getTotalLength();
  const scale = (viewBoxWidth ?? pathBboxWidth(props, total)) / designWidthPx;
  const rand = mulberry32(seed * 17 + 5);
  const pts: Array<[number, number]> = [];
  let l = 0;
  let k = 0;
  while (l < total - 4 * scale) {
    const s = sampleAt(props, l);
    const kink = k % 7 === 6 ? 1 : 0.4;
    const off = (rand() * 2 - 1) * kink * scale;
    pts.push([s.x + s.nx * off, s.y + s.ny * off]);
    l += (4 + rand() * 8) * scale; // short snips: a curve becomes many small straight cuts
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

/** Everything CSS needs to know about the strips: the token sheet Layout imports. */
export function edgeTokensCss(): string {
  const lines = [
    `--edge-strip-width: ${STRIP_WIDTH}px;`,
    `--edge-tape-end: ${TAPE_END_PX}px;`,
    ...Object.entries(AMPLITUDE).map(([k, v]) => `--edge-${k}-amp: ${v}px;`),
    ...Object.entries(STRIP_DEPTH).map(([k, v]) => `--edge-${k}-depth: ${v}px;`),
  ];
  for (const style of ['torn', 'deckle', 'pinking', 'torn-rim', 'deckle-rim']) {
    for (const side of ['top', 'bottom']) {
      for (const v of [1, 2, 3]) {
        lines.push(`--edge-${style}-${side}-${v}: url('/edges/${style}-${side}-${v}.svg');`);
      }
    }
  }
  for (const side of ['left', 'right']) {
    for (const v of [1, 2, 3])
      lines.push(`--edge-tape-${side}-${v}: url('/edges/tape-${side}-${v}.svg');`);
  }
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

function writeAll(root: string): void {
  writeFileSync(join(root, 'src/styles/edges.generated.css'), edgeTokensCss());
  const edgesDir = join(root, 'public/edges');
  const shapesDir = join(root, 'src/assets/shapes');
  const outShapes = join(shapesDir, 'generated');
  mkdirSync(edgesDir, { recursive: true });
  mkdirSync(outShapes, { recursive: true });

  let strips = 0;
  for (const side of ['top', 'bottom'] as Side[]) {
    for (const variant of [1, 2, 3]) {
      const seed = 2027 + variant * 17 + (side === 'top' ? 0 : 500);
      for (const style of ['torn', 'deckle', 'pinking'] as StripStyle[]) {
        writeFileSync(
          join(edgesDir, `${style}-${side}-${variant}.svg`),
          generateStrip(style, side, seed),
        );
        strips++;
      }
      writeFileSync(
        join(edgesDir, `torn-rim-${side}-${variant}.svg`),
        generateRimStrip(side, seed),
      );
      writeFileSync(
        join(edgesDir, `deckle-rim-${side}-${variant}.svg`),
        generateDeckleRimStrip(side, seed),
      );
      strips += 2;
    }
  }
  for (const variant of [1, 2, 3]) {
    const seed = 2027 + variant * 17;
    writeFileSync(join(edgesDir, `tape-left-${variant}.svg`), generateTapeEnd('left', seed));
    writeFileSync(join(edgesDir, `tape-right-${variant}.svg`), generateTapeEnd('right', seed));
    strips += 2;
  }
  console.log(`wrote ${strips} strips to ${edgesDir}`);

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
    writeFileSync(
      join(outShapes, `${name}.cut.svg`),
      shapeSvg(shape, padCut, roughenPath(shape.d, 'cut', seed, designWidth, shape.w)),
    );
    const torn = tornSamples(shape.d, seed + 1, designWidth, shape.w);
    writeFileSync(
      join(outShapes, `${name}.torn.svg`),
      shapeSvg(shape, padTorn, polyline(torn.paper)),
    );
    writeFileSync(
      join(outShapes, `${name}.torn-rim.svg`),
      shapeSvg(shape, padTorn, polyline(torn.rim)),
    );
  }
  console.log(`wrote ${shapes.length * 3} shape outlines to ${outShapes}`);
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) writeAll(resolve(fileURLToPath(import.meta.url), '../..'));
