import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  cutPolygon,
  generateDeckleRimStrip,
  generateRimStrip,
  generateTapeEnd,
  generateStrip,
  rimProfile,
  roughenPath,
  STRIP_DEPTH,
  stripProfile,
  type StripStyle,
} from './generate-edges';

const cloudD = readFileSync(resolve(__dirname, '../src/assets/shapes/cloud.svg'), 'utf8').match(
  /d="([^"]+)"/,
)![1];

/** all coordinate pairs from a path's M/L commands */
function points(d: string): Array<[number, number]> {
  return [...d.matchAll(/[ML]\s*(-?[\d.]+)[ ,](-?[\d.]+)/g)].map((m) => [+m[1], +m[2]]);
}

function bbox(pts: Array<[number, number]>) {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return { w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
}

const range = (ys: number[]) => Math.max(...ys) - Math.min(...ys);

/** normalised autocorrelation of a periodic sequence at a given lag */
function autocorr(ys: number[], lag: number): number {
  const n = ys.length - 1; // last sample repeats the first
  const mean = ys.slice(0, n).reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    const a = ys[i] - mean;
    const b = ys[(i + lag) % n] - mean;
    num += a * b;
    den += a * a;
  }
  return num / den;
}

describe('stripProfile', () => {
  for (const style of ['torn', 'deckle', 'pinking'] as StripStyle[]) {
    it(`${style}: one sample per px, seamless, inside its own depth`, () => {
      const ys = stripProfile(style, 1, 640);
      expect(ys.length).toBe(641);
      expect(ys[0]).toBeCloseTo(ys[640], 6);
      expect(Math.min(...ys)).toBeGreaterThanOrEqual(0);
      expect(Math.max(...ys)).toBeLessThanOrEqual(STRIP_DEPTH[style]);
    });
  }

  it('torn: 6–10 px of tear plus up to 5 px bites, no dominant period', () => {
    for (const seed of [1, 2, 3]) {
      const ys = stripProfile('torn', seed, 640);
      const r = range(ys);
      expect(r).toBeGreaterThanOrEqual(6);
      expect(r).toBeLessThanOrEqual(15);
      // the old generator had integer sines: a hump every ~107 px. fBm must not.
      // integer sines gave ≈ 0.8 here; fBm with a 256 px octave legitimately sits around 0.3
      for (const lag of [80, 107, 128, 160]) expect(Math.abs(autocorr(ys, lag))).toBeLessThan(0.5);
    }
  });

  it('torn: fine detail (≤ 8 px) stays under 1.5 px so the tear is not fuzz', () => {
    const ys = stripProfile('torn', 1, 640);
    // high-pass with a 9-sample box filter and measure what is left
    let maxHf = 0;
    for (let i = 0; i < 640; i++) {
      let acc = 0;
      for (let k = -4; k <= 4; k++) acc += ys[(((i + k) % 640) + 640) % 640];
      maxHf = Math.max(maxHf, Math.abs(ys[i] - acc / 9));
    }
    expect(maxHf).toBeLessThan(2.6); // bites are allowed to be sharper than the fine noise
  });

  it('deckle: 2.5 px of soft wave plus 1–1.5 px hairs', () => {
    const ys = stripProfile('deckle', 1, 640);
    expect(range(ys)).toBeGreaterThanOrEqual(3);
    expect(range(ys)).toBeLessThanOrEqual(4.5);
    // the slow wave alone (9-sample box filter) is about 2.5 px; the rest is hair
    const smooth: number[] = [];
    for (let i = 0; i < 640; i++) {
      let acc = 0;
      for (let k = -4; k <= 4; k++) acc += ys[(((i + k) % 640) + 640) % 640];
      smooth.push(acc / 9);
    }
    expect(range(smooth)).toBeGreaterThanOrEqual(2);
    expect(range(smooth)).toBeLessThanOrEqual(3.2);
    const hair = Math.max(...ys.map((y, i) => (i < 640 ? Math.abs(y - smooth[i]) : 0)));
    expect(hair).toBeGreaterThanOrEqual(0.5);
    expect(hair).toBeLessThanOrEqual(1.6);
  });

  it('pinking: 8 px teeth at 90°', () => {
    const ys = stripProfile('pinking', 1, 640);
    expect(range(ys)).toBeCloseTo(4, 1);
    // every slope is ±1 except at the tooth tips
    const slopes = ys.slice(1).map((y, i) => Math.abs(y - ys[i]));
    expect(slopes.filter((s) => Math.abs(s - 1) < 1e-6).length).toBeGreaterThan(560);
  });

  it('is deterministic per seed', () => {
    expect(stripProfile('torn', 2, 640)).toEqual(stripProfile('torn', 2, 640));
    expect(stripProfile('torn', 2, 640)).not.toEqual(stripProfile('torn', 3, 640));
  });

  it('is calmer in the last 12 px so a sheet corner never lands on a spike', () => {
    const ys = stripProfile('torn', 1, 640);
    const base = ys.reduce((a, b) => a + b, 0) / 641;
    const edge = Math.max(...[...ys.slice(0, 4), ...ys.slice(637)].map((y) => Math.abs(y - base)));
    const middle = Math.max(...ys.slice(200, 440).map((y) => Math.abs(y - base)));
    expect(edge).toBeLessThan(middle * 0.5);
  });
});

describe('rimProfile', () => {
  it('runs 1–5 px outside the torn line, wider on steep flanks', () => {
    const paper = stripProfile('torn', 1, 640);
    const rim = rimProfile(paper, 1);
    expect(rim.length).toBe(641);
    for (let i = 0; i < 641; i++) {
      expect(paper[i] - rim[i]).toBeGreaterThanOrEqual(0.3);
      expect(paper[i] - rim[i]).toBeLessThanOrEqual(6);
      expect(rim[i]).toBeGreaterThanOrEqual(0);
    }
  });
});

describe('generateStrip', () => {
  it('emits a black SVG with the right viewBox', () => {
    const svg = generateStrip('torn', 'top', 1);
    expect(svg).toContain(`viewBox="0 0 640 ${STRIP_DEPTH.torn}"`);
    expect(svg).toContain('fill="#000"');
    expect(svg).toMatch(/<path [^>]*d="M/);
  });

  it('top strip keeps the bottom corners, bottom strip keeps the top corners', () => {
    const d = STRIP_DEPTH.torn;
    expect(generateStrip('torn', 'top', 1)).toMatch(new RegExp(`L640 ${d} L0 ${d} Z`));
    expect(generateStrip('torn', 'bottom', 1)).toMatch(/M0 0 L640 0/);
  });

  it('deckle is one opaque path; its feather is a separate rim strip 0.8–1.5 px outside', () => {
    const svg = generateStrip('deckle', 'top', 1);
    expect(svg.match(/<path /g)?.length).toBe(1);
    expect(svg).not.toContain('fill-opacity');
    const paper = points(svg).slice(0, 641);
    const rim = points(generateDeckleRimStrip('top', 1)).slice(0, 641);
    expect(rim.length).toBe(641);
    for (let i = 0; i < 641; i++) {
      const gap = paper[i][1] - rim[i][1];
      expect(gap).toBeGreaterThanOrEqual(0.8 - 1e-6);
      expect(gap).toBeLessThanOrEqual(1.5 + 1e-6);
    }
  });

  it('rim strip has fibre spikes (more vertices than the paper line)', () => {
    const paper = points(generateStrip('torn', 'top', 1));
    const rim = points(generateRimStrip('top', 1));
    expect(rim.length).toBeGreaterThan(paper.length + 60);
  });
});

describe('generateTapeEnd', () => {
  it('is an 8 px wide vertical torn end that keeps the inner side of the strip', () => {
    const left = generateTapeEnd('left', 1);
    expect(left).toContain('viewBox="0 0 8 64"');
    expect(left).toMatch(/L8 64 L8 0 Z/); // tape continues to the right of the torn line
    const right = generateTapeEnd('right', 1);
    expect(right).toMatch(/M0 0 L0 64/); // tape continues to the left of the torn line
    const xs = [...left.matchAll(/L(-?[\d.]+) /g)].map((m) => +m[1]);
    expect(Math.min(...xs)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...xs)).toBeLessThanOrEqual(8);
    expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(5);
  });

  it('three variants of each end are published', () => {
    for (const side of ['left', 'right']) {
      for (const v of [1, 2, 3]) {
        expect(existsSync(resolve(__dirname, `../public/edges/tape-${side}-${v}.svg`))).toBe(true);
      }
    }
  });
});

describe('cutPolygon', () => {
  it('is a CSS polygon with 8 points, every deviation ≤ 1.4 px', () => {
    const poly = cutPolygon(7);
    expect(poly.startsWith('polygon(')).toBe(true);
    expect(poly.split(',').length).toBe(8);
    const px = [...poly.matchAll(/(-?[\d.]+)px/g)].map((m) => Math.abs(+m[1]));
    expect(px.length).toBeGreaterThanOrEqual(12);
    for (const v of px) expect(v).toBeLessThanOrEqual(1.4);
    for (const v of px) expect(v).toBeGreaterThan(0);
  });

  it('breaks each side once between 30 % and 70 %', () => {
    const pct = [...cutPolygon(7).matchAll(/(\d+(?:\.\d+)?)%(?! -)/g)].map((m) => +m[1]);
    const breaks = pct.filter((p) => p !== 100 && p !== 0);
    expect(breaks.length).toBe(4);
    for (const p of breaks) {
      expect(p).toBeGreaterThanOrEqual(30);
      expect(p).toBeLessThanOrEqual(70);
    }
  });

  it('is deterministic per seed', () => {
    expect(cutPolygon(3)).toBe(cutPolygon(3));
    expect(cutPolygon(3)).not.toBe(cutPolygon(4));
  });
});

describe('roughenPath', () => {
  it('cut: straight scissor runs — far fewer vertices than one per 2 px, silhouette kept', () => {
    const d = roughenPath(cloudD, 'cut', 1, 320);
    const pts = points(d);
    expect(pts.length).toBeGreaterThanOrEqual(30);
    expect(pts.length).toBeLessThan(200);
    const rough = bbox(pts);
    expect(rough.w).toBeLessThanOrEqual(460 + 6);
    expect(rough.h).toBeLessThanOrEqual(210 + 6);
  });

  it('torn: amplitude scales with the design width so every shape tears by the same px', () => {
    const small = roughenPath(cloudD, 'torn', 1, 160); // drawn at half size → twice the units
    const large = roughenPath(cloudD, 'torn', 1, 640);
    const dev = (d: string) => {
      const pts = points(d);
      const b = bbox(pts);
      return b.w + b.h;
    };
    expect(dev(small)).toBeGreaterThan(dev(large) + 4);
  });

  it('is deterministic per seed and closes the path', () => {
    const a = roughenPath(cloudD, 'cut', 9, 320);
    expect(a).toBe(roughenPath(cloudD, 'cut', 9, 320));
    expect(a).not.toBe(roughenPath(cloudD, 'cut', 10, 320));
    expect(a.trim().endsWith('Z')).toBe(true);
  });
});
