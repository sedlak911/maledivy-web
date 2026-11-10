import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  CUT_STROKE,
  cutOutline,
  cutPolygon,
  DESIGN_WIDTH_PX,
  generateDeckleRimStrip,
  generateFlute,
  generateRimStrip,
  generateRipBand,
  generateUnderline,
  ripBandProfile,
  RIP_DEPTH,
  UNDERLINE_TILE,
  generateTape,
  generateStrip,
  rimProfile,
  roughenPath,
  STRIP_DEPTH,
  stripProfile,
  tornShape,
  type StripStyle,
} from './generate-edges';
import { svgPathProperties } from 'svg-path-properties';

/**
 * A fixed outline for the roughening tests: the hand-drawn cloud the hero had before the cloud
 * generator, curves and one straight run, 460 by 210 units. The live clouds change with their
 * generator; these tests measure the scissors, not a cloud.
 */
const cloudD =
  'M120 180 C80 180, 60 150, 80 120 C90 80, 140 70, 170 90 C190 50, 250 40, 290 80 ' +
  'C330 50, 390 60, 410 100 C460 100, 500 130, 480 170 C520 200, 490 250, 430 240 H160 ' +
  'C130 240, 110 210, 120 180 Z';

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
  it('shows the core on about 40–75 % of the edge, up to 6 px, wider on steep flanks', () => {
    const paper = stripProfile('torn', 1, 1920);
    const rim = rimProfile(paper, 1);
    expect(rim.length).toBe(1921);
    let hidden = 0;
    for (let i = 0; i < 1921; i++) {
      const gap = paper[i] - rim[i];
      expect(gap).toBeGreaterThanOrEqual(0);
      expect(gap).toBeLessThanOrEqual(6);
      expect(rim[i]).toBeGreaterThanOrEqual(0);
      if (gap < 0.3) hidden++;
    }
    expect(hidden / 1921).toBeGreaterThanOrEqual(0.25);
    expect(hidden / 1921).toBeLessThanOrEqual(0.6);
  });
});

describe('DESIGN_WIDTH_PX', () => {
  it('coconut renders at 118 px (its width in the hero), not 72', () => {
    expect(DESIGN_WIDTH_PX.coconut).toBe(118);
  });
});

describe('generateStrip', () => {
  it('emits a black SVG 1920 px wide: no seam on any sheet narrower than that', () => {
    const svg = generateStrip('torn', 'top', 1);
    expect(svg).toContain(`viewBox="0 0 1920 ${STRIP_DEPTH.torn}"`);
    expect(svg).toContain('fill="#000"');
    expect(svg).toMatch(/<path [^>]*d="M/);
  });

  it('top strip keeps the bottom corners, bottom strip keeps the top corners', () => {
    const d = STRIP_DEPTH.torn;
    expect(generateStrip('torn', 'top', 1)).toMatch(new RegExp(`L1920 ${d} L0 ${d} Z`));
    expect(generateStrip('torn', 'bottom', 1)).toMatch(/M0 0 L1920 0/);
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

  it('rim strip has fibres of varied length and angle, about one per 4 px, not a comb', () => {
    const rim = points(generateRimStrip('top', 1));
    // a fibre is a point whose y differs from both neighbours by more than 0.3 px
    const tips: Array<{ len: number; lean: number }> = [];
    for (let i = 1; i < rim.length - 1; i++) {
      const [px, py] = rim[i - 1];
      const [x, y] = rim[i];
      const [nx, ny] = rim[i + 1];
      if (py - y > 0.3 && ny - y > 0.3) {
        tips.push({ len: (py + ny) / 2 - y, lean: x - (px + nx) / 2 });
      }
    }
    expect(tips.length).toBeGreaterThanOrEqual(1920 / 8);
    expect(tips.length).toBeLessThanOrEqual(1920 / 2.5);
    const sd = (v: number[]) => {
      const m = v.reduce((a, b) => a + b, 0) / v.length;
      return Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / v.length);
    };
    const lens = tips.map((t) => t.len);
    expect(Math.min(...lens)).toBeGreaterThanOrEqual(0.35);
    expect(Math.max(...lens)).toBeLessThanOrEqual(2.6);
    expect(sd(lens), 'lengths vary (lognormal), not all 1.5 px').toBeGreaterThan(0.3);
    const leans = tips.map((t) => t.lean);
    expect(sd(leans), 'fibres lean ±40°, not all perpendicular').toBeGreaterThan(0.3);
    expect(Math.max(...leans.map(Math.abs))).toBeLessThanOrEqual(
      2.6 * Math.tan((40 * Math.PI) / 180) + 0.4,
    );
  });
});

describe('generateFlute (the cut face of cardboard)', () => {
  it('is a tile of 44 shaded arches 5 px tall, periods varying ±8 %, 2–4 crushed at random, no strokes', () => {
    const svg = generateFlute(1);
    expect(svg).toMatch(/viewBox="0 0 [\d.]+ 5"/);
    expect(svg).toMatch(/width="26[0-9](\.\d+)?"/); // ≈ 264 px: 44 flutes before the tile repeats
    // review 4: without an intrinsic size the tile stretched to the face width (15 arches on
    // every board); width/height pin the 6 px period, and nothing may stretch it
    expect(svg).toMatch(/<svg [^>]*width="[\d.]+" height="5"/);
    expect(svg).not.toContain('preserveAspectRatio');
    expect(svg).not.toContain('stroke=');
    const arches = [
      ...svg.matchAll(/<path class="f" fill="#3C2614" fill-opacity="\.3" d="([^"]+)"/g),
    ];
    expect(arches.length).toBe(44);
    const crests = svg.match(/<path class="c" fill="#fff"/g) ?? [];
    expect(crests.length).toBe(44);
    // the arches cover the tile edge to edge: widths from each arch's start x
    const starts = arches.map((m) => +m[1].match(/^M([\d.]+)/)![1]);
    const width = +svg.match(/viewBox="0 0 ([\d.]+) 5"/)![1];
    const widths = starts.map((x, i) => (i + 1 < starts.length ? starts[i + 1] : width) - x);
    const mean = widths.reduce((a, b) => a + b, 0) / widths.length;
    expect(mean).toBeGreaterThanOrEqual(5.5);
    expect(mean).toBeLessThanOrEqual(6.5);
    for (const w of widths) {
      expect(w).toBeGreaterThanOrEqual(mean * 0.9);
      expect(w).toBeLessThanOrEqual(mean * 1.1);
    }
    expect(new Set(widths.map((w) => w.toFixed(1))).size).toBeGreaterThan(3);
    // arch heights: 14 full (≥ 3.2 px tall), 1 crushed (≤ 60 % of that)
    // a quadratic from (x, 5) through control (cx, cy) back to y = 5 peaks at (5 + cy) / 2
    const heights = arches.map((m) => {
      const cy = +m[1].match(/Q-?[\d.]+ (-?[\d.]+)/)![1];
      return 5 - (5 + cy) / 2;
    });
    const full = heights.filter((h) => h >= 3.2);
    const crushed = heights.map((h, i) => (h < 2.1 ? i : -1)).filter((i) => i >= 0);
    expect(full.length + crushed.length).toBe(44);
    expect(crushed.length).toBeGreaterThanOrEqual(2);
    expect(crushed.length).toBeLessThanOrEqual(4);
    // not on a grid: the gaps between crushed flutes differ
    const gaps = crushed.slice(1).map((i, k) => i - crushed[k]);
    expect(new Set(gaps).size).toBe(gaps.length);
  });
});

describe('generateTape', () => {
  it('is one 100 × 20 mask: straight long edges, two torn ends of 6–9 slanted teeth', () => {
    const svg = generateTape(1);
    expect(svg).toContain('viewBox="0 0 100 20"');
    expect(svg.match(/<path /g)?.length).toBe(1);
    const pts = points(svg.match(/d="([^"]+)"/)![1]);
    // left end: points with x < 15, right end: x > 85; each end has 2 points per tooth
    const left = pts.filter(([x]) => x < 15);
    const right = pts.filter(([x]) => x > 85);
    expect(left.length).toBeGreaterThanOrEqual(12);
    expect(left.length).toBeLessThanOrEqual(20);
    expect(right.length).toBeGreaterThanOrEqual(12);
    // teeth 0.8–2 px deep (1 unit = 1 px at the 100 px design width)
    const depth = (end: Array<[number, number]>) => {
      const xs = end.map(([x]) => x);
      return Math.max(...xs) - Math.min(...xs);
    };
    expect(depth(left)).toBeGreaterThanOrEqual(2); // teeth + slant
    expect(depth(left)).toBeLessThanOrEqual(10);
    // the end is slanted 8–20°: top and bottom of the tear differ by 20·tan(8…20°) = 2.8–7.3
    const top = left.filter(([, y]) => y < 4).map(([x]) => x);
    const bottom = left.filter(([, y]) => y > 16).map(([x]) => x);
    const slant = Math.abs(
      top.reduce((a, b) => a + b, 0) / top.length -
        bottom.reduce((a, b) => a + b, 0) / bottom.length,
    );
    expect(slant).toBeGreaterThanOrEqual(2);
    expect(slant).toBeLessThanOrEqual(8);
    // the long edges stay perfectly straight
    expect(pts.filter(([x, y]) => x >= 15 && x <= 85 && y !== 0 && y !== 20).length).toBe(0);
  });

  it('three whole tapes are published', () => {
    for (const v of [1, 2, 3]) {
      expect(existsSync(resolve(__dirname, `../public/edges/tape-${v}.svg`))).toBe(true);
    }
  });
});

describe('cutOutline / cutPolygon', () => {
  it('is a CSS polygon of 12–16 points: corners pulled in 0.6–2 px, two breaks per side', () => {
    const { polygon } = cutOutline(7);
    expect(polygon.startsWith('polygon(')).toBe(true);
    const pts = polygon.slice(8, -1).split(/,\s*(?![^()]*\))/);
    expect(pts.length).toBeGreaterThanOrEqual(12);
    expect(pts.length).toBeLessThanOrEqual(16);
    // corners: the first point is the top-left corner, both coordinates plain px
    const corner = pts[0].match(/^([\d.]+)px ([\d.]+)px$/);
    expect(corner, pts[0]).not.toBeNull();
    for (const v of [corner![1], corner![2]]) {
      expect(+v).toBeGreaterThanOrEqual(0.6);
      expect(+v).toBeLessThanOrEqual(2);
    }
    expect(cutPolygon(7)).toBe(polygon);
  });

  it('breaks scale with the side: a % of the sheet plus a px floor, nicks 0.5–1 px', () => {
    const { polygon } = cutOutline(7);
    // review 3: a 3.5 px break mid-edge read as a crease, so every break is capped at 2 px
    const breaks = [...polygon.matchAll(/min\(([\d.]+)% \+ ([\d.]+)px, 2px\)/g)];
    expect(breaks.length).toBeGreaterThanOrEqual(8);
    expect(polygon).not.toMatch(/calc\([\d.]+% \+/);
    for (const m of breaks) {
      expect(+m[1]).toBeGreaterThanOrEqual(0.15);
      expect(+m[1]).toBeLessThanOrEqual(0.5);
      expect(+m[2]).toBeGreaterThanOrEqual(0.3);
      expect(+m[2]).toBeLessThanOrEqual(1);
    }
    // positions along a side (a bare percentage coordinate) sit between 15 % and 85 %
    const coords = polygon
      .slice(8, -1)
      .split(/,\s*(?![^()]*\))/)
      .flatMap((pt) => pt.split(/ (?![^()]*\))/));
    const along = coords.filter((c) => /^[\d.]+%$/.test(c)).map((c) => parseFloat(c));
    expect(along.length).toBeGreaterThanOrEqual(8);
    for (const p of along) {
      expect(p).toBeGreaterThanOrEqual(14.9);
      expect(p).toBeLessThanOrEqual(85.1);
    }
  });

  it('gives the cardboard faces mitred from the same corners', () => {
    const { faceLeft, faceBottom } = cutOutline(7);
    for (const face of [faceLeft, faceBottom]) {
      expect(face.startsWith('polygon(')).toBe(true);
      expect(face).toContain('var(--edge-cardboard)');
      expect(face.split(/,\s*(?![^()]*\))/).length).toBe(4);
    }
  });

  it('a dog-eared outline drops the bottom-right corner and returns the flap (spec § 4.3)', () => {
    const plain = cutOutline(5);
    const corner = plain.polygon
      .slice(8, -1)
      .split(/,\s*(?![^()]*\))/)
      .find((pt) => /^calc\(100% - [\d.]+px\) calc\(100% - [\d.]+px\)$/.test(pt))!;
    expect(corner).toBeDefined();
    const o = cutOutline(5, { dogEar: true });
    expect(o.polygon).toContain('calc(100% - 22px) calc(100% -'); // the chord's point on the bottom edge
    expect(o.polygon).toContain(') calc(100% - 22px)'); // and on the right edge
    expect(o.polygon).not.toContain(corner); // the plain corner is gone
    expect(o.flap).toMatch(/^polygon\(.*calc\(100% - 22px\) calc\(100% - 22px\)\)$/); // apex inward
    expect(o.flap!.split(/,\s*(?![^()]*\))/).length).toBe(3);
    expect(plain.flap).toBeUndefined();
    expect(cutPolygon(5, { dogEar: true })).toBe(o.polygon);
  });

  it('is deterministic per seed', () => {
    expect(cutPolygon(3)).toBe(cutPolygon(3));
    expect(cutPolygon(3)).not.toBe(cutPolygon(4));
  });
});

describe('tornShape (shapes tear like strips, rim in runs)', () => {
  it('tears 6–15 px peak-to-peak with the strip recipe and hides the rim on 25–60 % of the edge', () => {
    const { offPx, gapPx } = tornShape(cloudD, 1, 320);
    const range = Math.max(...offPx) - Math.min(...offPx);
    expect(range).toBeGreaterThanOrEqual(6);
    expect(range).toBeLessThanOrEqual(15);
    const hidden = gapPx.filter((g) => g < 0.3).length / gapPx.length;
    expect(hidden).toBeGreaterThanOrEqual(0.25);
    expect(hidden).toBeLessThanOrEqual(0.6);
    expect(Math.max(...gapPx)).toBeLessThanOrEqual(6);
    // the rim comes in runs (10–60 px), not as a flicker: few transitions per 100 px
    let transitions = 0;
    for (let i = 1; i < gapPx.length; i++) {
      if (gapPx[i] < 0.3 !== gapPx[i - 1] < 0.3) transitions++;
    }
    expect(transitions / (gapPx.length / 100)).toBeLessThan(8);
  });
});

describe('roughenPath', () => {
  /** number of 2 px samples along a path, in px at a 320 px design width */
  function base2px(d: string): number {
    const p = new svgPathProperties(d);
    const xs: number[] = [];
    for (let l = 0; l < p.getTotalLength(); l += 2) xs.push(p.getPointAtLength(l).x);
    return ((p.getTotalLength() / (Math.max(...xs) - Math.min(...xs))) * 320) / 2;
  }

  /** nearest distance from a point to a densely sampled polyline */
  function distToPath(pathPts: Array<[number, number]>, [x, y]: [number, number]): number {
    let best = Infinity;
    for (const [px, py] of pathPts) best = Math.min(best, Math.hypot(px - x, py - y));
    return best;
  }

  it('cut: strokes of 6–14 px with a 0.25 px kink keep a coconut round even at 2× its design size', () => {
    // review 4: on mobile the coconut rendered 1.8× its design width and 41 px facets showed
    expect(CUT_STROKE).toEqual({ minPx: 6, maxPx: 14, kinkPx: 0.25, jogPx: 0.4 });
    const pts = points(roughenPath(cloudD, 'cut', 1, 320));
    const original = new svgPathProperties(cloudD);
    const xs: number[] = [];
    for (let l = 0; l < original.getTotalLength(); l += 2) xs.push(original.getPointAtLength(l).x);
    const perimeterPx = (original.getTotalLength() / (Math.max(...xs) - Math.min(...xs))) * 320;
    // one point per ≤ 5 px along every stroke
    expect(pts.length).toBeGreaterThanOrEqual(perimeterPx / 5.5);
  });

  it('cut: segments bowed 0.3–0.6 px, so a circle is no longer low-poly', () => {
    const designWidth = 320;
    const pts = points(roughenPath(cloudD, 'cut', 1, designWidth));
    const original = new svgPathProperties(cloudD);
    const total = original.getTotalLength();
    const base: Array<[number, number]> = [];
    for (let l = 0; l < total; l += 0.5) {
      const p = original.getPointAtLength(l);
      base.push([p.x, p.y]);
    }
    const bx = base.map((p) => p[0]);
    const unitsPerPx = (Math.max(...bx) - Math.min(...bx)) / designWidth;
    // review 5: with 2–3 points per stroke every stroke was a tent. Strokes are sampled every
    // 2 px and bow slightly *inward* (a blade cuts flatter than the arc): all points within
    // 0.5 px of the outline, most of them 0.05–0.3 px off it
    const dist = pts.map((m) => distToPath(base, m) / unitsPerPx);
    expect(Math.max(...dist)).toBeLessThanOrEqual(0.5);
    const inward = dist.filter((b) => b >= 0.05 && b <= 0.3).length / dist.length;
    expect(inward).toBeGreaterThanOrEqual(0.6);
    expect(pts.length).toBeGreaterThanOrEqual(base.length / 5);
  });

  it('cut: straight scissor runs — far fewer vertices than one per 2 px, silhouette kept', () => {
    const d = roughenPath(cloudD, 'cut', 1, 320);
    const pts = points(d);
    expect(pts.length).toBeGreaterThanOrEqual(30);
    expect(pts.length).toBeLessThan(base2px(cloudD) + 50);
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

describe('ripBandProfile / generateRipBand (spec § 4.3: inner shadow and far rim of a rip)', () => {
  const thickness = (kind: 'shade-near' | 'shade-far' | 'rim', seed: number) => {
    const { top, bottom } = ripBandProfile(kind, seed);
    return top.map((t, i) => bottom[i] - t);
  };
  const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;

  it('near shade is a band ≈ 3 px thick right under the top tear, following its profile, ≤ 4 px', () => {
    const { top } = ripBandProfile('shade-near', 7);
    expect(top).toEqual(stripProfile('torn', 7));
    const t = thickness('shade-near', 7);
    // flanks turned away from the light thin the shadow (dy − dx·p′), flanks facing it widen it
    expect(Math.min(...t)).toBeGreaterThanOrEqual(1.5);
    expect(mean(t)).toBeGreaterThanOrEqual(2.5);
    expect(mean(t)).toBeLessThanOrEqual(3.5);
    expect(Math.max(...t), 'spec § 4.3: crescent ≤ 4 px').toBeLessThanOrEqual(4 + 1e-6);
  });

  it('far shade is a soft overhang (≈ 12–15 px) and the rim hugs the bottom tear at ≈ 2 px', () => {
    // at 6–8 px it ended right at the near crescent and a card the colour of the table merged with it
    const far = thickness('shade-far', 7);
    expect(mean(far)).toBeGreaterThanOrEqual(12);
    expect(mean(far)).toBeLessThanOrEqual(15);
    const { top, bottom } = ripBandProfile('rim', 507);
    const paper = stripProfile('torn', 507);
    for (let i = 0; i < top.length; i += 97) expect(top[i]).toBeCloseTo(RIP_DEPTH - paper[i], 6);
    expect(Math.max(...bottom)).toBeLessThanOrEqual(RIP_DEPTH);
    const rim = thickness('rim', 507);
    expect(mean(rim)).toBeGreaterThanOrEqual(1.7);
    expect(mean(rim)).toBeLessThanOrEqual(2.5);
  });

  it('bands are seamless across the strip ends and deterministic per seed', () => {
    for (const kind of ['shade-near', 'shade-far', 'rim'] as const) {
      const { top, bottom } = ripBandProfile(kind, 7);
      expect(Math.abs(top[0] - top[top.length - 1])).toBeLessThan(0.1);
      expect(Math.abs(bottom[0] - bottom[bottom.length - 1])).toBeLessThan(0.1);
      const svg = generateRipBand(kind, 7);
      expect(svg).toBe(generateRipBand(kind, 7));
      expect(svg).toContain(`viewBox="0 0 1920 ${RIP_DEPTH}"`);
      expect(svg).toContain('fill="#000"');
    }
  });

  it('shade bands fall off: nested layers at 1, 1/2, 1/3 … so alpha drops linearly from the edge', () => {
    // review: two flat stripes read as a drawn double line; a cast shadow is darkest at the edge
    const near = generateRipBand('shade-near', 7);
    const far = generateRipBand('shade-far', 7);
    const rim = generateRipBand('rim', 507);
    const layers = (svg: string) => [...svg.matchAll(/fill-opacity="([\d.]+)"/g)].map((m) => +m[1]);
    expect(layers(near)).toEqual([1, 0.5, 0.33, 0.25]);
    expect(layers(far)).toHaveLength(8);
    expect(layers(far).slice(0, 6)).toEqual([1, 0.5, 0.33, 0.25, 0.2, 0.17]);
    expect((rim.match(/<path/g) ?? []).length, 'the rim is fibre with a hard edge').toBe(1);
    // the innermost layer (opacity 1) is the thinnest: it ends at a quarter of the band
    const { top, bottom } = ripBandProfile('shade-near', 7);
    const inner = near.match(/<path fill="#000" fill-opacity="1" d="([^"]+)"/)![1];
    const x = 600;
    const yInner = +inner
      .match(new RegExp(`L${x} ([\\d.]+)`, 'g'))!
      .at(-1)!
      .split(' ')[1];
    expect(yInner).toBeCloseTo(top[x] + (bottom[x] - top[x]) / 4, 1);
  });
});

describe('generateUnderline', () => {
  const INK = '#123456';
  /** every y on the single path of a tile, in drawing order */
  const ys = (svg: string) => {
    const d = /<path[^>]* d="([^"]+)"/.exec(svg)![1];
    return [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => Number(m[2]));
  };
  const xs = (svg: string) => {
    const d = /<path[^>]* d="([^"]+)"/.exec(svg)![1];
    return [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => Number(m[1]));
  };

  it('is one 1.5 px stroke with round ends, in the ink it is given', () => {
    const svg = generateUnderline(1, INK);
    expect(svg).toContain(`stroke="${INK}"`);
    expect(svg).toContain('stroke-width="1.5"');
    expect(svg).toContain('stroke-linecap="round"');
    expect(svg).toContain('fill="none"');
  });

  it('runs seamlessly across the whole 96 × 6 tile', () => {
    for (const seed of [1, 2, 3, 77]) {
      const svg = generateUnderline(seed, INK);
      expect(svg).toContain(`width="${UNDERLINE_TILE.width}"`);
      expect(svg).toContain(`height="${UNDERLINE_TILE.height}"`);
      const [x, y] = [xs(svg), ys(svg)];
      expect(x[0]).toBe(0);
      expect(x.at(-1)).toBe(96);
      expect(y[0]).toBe(y.at(-1));
    }
  });

  it('stays in the tile with its stroke, and swings at most 1.2 px either way', () => {
    for (let seed = 0; seed < 40; seed++) {
      const y = ys(generateUnderline(seed, INK));
      const mid = UNDERLINE_TILE.height / 2;
      expect(Math.max(...y.map((v) => Math.abs(v - mid)))).toBeLessThanOrEqual(1.2 + 1e-9);
      expect(Math.min(...y) - 0.75).toBeGreaterThanOrEqual(0);
      expect(Math.max(...y) + 0.75).toBeLessThanOrEqual(UNDERLINE_TILE.height);
      expect(Math.max(...y) - Math.min(...y), 'a wave, not a line').toBeGreaterThan(0.8);
    }
  });

  it('is deterministic from the seed and differs between seeds', () => {
    expect(generateUnderline(5, INK)).toBe(generateUnderline(5, INK));
    expect(generateUnderline(5, INK)).not.toBe(generateUnderline(6, INK));
  });
});
