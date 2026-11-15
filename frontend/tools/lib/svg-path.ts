/**
 * Compact SVG path data for the shapes and strips of tools/generate-edges.ts (plan 7B, task 3).
 * The generators write absolute `M x y L x y …` with two decimals; the landing page inlines 42 of
 * them as masks, 326 kB of its HTML. A path of M, L and Z only becomes relative `m`/`l`/`z` with
 * one decimal and no leading zeros. Anything else (the Q of tape and flute) is left as it is.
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

/** every `d="…"` and `d='…'` of an SVG, compacted */
export function compactSvg(svg: string): string {
  return svg.replace(/(\sd=)(["'])([^"']*)\2/g, (_, a: string, q: string, d: string) => {
    return a + q + compactPathData(d) + q;
  });
}
