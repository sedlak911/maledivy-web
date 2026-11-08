/**
 * Closed outlines of a binary mask: marching squares over pixel centres, Douglas–Peucker
 * simplification and SVG path output. Coordinates are in pixels with a pixel's area spanning
 * [x, x + 1], so a straight mask edge lands exactly on the pixel boundary. Outside the image
 * counts as background, so a shape touching the border still closes.
 */
import type { Mask } from './raster';

export type Pt = [number, number];

/**
 * Outgoing segments per cell case, as [from, to] edge midpoints (T, R, B, L). The foreground stays
 * on the walker's visual left, so outer contours run counter-clockwise on screen and holes the
 * other way. Saddles keep the two corners apart (4-connectivity, like labelComponents).
 */
const SEGMENTS: ReadonlyArray<ReadonlyArray<readonly [number, number]>> = (() => {
  const [T, R, B, L] = [0, 1, 2, 3];
  return [
    [],
    [[L, T]],
    [[T, R]],
    [[L, R]],
    [[R, B]],
    [
      [L, T],
      [R, B],
    ],
    [[T, B]],
    [[L, B]],
    [[B, L]],
    [[B, T]],
    [
      [T, R],
      [B, L],
    ],
    [[B, R]],
    [[R, L]],
    [[R, T]],
    [[T, L]],
    [],
  ];
})();

/** Every closed contour of the mask, outer and inner. */
export function marchingSquares(m: Mask): Pt[][] {
  const { data, width, height } = m;
  const at = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < width && y < height ? data[y * width + x] : 0;
  // edge midpoints sit on half-pixel coordinates (a pixel's centre is x + ½): doubled they are
  // exact integers for the key
  const stride = 2 * width + 8;
  const key = (x2: number, y2: number) => (y2 + 2) * stride + x2 + 2;
  const next = new Map<number, number>();
  for (let y = -1; y < height; y++) {
    for (let x = -1; x < width; x++) {
      const code =
        (at(x, y) ? 1 : 0) +
        (at(x + 1, y) ? 2 : 0) +
        (at(x + 1, y + 1) ? 4 : 0) +
        (at(x, y + 1) ? 8 : 0);
      for (const [from, to] of SEGMENTS[code]) {
        const mid = (edge: number): [number, number] => {
          const X = 2 * x;
          const Y = 2 * y;
          if (edge === 0) return [X + 2, Y + 1];
          if (edge === 1) return [X + 3, Y + 2];
          if (edge === 2) return [X + 2, Y + 3];
          return [X + 1, Y + 2];
        };
        const [ax, ay] = mid(from);
        const [bx, by] = mid(to);
        next.set(key(ax, ay), key(bx, by));
      }
    }
  }
  const contours: Pt[][] = [];
  for (const start of next.keys()) {
    if (!next.has(start)) continue;
    const contour: Pt[] = [];
    let k = start;
    while (next.has(k)) {
      const raw = k;
      const y2 = Math.floor(raw / stride) - 2;
      const x2 = raw - (y2 + 2) * stride - 2;
      contour.push([x2 / 2, y2 / 2]);
      const following = next.get(k)!;
      next.delete(k);
      k = following;
    }
    contours.push(contour);
  }
  return contours;
}

/** Signed shoelace area. */
export function polygonArea(p: Pt[]): number {
  let sum = 0;
  for (let i = 0; i < p.length; i++) {
    const [x0, y0] = p[i];
    const [x1, y1] = p[(i + 1) % p.length];
    sum += x0 * y1 - x1 * y0;
  }
  return sum / 2;
}

export function largestOutline(m: Mask): Pt[] {
  let best: Pt[] = [];
  let bestArea = -1;
  for (const c of marchingSquares(m)) {
    const a = Math.abs(polygonArea(c));
    if (a > bestArea) {
      bestArea = a;
      best = c;
    }
  }
  return best;
}

function simplifyRun(p: Pt[], from: number, to: number, epsilon: number, keep: Uint8Array): void {
  const stack: Array<[number, number]> = [[from, to]];
  while (stack.length > 0) {
    const [a, b] = stack.pop()!;
    if (b <= a + 1) continue;
    const [ax, ay] = p[a];
    const [bx, by] = p[b % p.length];
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    let worst = -1;
    let worstAt = -1;
    for (let i = a + 1; i < b; i++) {
      const [x, y] = p[i];
      const dist = Math.abs(dy * (x - ax) - dx * (y - ay)) / len;
      if (dist > worst) {
        worst = dist;
        worstAt = i;
      }
    }
    if (worst > epsilon) {
      keep[worstAt] = 1;
      stack.push([a, worstAt], [worstAt, b]);
    }
  }
}

/** Douglas–Peucker for a closed polygon: split at the point farthest from the first, simplify both runs. */
export function douglasPeucker(p: Pt[], epsilon: number): Pt[] {
  if (p.length < 4) return p.slice();
  const [x0, y0] = p[0];
  let far = 1;
  let farDist = -1;
  for (let i = 1; i < p.length; i++) {
    const d = Math.hypot(p[i][0] - x0, p[i][1] - y0);
    if (d > farDist) {
      farDist = d;
      far = i;
    }
  }
  const keep = new Uint8Array(p.length);
  keep[0] = 1;
  keep[far] = 1;
  simplifyRun(p, 0, far, epsilon, keep);
  simplifyRun(p, far, p.length, epsilon, keep);
  return p.filter((_, i) => keep[i]);
}

/**
 * Replace the vertices above mid-height between two x positions by their upper convex hull: the
 * valleys of a top edge are bridged, a shape only ever grows, the rest of the outline stays.
 */
export function flattenTopRun(p: Pt[], fromX: number, toX: number): Pt[] {
  const ys = p.map(([, y]) => y);
  const mid = (Math.min(...ys) + Math.max(...ys)) / 2;
  const onTop = ([x, y]: Pt) => x >= fromX && x <= toX && y < mid;
  const start = p.findIndex((pt, i) => onTop(pt) && !onTop(p[(i - 1 + p.length) % p.length]));
  if (start < 0) return p;
  const ring = [...p.slice(start), ...p.slice(0, start)];
  const end = ring.findIndex((pt) => !onTop(pt));
  if (end < 0) return p;
  const run = ring.slice(0, end);
  // monotone chain over x; y grows downward, so a point below the line of its neighbours goes
  const hull: Pt[] = [];
  for (const pt of [...run].sort((a, b) => a[0] - b[0])) {
    while (hull.length >= 2) {
      const [ox, oy] = hull[hull.length - 2];
      const [mx, my] = hull[hull.length - 1];
      if ((mx - ox) * (pt[1] - oy) - (my - oy) * (pt[0] - ox) > 0) break;
      hull.pop();
    }
    hull.push(pt);
  }
  if (run[0][0] > run[run.length - 1][0]) hull.reverse();
  return [...hull, ...ring.slice(end)];
}

/** `M x y L x y … Z`, with coordinates multiplied by `scale` and rounded to `decimals`. */
export function toPathD(p: Pt[], scale = 1, decimals = 2): string {
  const f = 10 ** decimals;
  const fmt = (n: number) => (Math.round(n * scale * f) / f).toString();
  return `${p.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${fmt(x)} ${fmt(y)}`).join(' ')} Z`;
}
