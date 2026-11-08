/**
 * Build-time edge generator (DESIGN.md § Paper & Texture → Okraje).
 * - Seamless repeat-x strips for torn / deckle / pinking edges of sheets (public/edges/).
 * - Roughened hero shapes: every src/assets/shapes/*.svg becomes <name>.cut.svg and
 *   <name>.torn.svg in src/assets/shapes/generated/.
 * Everything is deterministic from a seed, so output is committed and diffable.
 *
 * Usage: tsx tools/generate-edges.ts
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { svgPathProperties } from 'svg-path-properties';
import { valueNoise1d } from './lib/noise';

export type EdgeStyle = 'cut' | 'torn' | 'deckle' | 'pinking';
export type StripStyle = Exclude<EdgeStyle, 'cut'>;
export type Side = 'top' | 'bottom';

/** amplitudes in px, from DESIGN.md tokens --edge-*-amp */
export const AMPLITUDE: Record<Exclude<EdgeStyle, 'pinking'>, number> = {
  cut: 1.5,
  torn: 4,
  deckle: 2.5,
};

const STRIP_WIDTH = 640;
const STRIP_DEPTH = 24;
const STEP = 2;
const fmt = (n: number) => (Math.round(n * 100) / 100).toString();

/**
 * y per x sample across the strip (x = 0, STEP, …, width inclusive), inside [0, depth].
 * Periodic by construction: sines with integer wave counts plus periodic value noise.
 */
export function stripProfile(
  style: StripStyle,
  seed: number,
  width = STRIP_WIDTH,
  depth = STRIP_DEPTH,
): number[] {
  const n = width / STEP;
  const ys: number[] = [];
  const mid = depth / 2;
  if (style === 'pinking') {
    const period = 16;
    for (let i = 0; i <= n; i++) {
      const x = i * STEP;
      const phase = (x % period) / period;
      const tri = phase < 0.5 ? phase * 2 : 2 - phase * 2; // 0..1..0
      ys.push(mid + (tri - 0.5) * depth * 0.8);
    }
    return ys;
  }
  const coarseWaves = style === 'torn' ? 6 : 5;
  const coarseAmp = style === 'torn' ? depth * 0.3 : depth * 0.22;
  const jagPeriod = style === 'torn' ? 160 : 40; // lattice points across the strip
  const jagAmp = style === 'torn' ? depth * 0.2 : depth * 0.06;
  const jag = valueNoise1d(seed, jagPeriod);
  const phase = (seed * 0.731) % 1;
  for (let i = 0; i <= n; i++) {
    const t = i / n; // 0..1 across the strip
    const coarse =
      Math.sin(2 * Math.PI * (coarseWaves * t + phase)) * 0.6 +
      Math.sin(2 * Math.PI * (coarseWaves * 2 * t + phase * 3)) * 0.4;
    let y = mid + coarse * coarseAmp + jag(t * jagPeriod) * jagAmp;
    y = Math.min(depth - 0.5, Math.max(0.5, y));
    ys.push(y);
  }
  ys[n] = ys[0]; // exact seam
  return ys;
}

/** Black-filled SVG usable as a CSS mask tile (repeat-x). */
export function generateStrip(
  style: StripStyle,
  side: Side,
  seed: number,
  width = STRIP_WIDTH,
  depth = STRIP_DEPTH,
): string {
  const ys = stripProfile(style, seed, width, depth);
  const pts = ys.map((y, i) => [i * STEP, side === 'top' ? y : depth - y] as const);
  let d: string;
  if (side === 'top') {
    // paper exists below the jagged line
    d = `M${fmt(pts[0][0])} ${fmt(pts[0][1])} ${pts
      .slice(1)
      .map(([x, y]) => `L${fmt(x)} ${fmt(y)}`)
      .join(' ')} L${width} ${depth} L0 ${depth} Z`;
  } else {
    // paper exists above the jagged line
    d = `M0 0 L${width} 0 ${[...pts]
      .reverse()
      .map(([x, y]) => `L${fmt(x)} ${fmt(y)}`)
      .join(' ')} Z`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${depth}" preserveAspectRatio="none"><path fill="#000" d="${d}"/></svg>\n`;
}

/** Resample a closed path every STEP px and push each point along its normal by seeded noise. */
export function roughenPath(d: string, style: Exclude<EdgeStyle, 'pinking'>, seed: number): string {
  const props = new svgPathProperties(d);
  const total = props.getTotalLength();
  const n = Math.max(100, Math.round(total / STEP));
  const amp = AMPLITUDE[style];
  const coarsePeriod = style === 'cut' ? 12 : style === 'torn' ? 24 : 16;
  const finePeriod = style === 'cut' ? 90 : style === 'torn' ? 400 : 160;
  const fineShare = style === 'cut' ? 0.2 : style === 'torn' ? 0.45 : 0.3;
  const coarse = valueNoise1d(seed, coarsePeriod);
  const fine = valueNoise1d(seed + 101, finePeriod);
  const parts: string[] = [];
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const l = t * total;
    const p = props.getPointAtLength(l);
    const tan = props.getTangentAtLength(l);
    const nx = -tan.y;
    const ny = tan.x;
    const off =
      amp * ((1 - fineShare) * coarse(t * coarsePeriod) + fineShare * fine(t * finePeriod));
    parts.push(`${i === 0 ? 'M' : 'L'}${fmt(p.x + nx * off)} ${fmt(p.y + ny * off)}`);
  }
  return `${parts.join(' ')} Z`;
}

function roughenSvg(svg: string, style: 'cut' | 'torn', seed: number): string {
  const viewBox = svg.match(/viewBox="([^"]+)"/)?.[1];
  const d = svg.match(/d="([^"]+)"/)?.[1];
  if (!viewBox || !d) throw new Error('shape svg needs viewBox and a single path d');
  const [x, y, w, h] = viewBox.split(/\s+/).map(Number);
  const pad = Math.ceil(AMPLITUDE[style] * 2);
  const vb = `${x - pad} ${y - pad} ${w + 2 * pad} ${h + 2 * pad}`;
  const rough = roughenPath(d.replace(/\s+/g, ' ').trim(), style, seed);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" preserveAspectRatio="xMidYMid meet"><path fill="#000" d="${rough}"/></svg>\n`;
}

function writeAll(root: string): void {
  const edgesDir = join(root, 'public/edges');
  const shapesDir = join(root, 'src/assets/shapes');
  const outShapes = join(shapesDir, 'generated');
  mkdirSync(edgesDir, { recursive: true });
  mkdirSync(outShapes, { recursive: true });

  for (const style of ['torn', 'deckle', 'pinking'] as StripStyle[]) {
    for (const side of ['top', 'bottom'] as Side[]) {
      for (const variant of [1, 2, 3]) {
        const seed = 2027 + variant * 17 + (side === 'top' ? 0 : 500);
        writeFileSync(
          join(edgesDir, `${style}-${side}-${variant}.svg`),
          generateStrip(style, side, seed),
        );
      }
    }
  }
  console.log(`wrote 18 strips to ${edgesDir}`);

  const shapes = readdirSync(shapesDir).filter((f) => f.endsWith('.svg'));
  for (const file of shapes) {
    const name = basename(file, '.svg');
    const svg = readFileSync(join(shapesDir, file), 'utf8');
    const seed = [...name].reduce((s, c) => s * 31 + c.charCodeAt(0), 7) >>> 0;
    writeFileSync(join(outShapes, `${name}.cut.svg`), roughenSvg(svg, 'cut', seed));
    writeFileSync(join(outShapes, `${name}.torn.svg`), roughenSvg(svg, 'torn', seed + 1));
  }
  console.log(`wrote ${shapes.length * 2} roughened shapes to ${outShapes}`);
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) writeAll(resolve(fileURLToPath(import.meta.url), '../..'));
