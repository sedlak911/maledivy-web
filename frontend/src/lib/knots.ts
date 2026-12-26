/**
 * The three knots the camp trains (content/kokosy.json, /kokosy/), drawn step by step as a rope laid
 * over itself. A rope is one path of cubic curves; what lies over what is the order its runs are
 * laid in, each a stretch of the rope in % of its length. The tests read the crossings back and hold
 * them to the real knots: a drawing that crosses the wrong way would teach a knot that slips.
 */
export type Rope = 'a' | 'b' | 'c';

export interface Run {
  rope: Rope;
  /** where on the rope it begins and ends, in % of its length */
  from: number;
  to: number;
}

export interface KnotStep {
  width: number;
  height: number;
  ropes: Partial<Record<Rope, string>>;
  /** bottom first */
  runs: Run[];
  /** the ends that are held in hand, each bound with thread: where on its rope the end is, 0 or 100 */
  free: Partial<Record<Rope, 0 | 100>>;
  /** a pole the rope goes round: its top edge and how thick it is */
  pole?: { y: number; thick: number };
}

const run = (rope: Rope, from = 0, to = 100): Run => ({ rope, from, to });

/** the standing rope down into the loop, the loop closing over it, and the large eye under it */
const EYE =
  'M112 0C112 40 112 80 112 118C112 152 64 154 62 118C60 88 84 80 108 86C140 94 164 130 164 180C164 240 134 264 102 264C66 264 44 236 46 196';

export const KNOTS = {
  /** a reef knot: two ropes, right over left and then left over right */
  ambulak: [
    {
      width: 240,
      height: 130,
      ropes: {
        a: 'M0 104C45 104 55 48 85 48C112 48 128 88 155 88C182 88 190 42 222 20',
        b: 'M240 104C195 104 185 48 155 48C128 48 112 88 85 88C58 88 50 42 18 20',
      },
      runs: [run('b'), run('a'), run('b', 38, 65)],
      free: { a: 100, b: 100 },
    },
    {
      width: 240,
      height: 130,
      ropes: {
        a: 'M22 51C38 51 54 51 70 51C95 51 110 26 140 26C170 26 176 46 176 65C176 84 170 104 140 104C110 104 95 79 70 79C50 79 30 79 0 79',
        b: 'M218 51C202 51 186 51 170 51C145 51 130 26 100 26C70 26 64 46 64 65C64 84 70 104 100 104C130 104 145 79 170 79C190 79 210 79 240 79',
      },
      runs: [run('b'), run('a'), run('b', 18, 35), run('b', 59.5, 75.5)],
      free: { a: 0, b: 0 },
    },
  ],
  /** a bowline, in the three steps of the camp's card */
  dracak: [
    {
      width: 200,
      height: 280,
      ropes: { a: `${EYE}C46 184 47 178 48 168` },
      runs: [run('a', 0, 30), run('a', 28, 100)],
      free: { a: 100 },
    },
    {
      width: 200,
      height: 280,
      ropes: { a: `${EYE}C48 170 80 160 82 124C84 90 84 64 100 48C112 38 130 36 150 30` },
      runs: [
        run('a', 72, 85),
        run('a', 91.5, 100),
        run('a', 0, 27),
        run('a', 25, 74),
        run('a', 84, 92.5),
      ],
      free: { a: 100 },
    },
    {
      width: 200,
      height: 280,
      ropes: {
        a: `${EYE}C48 170 78 160 80 124C82 90 78 58 100 42C116 32 134 40 130 54C126 70 100 66 99 96C98 124 100 150 108 186`,
      },
      runs: [
        run('a', 62, 73),
        run('a', 78.5, 84.5),
        run('a', 92.5, 100),
        run('a', 0, 23),
        run('a', 21, 64),
        run('a', 72, 79.5),
        run('a', 83.5, 93.5),
      ],
      free: { a: 100 },
    },
  ],
  /** a clove hitch round a pole; each run in front of it is a rope here, what is behind is not seen */
  lodak: [
    {
      width: 200,
      height: 160,
      pole: { y: 52, thick: 46 },
      ropes: {
        a: 'M128 160C128 130 128 90 128 48',
        b: 'M160 104C130 88 90 66 58 30C54 25 50 19 48 13',
      },
      runs: [run('a'), run('b')],
      free: { b: 100 },
    },
    {
      width: 200,
      height: 160,
      pole: { y: 52, thick: 46 },
      ropes: {
        a: 'M128 160C128 130 128 90 128 48',
        c: 'M92 102C92 80 92 40 92 14',
        b: 'M160 104C130 88 90 66 60 47',
      },
      runs: [run('a'), run('c'), run('b')],
      free: { c: 100 },
    },
  ],
} as const satisfies Record<string, readonly KnotStep[]>;
export type KnotName = keyof typeof KNOTS;

type Point = readonly [number, number];
type Curve = readonly [Point, Point, Point, Point];
const STEPS = 200;

const mix = (p: Point, q: Point, t: number): Point => [
  p[0] + (q[0] - p[0]) * t,
  p[1] + (q[1] - p[1]) * t,
];

/** a curve cut in two at t (de Casteljau) */
function cut([p, q, r, s]: Curve, t: number): [Curve, Curve] {
  const [a, b, c] = [mix(p, q, t), mix(q, r, t), mix(r, s, t)];
  const [d, e] = [mix(a, b, t), mix(b, c, t)];
  const f = mix(d, e, t);
  return [
    [p, a, d, f],
    [f, e, c, s],
  ];
}

/** `M x y C …`: absolute cubic curves alone, which is how the ropes above are written */
function curves(d: string): Curve[] {
  const [start, ...rest] = d
    .split('C')
    .map((part) => part.replace('M', '').trim().split(' ').map(Number));
  let at = start as unknown as Point;
  return rest.map((n) => {
    const curve: Curve = [at, [n[0]!, n[1]!], [n[2]!, n[3]!], [n[4]!, n[5]!]];
    at = curve[3];
    return curve;
  });
}

interface Place {
  x: number;
  y: number;
  /** % of the rope's length */
  share: number;
  curve: number;
  t: number;
}

/** the rope walked from end to end in short steps */
function walk(d: string): Place[] {
  const out: (Omit<Place, 'share'> & { length: number })[] = [];
  let length = 0;
  curves(d).forEach((curve, i) => {
    for (let k = i ? 1 : 0; k <= STEPS; k++) {
      const [x, y] = cut(curve, k / STEPS)[0][3];
      const last = out.at(-1);
      if (last) length += Math.hypot(x - last.x, y - last.y);
      out.push({ x, y, length, curve: i, t: k / STEPS });
    }
  });
  return out.map(({ length: at, ...place }) => ({ ...place, share: (at / length) * 100 }));
}

const round = (value: number) => Number(value.toFixed(1));

/** the stretch of a rope between two shares of its length, as a path of its own */
export function runs(d: string, from: number, to: number): string {
  const places = walk(d);
  const at = (share: number) => places.find((p) => p.share >= share - 1e-6) ?? places.at(-1)!;
  const [start, end] = [at(from), at(to)];
  const pieces = curves(d).flatMap((curve, i): Curve[] => {
    if (i < start.curve || i > end.curve) return [];
    const [t0, t1] = [i === start.curve ? start.t : 0, i === end.curve ? end.t : 1];
    if (t1 - t0 < 1e-6) return [];
    const kept = t1 < 1 ? cut(curve, t1)[0] : curve;
    return [t0 > 0 ? cut(kept, t0 / t1)[1] : kept];
  });
  const text = (points: readonly Point[]) => points.flat().map(round).join(' ');
  return `M${text([pieces[0]![0]])}${pieces.map(([, ...rest]) => `C${text(rest)}`).join('')}`;
}

/** the last bit of a free end, `long` units of it: the thread it is bound with */
export function whipping(d: string, end: 0 | 100, long: number): string {
  const points = walk(d);
  const length = points.reduce(
    (sum, p, i) => (i ? sum + Math.hypot(p.x - points[i - 1]!.x, p.y - points[i - 1]!.y) : 0),
    0,
  );
  const share = (long / length) * 100;
  return end ? runs(d, 100 - share, 100) : runs(d, 0, share);
}

/** where two ropes of a step cross, or one with itself: the point and the share on each */
export function crossings(
  step: KnotStep,
  one: Rope,
  other: Rope,
): { x: number; y: number; a: number; b: number }[] {
  const [first, second] = [walk(step.ropes[one]!), walk(step.ropes[other]!)];
  const out: { x: number; y: number; a: number; b: number }[] = [];
  for (let i = 0; i < first.length - 1; i++) {
    for (let j = one === other ? i + 40 : 0; j < second.length - 1; j++) {
      const [p, q, r, s] = [first[i]!, first[i + 1]!, second[j]!, second[j + 1]!];
      const den = (q.x - p.x) * (s.y - r.y) - (q.y - p.y) * (s.x - r.x);
      if (!den) continue;
      const t = ((r.x - p.x) * (s.y - r.y) - (r.y - p.y) * (s.x - r.x)) / den;
      const u = ((r.x - p.x) * (q.y - p.y) - (r.y - p.y) * (q.x - p.x)) / den;
      if (t < 0 || t >= 1 || u < 0 || u >= 1) continue;
      const found = { x: p.x + t * (q.x - p.x), y: p.y + t * (q.y - p.y), a: p.share, b: r.share };
      // on the seam of two short steps one crossing is found twice
      if (!out.some((c) => Math.hypot(c.x - found.x, c.y - found.y) < 1)) out.push(found);
    }
  }
  return out;
}
