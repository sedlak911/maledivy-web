/**
 * Paths of paper pieces: a drawing is written once in a box of its own and laid anywhere, larger,
 * smaller or mirrored (lib/motifs.ts, lib/scenes.ts). Read, moved and measured at build time only.
 */
export interface Segment {
  code: 'M' | 'L' | 'C' | 'Q' | 'A' | 'Z';
  /** absolute numbers, as the path syntax orders them */
  n: number[];
}

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

const COUNT: Record<string, number> = {
  M: 2,
  L: 2,
  H: 1,
  V: 1,
  C: 6,
  S: 4,
  Q: 4,
  T: 2,
  A: 7,
  Z: 0,
};

/** a path as absolute segments; H, V, S and T become the plain command they stand for */
export function parsePath(d: string): Segment[] {
  const out: Segment[] = [];
  let [x, y, startX, startY] = [0, 0, 0, 0];
  let control: [number, number] | undefined;
  let last = '';
  for (const [, letter, rest] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    const upper = letter!.toUpperCase();
    const relative = letter !== upper;
    const size = COUNT[upper];
    if (size === undefined) throw new Error(`cut-path: unknown command "${letter}" in ${d}`);
    const numbers = (rest!.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? []).map(Number);
    if (size === 0) {
      out.push({ code: 'Z', n: [] });
      [x, y] = [startX, startY];
      last = upper;
      continue;
    }
    if (!numbers.length || numbers.length % size) {
      throw new Error(`cut-path: "${letter}${rest}" has the wrong count of numbers`);
    }
    for (let i = 0; i < numbers.length; i += size) {
      const n = numbers.slice(i, i + size);
      const [dx, dy] = relative ? [x, y] : [0, 0];
      const abs = (list: number[]) => list.map((value, k) => value + (k % 2 ? dy : dx));
      const mirrored = (of: string): [number, number] =>
        control && of.includes(last) ? [2 * x - control[0], 2 * y - control[1]] : [x, y];
      let seg: Segment;
      let nextControl: [number, number] | undefined;
      if (upper === 'H') seg = { code: 'L', n: [n[0]! + dx, y] };
      else if (upper === 'V') seg = { code: 'L', n: [x, n[0]! + dy] };
      else if (upper === 'A') seg = { code: 'A', n: [...n.slice(0, 5), n[5]! + dx, n[6]! + dy] };
      else if (upper === 'S') seg = { code: 'C', n: [...mirrored('CS'), ...abs(n)] };
      else if (upper === 'T') {
        nextControl = mirrored('QT');
        seg = { code: 'Q', n: [...nextControl, ...abs(n)] };
      } else seg = { code: (upper === 'M' && i > 0 ? 'L' : upper) as Segment['code'], n: abs(n) };
      if (seg.code === 'C') nextControl = [seg.n[2]!, seg.n[3]!];
      if (seg.code === 'Q') nextControl = [seg.n[0]!, seg.n[1]!];
      [x, y] = seg.n.slice(-2) as [number, number];
      if (seg.code === 'M') [startX, startY] = [x, y];
      control = nextControl;
      last = upper;
      out.push(seg);
    }
  }
  return out;
}

const round = (value: number) => Number(value.toFixed(1));

/**
 * The path moved to (x, y), scaled and, when asked, mirrored left to right round x. It lands on a
 * whole unit, so two copies of one size differ in where they begin and in nothing else: written as
 * steps (pathCut) they are the same text, and gzip keeps one tree of a wood.
 */
export function movePath(d: string, left: number, top: number, scale = 1, flip = false): string {
  const [x, y] = [Math.round(left), Math.round(top)];
  const sx = flip ? -scale : scale;
  const h = (v: number) => round(x + round(v * sx));
  const w = (v: number) => round(y + round(v * scale));
  return parsePath(d)
    .map(({ code, n }) => {
      if (code === 'A') {
        const [rx, ry, turn, large, sweep, ex, ey] = n as [
          number,
          number,
          number,
          number,
          number,
          number,
          number,
        ];
        return `A${round(rx * scale)} ${round(ry * scale)} ${flip ? -turn : turn} ${large} ${flip ? 1 - sweep : sweep} ${h(ex)} ${w(ey)}`;
      }
      return code + n.map((v, i) => (i % 2 ? w(v) : h(v))).join(' ');
    })
    .join('');
}

/** points of an arc between its ends (SVG 2, appendix B.2.4) */
export function arcPoints(x0: number, y0: number, n: number[], steps = 16): [number, number][] {
  const [rx0, ry0, turn, large, sweep, x1, y1] = n as [
    number,
    number,
    number,
    number,
    number,
    number,
    number,
  ];
  const phi = (turn * Math.PI) / 180;
  const [cos, sin] = [Math.cos(phi), Math.sin(phi)];
  const px = (cos * (x0 - x1)) / 2 + (sin * (y0 - y1)) / 2;
  const py = (-sin * (x0 - x1)) / 2 + (cos * (y0 - y1)) / 2;
  const grow = Math.sqrt(Math.max(1, (px / rx0) ** 2 + (py / ry0) ** 2));
  const [rx, ry] = [rx0 * grow, ry0 * grow];
  const under = (rx * py) ** 2 + (ry * px) ** 2;
  const k =
    (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, ((rx * ry) ** 2 - under) / (under || 1)));
  const [cxp, cyp] = [(k * rx * py) / ry, (-k * ry * px) / rx];
  const cx = cos * cxp - sin * cyp + (x0 + x1) / 2;
  const cy = sin * cxp + cos * cyp + (y0 + y1) / 2;
  const from = Math.atan2((py - cyp) / ry, (px - cxp) / rx);
  let by = Math.atan2((-py - cyp) / ry, (-px - cxp) / rx) - from;
  if (sweep && by < 0) by += 2 * Math.PI;
  if (!sweep && by > 0) by -= 2 * Math.PI;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = from + (by * i) / steps;
    return [
      cx + rx * Math.cos(t) * cos - ry * Math.sin(t) * sin,
      cy + rx * Math.cos(t) * sin + ry * Math.sin(t) * cos,
    ];
  });
}

/** the box a path fills, in whole numbers and never smaller than the path */
export function pathBox(d: string): Box {
  const xs: number[] = [];
  const ys: number[] = [];
  let [x, y] = [0, 0];
  const add = (px: number, py: number) => {
    xs.push(px);
    ys.push(py);
  };
  for (const { code, n } of parsePath(d)) {
    if (code === 'Z') continue;
    if (code === 'A') for (const [px, py] of arcPoints(x, y, n)) add(px, py);
    // on a curve: enough points of it, so a control point far out does not widen the box
    else if (code === 'C' || code === 'Q') {
      const p = code === 'C' ? [x, y, ...n] : [x, y, ...n];
      for (let i = 0; i <= 16; i++) {
        const [t, u] = [i / 16, 1 - i / 16];
        const w =
          code === 'C' ? [u ** 3, 3 * u * u * t, 3 * u * t * t, t ** 3] : [u * u, 2 * u * t, t * t];
        add(
          w.reduce((sum, weight, k) => sum + weight * p[2 * k]!, 0),
          w.reduce((sum, weight, k) => sum + weight * p[2 * k + 1]!, 0),
        );
      }
    } else add(n[0]!, n[1]!);
    [x, y] = n.slice(-2) as [number, number];
  }
  const left = Math.floor(Math.min(...xs) - 0.01);
  const top = Math.floor(Math.min(...ys) - 0.01);
  return {
    x: left,
    y: top,
    width: Math.ceil(Math.max(...xs) + 0.01) - left,
    height: Math.ceil(Math.max(...ys) + 0.01) - top,
  };
}

/** a whole circle, drawn so that a second one inside it can be a hole (evenodd) */
export const disc = (cx: number, cy: number, r: number) =>
  `M${round(cx - r)} ${round(cy)}a${round(r)} ${round(r)} 0 1 0 ${round(2 * r)} 0a${round(r)} ${round(r)} 0 1 0 ${round(-2 * r)} 0Z`;

/** a path in its own box as the mask Paper cuts its colour by */
export function pathCut(d: string, box: Box, evenodd = false): string {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${box.x} ${box.y} ${box.width} ${box.height}' preserveAspectRatio='none'><path${evenodd ? " fill-rule='evenodd'" : ''} d='${steps(d)}'/></svg>`;
  return `data:image/svg+xml,${svg.replaceAll('<', '%3C').replaceAll('>', '%3E')}`;
}

/** the path in steps from point to point, each piece from its own absolute beginning */
export function steps(d: string): string {
  let [x, y, startX, startY] = [0, 0, 0, 0];
  const text = (values: number[]) =>
    values
      .map((v) => String(round(v)).replace(/^(-?)0\./, '$1.'))
      .join(' ')
      .replaceAll(' -', '-');
  return parsePath(d)
    .map(({ code, n }) => {
      if (code === 'Z') {
        [x, y] = [startX, startY];
        return 'z';
      }
      const [fromX, fromY] = [x, y];
      [x, y] = n.slice(-2) as [number, number];
      if (code === 'M') {
        [startX, startY] = [x, y];
        return `M${text(n)}`;
      }
      if (code === 'A') return `a${text([...n.slice(0, 5), x - fromX, y - fromY])}`;
      return code.toLowerCase() + text(n.map((v, i) => v - (i % 2 ? fromY : fromX)));
    })
    .join('');
}
