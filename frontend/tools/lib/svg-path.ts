/**
 * Compact SVG path data for the shapes and strips of tools/generate-edges.ts (plan 7B, task 3).
 * The generators write absolute `M x y L x y …` with two decimals; the landing page inlines 42 of
 * them as masks, 326 kB of its HTML. A path of M, L and Z only loses the points that lie on a line
 * between their neighbours (three in five of an outline cut in short runs), and what is left becomes
 * relative `m`/`l`/`z` with one decimal and no leading zeros. Anything else (the Q of tape and
 * flute) is left as it is.
 */

const TOKEN = /[A-Za-z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g;

/** tenths as a short number: 5 -> ".5", -15 -> "-1.5", 20 -> "2" */
function tenths(n: number): string {
  if (n === 0) return '0';
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(n);
  const whole = Math.trunc(abs / 10);
  const frac = abs % 10;
  return `${sign}${whole === 0 ? '' : whole}${frac === 0 ? '' : `.${frac}`}`;
}

export function compactPathData(d: string): string {
  const tokens = d.match(TOKEN) ?? [];
  if (tokens.some((t) => /^[A-Za-z]/.test(t) && !/^[MLZ]$/.test(t))) return d;

  let out = '';
  let cmd = '';
  let sep = false; // a number was just written, so a non-negative one needs a space
  // positions are integers of 0.1, so a delta is rounded against the point already written
  let x = 0;
  let y = 0;
  let startX = 0;
  let startY = 0;
  let lastLetter = '';

  const put = (n: number) => {
    const text = tenths(n);
    out += (sep && !text.startsWith('-') ? ' ' : '') + text;
    sep = true;
  };

  for (let i = 0; i < tokens.length;) {
    const t = tokens[i]!;
    if (/^[A-Za-z]/.test(t)) {
      i++;
      cmd = t;
      if (t === 'Z') {
        out += 'z';
        lastLetter = 'z';
        sep = false;
        x = startX;
        y = startY;
      }
      continue;
    }
    const next = tokens[i + 1];
    if (next === undefined || /^[A-Za-z]/.test(next)) {
      throw new Error(`compactPathData: an odd number of coordinates in "${d.slice(0, 80)}"`);
    }
    const nx = Math.round(+t * 10);
    const ny = Math.round(+next * 10);
    i += 2;
    if (cmd === 'M') {
      out += 'm';
      sep = false;
      lastLetter = 'm';
      startX = nx;
      startY = ny;
      // further pairs after a moveto are implicit linetos
      cmd = 'L';
    } else if (lastLetter !== 'l') {
      out += 'l';
      sep = false;
      lastLetter = 'l';
    }
    put(nx - x);
    put(ny - y);
    x = nx;
    y = ny;
  }
  return out;
}

type Point = [x: number, y: number];

/** Ramer, Douglas and Peucker: the farthest point stays while it is farther than the tolerance */
function straighten(points: Point[], tolerance: number): Point[] {
  if (points.length < 3) return points;
  const keep = new Set([0, points.length - 1]);
  const runs: [number, number][] = [[0, points.length - 1]];
  for (let run = runs.pop(); run; run = runs.pop()) {
    const [from, to] = run;
    const [ax, ay] = points[from]!;
    const [dx, dy] = [points[to]![0] - ax, points[to]![1] - ay];
    const length = dx * dx + dy * dy;
    let farthest = 0;
    let at = -1;
    for (let i = from + 1; i < to; i++) {
      const [x, y] = [points[i]![0] - ax, points[i]![1] - ay];
      // to the run itself, not to the line through it: an outline may turn back past an end
      const t = length ? Math.min(1, Math.max(0, (x * dx + y * dy) / length)) : 0;
      const away = Math.hypot(x - t * dx, y - t * dy);
      if (away > farthest) [farthest, at] = [away, i];
    }
    if (farthest > tolerance) {
      keep.add(at);
      runs.push([from, at], [at, to]);
    }
  }
  return points.filter((_, i) => keep.has(i));
}

/**
 * The same outline in fewer points, none of the dropped ones farther from it than the tolerance. A
 * ring starts where it started: it is taken as two runs, there to its farthest point and back.
 */
export function simplifyPathData(d: string, tolerance: number): string {
  const tokens = d.match(TOKEN) ?? [];
  if (tokens.some((t) => /^[A-Za-z]/.test(t) && !/^[MLZ]$/.test(t))) return d;
  return d
    .split(/(?=M)/)
    .map((piece) => {
      const points = [...piece.matchAll(/(-?\d*\.?\d+)\s+(-?\d*\.?\d+)/g)].map((m): Point => [
        +m[1]!,
        +m[2]!,
      ]);
      const numbers = piece.match(TOKEN)?.filter((t) => !/^[A-Za-z]/.test(t)).length ?? 0;
      if (numbers !== points.length * 2) {
        throw new Error(`simplifyPathData: numbers that make no points in "${d.slice(0, 80)}"`);
      }
      const closed = /Z\s*$/.test(piece);
      const [first] = points;
      let kept = points;
      if (first && points.length > 2) {
        const away = points.map(([x, y]) => Math.hypot(x - first[0], y - first[1]));
        const half = closed ? away.indexOf(Math.max(...away)) : points.length - 1;
        const back = closed ? [...points.slice(half), first] : [];
        kept = [
          ...straighten(points.slice(0, half + 1), tolerance),
          ...straighten(back, tolerance).slice(1, -1),
        ];
      }
      return kept.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ') + (closed ? ' Z' : '');
    })
    .join(' ');
}

/**
 * How far an outline may move, in the units of its drawing. The widest window shows a beach at two
 * pixels to the unit and everything else smaller, so a tenth is less than the smoothing of an edge.
 */
const TOLERANCE = 0.1;

/** every `d="…"` and `d='…'` of an SVG, simplified and compacted */
export function compactSvg(svg: string): string {
  return svg.replace(/(\sd=)(["'])([^"']*)\2/g, (_, a: string, q: string, d: string) => {
    return a + q + compactPathData(simplifyPathData(d, TOLERANCE)) + q;
  });
}
