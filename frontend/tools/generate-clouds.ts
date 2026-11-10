/**
 * The hero's clouds (review P11: more shapes, the old lumpy one went). Each is cut the way a child
 * cuts a cloud: scissors around a row of round bumps, then back along the bottom in smaller, shallow
 * ones (the owner, 2026-11-10: a straight bottom looked cut off). The outline is the upper edge of
 * the bumps, arc by arc, closed by the scallops underneath; generate-edges then roughens it like
 * every other hero shape.
 *
 * Usage: tsx tools/generate-clouds.ts src/assets/shapes
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** a bump: the centre and the radius of its circle, in the shape's own units */
export interface Bump {
  x: number;
  y: number;
  r: number;
}

export interface CloudDesign {
  /** the line the underside hangs from: the end bumps meet it, the scallops dip below it */
  base: number;
  /** left to right; each overlaps the next, the first and the last reach below the base */
  bumps: Bump[];
  /** the scallops underneath, left to right, as shares of the width: uneven, as scissors go */
  under: number[];
}

/** how deep a scallop dips, as a share of its width: far flatter than the bumps on top */
export const UNDER_DEPTH = 0.15;

export const CLOUD_NAMES = ['cloud', 'cloud-long', 'cloud-tall', 'cloud-puff'] as const;
export type CloudName = (typeof CLOUD_NAMES)[number];

export const CLOUD_DESIGNS: Record<CloudName, CloudDesign> = {
  // a fair-weather cumulus: one big bump a little off the middle, smaller ones down both sides
  cloud: {
    base: 250,
    bumps: [
      { x: 120, y: 200, r: 58 },
      { x: 210, y: 150, r: 75 },
      { x: 320, y: 130, r: 95 },
      { x: 430, y: 165, r: 70 },
      { x: 505, y: 205, r: 52 },
    ],
    under: [1.2, 0.9, 1.4, 1, 1.1],
  },
  // a long low bank: many small bumps of nearly one height
  'cloud-long': {
    base: 200,
    bumps: [
      { x: 75, y: 172, r: 40 },
      { x: 140, y: 150, r: 48 },
      { x: 225, y: 140, r: 55 },
      { x: 315, y: 145, r: 52 },
      { x: 400, y: 150, r: 48 },
      { x: 475, y: 160, r: 42 },
      { x: 530, y: 176, r: 36 },
    ],
    under: [1, 1.3, 0.9, 1.2, 1, 1.1],
  },
  // a towering one: the bumps climb to a high crown
  'cloud-tall': {
    base: 300,
    bumps: [
      { x: 110, y: 255, r: 52 },
      { x: 185, y: 200, r: 70 },
      { x: 265, y: 140, r: 95 },
      { x: 350, y: 195, r: 72 },
      { x: 415, y: 250, r: 55 },
    ],
    under: [1, 1.3, 0.9, 1.1],
  },
  // a small puff of three bumps
  'cloud-puff': {
    base: 160,
    bumps: [
      { x: 80, y: 130, r: 40 },
      { x: 150, y: 100, r: 58 },
      { x: 220, y: 128, r: 42 },
    ],
    under: [1, 1.2, 0.9],
  },
};

type Point = [number, number];

/** where two overlapping circles cross, the upper of the two points (y grows downwards) */
export function upperCrossing(a: Bump, b: Bump): Point {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d = Math.hypot(dx, dy);
  if (d >= a.r + b.r || d <= Math.abs(a.r - b.r)) {
    throw new Error(`bumps at ${a.x} and ${b.x} do not overlap: the cloud would fall apart`);
  }
  const along = (a.r * a.r - b.r * b.r + d * d) / (2 * d);
  const half = Math.sqrt(a.r * a.r - along * along);
  const mx = a.x + (along * dx) / d;
  const my = a.y + (along * dy) / d;
  const p: Point = [mx + (half * dy) / d, my - (half * dx) / d];
  const q: Point = [mx - (half * dy) / d, my + (half * dx) / d];
  return p[1] <= q[1] ? p : q;
}

/** where a bump meets the base, on its outer side */
function onBase(bump: Bump, base: number, side: -1 | 1): Point {
  const below = base - bump.y;
  if (below <= 0 || below >= bump.r) {
    throw new Error(`the bump at ${bump.x} must reach below the base at ${base}`);
  }
  return [bump.x + side * Math.sqrt(bump.r * bump.r - below * below), base];
}

const fmt = (n: number) => (Math.round(n * 100) / 100).toString();

/** clockwise on screen around the bump, from one point to the next */
function arc(bump: Bump, from: Point, to: Point): string {
  const a0 = Math.atan2(from[1] - bump.y, from[0] - bump.x);
  const a1 = Math.atan2(to[1] - bump.y, to[0] - bump.x);
  const span = (((a1 - a0) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  // near a half circle a rounded end point may pick the arc on the other side of the chord
  if (Math.abs(span - Math.PI) < 0.08) {
    throw new Error(`the arc over the bump at ${bump.x} is nearly a half circle: move a bump`);
  }
  const large = span > Math.PI ? 1 : 0;
  return `A${fmt(bump.r)} ${fmt(bump.r)} 0 ${large} 1 ${fmt(to[0])} ${fmt(to[1])}`;
}

/**
 * the scallops, right to left from the end of the top back to its start: each a shallow arc
 * dipping below the base, clockwise on screen like the top
 */
function underside(start: Point, end: Point, under: number[]): string {
  const total = under.reduce((sum, share) => sum + share, 0);
  let x = end[0];
  return under
    .toReversed()
    .map((share, i) => {
      const chord = ((end[0] - start[0]) * share) / total;
      x = i === under.length - 1 ? start[0] : x - chord;
      const depth = chord * UNDER_DEPTH;
      const r = (chord * chord) / 4 / (2 * depth) + depth / 2;
      return `A${fmt(r)} ${fmt(r)} 0 0 1 ${fmt(x)} ${fmt(start[1])}`;
    })
    .join(' ');
}

/** the outline: up and over every bump, then back along the scallops underneath */
export function cloudPath({ base, bumps, under }: CloudDesign): string {
  const start = onBase(bumps[0], base, -1);
  const end = onBase(bumps.at(-1)!, base, 1);
  const turns = bumps.slice(0, -1).map((bump, i) => upperCrossing(bump, bumps[i + 1]));
  const stops = [...turns, end];
  let from = start;
  const arcs = bumps.map((bump, i) => {
    const step = arc(bump, from, stops[i]);
    from = stops[i];
    return step;
  });
  return `M${fmt(start[0])} ${fmt(start[1])} ${arcs.join(' ')} ${underside(start, end, under)} Z`;
}

/** the box around the outline, with a margin for the scissors */
export function cloudBox(
  { base, bumps, under }: CloudDesign,
  margin = 10,
): [number, number, number, number] {
  // the end bumps sit above the base, so the scissors go round their widest point
  const left = bumps[0].x - bumps[0].r;
  const right = bumps.at(-1)!.x + bumps.at(-1)!.r;
  const top = Math.min(...bumps.map((b) => b.y - b.r));
  // the widest scallop dips deepest
  const width = onBase(bumps.at(-1)!, base, 1)[0] - onBase(bumps[0], base, -1)[0];
  const deepest = ((width * Math.max(...under)) / under.reduce((a, b) => a + b, 0)) * UNDER_DEPTH;
  const x = Math.floor(left - margin);
  const y = Math.floor(top - margin);
  return [x, y, Math.ceil(right + margin) - x, Math.ceil(base + deepest + margin) - y];
}

export function cloudSvg(design: CloudDesign): string {
  const box = cloudBox(design).join(' ');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" preserveAspectRatio="xMidYMid meet">\n  <path d="${cloudPath(design)}" />\n</svg>\n`;
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const dir = process.argv[2] ?? 'src/assets/shapes';
  for (const name of CLOUD_NAMES)
    writeFileSync(join(dir, `${name}.svg`), cloudSvg(CLOUD_DESIGNS[name]));
  console.log(`wrote ${CLOUD_NAMES.length} clouds to ${dir}`);
}
