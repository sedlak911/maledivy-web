import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { contrastRatio } from './lib/contrast';
import { close, labelComponents, type Mask } from './lib/raster';
import {
  encodeLogo,
  LOGO_BUDGET,
  LOGO_SIZES,
  LOGO_SPEC,
  type LogoMeta,
  loadMaster,
  renderLogo,
  writeAll,
} from './generate-logo';
import { parseDesignMd } from './tokens-from-design';

type Master = Awaited<ReturnType<typeof loadMaster>>;
type Render = Awaited<ReturnType<typeof renderLogo>>;

const source = readFileSync(new URL('../src/assets/brand/logo-source.svg', import.meta.url));
const COMMITTED_META = new URL('../src/assets/brand/logo.generated.json', import.meta.url);
const tokens = parseDesignMd(readFileSync(new URL('../../DESIGN.md', import.meta.url), 'utf8'));
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const RIM = hex(tokens.colors['paper-rim']);

const area = (m: Mask) => m.data.reduce((a, b) => a + b, 0);

/** background components that stay inside the image and are at least `min` px large */
function realHoles(m: Mask, min: number): number {
  const inverse: Mask = { ...m, data: m.data.map((v) => (v ? 0 : 1)) };
  const { labels, areas } = labelComponents(inverse);
  const open = areas.map(() => false);
  for (let x = 0; x < m.width; x++) {
    if (labels[x]) open[labels[x] - 1] = true;
    const b = labels[(m.height - 1) * m.width + x];
    if (b) open[b - 1] = true;
  }
  for (let y = 0; y < m.height; y++) {
    const l = labels[y * m.width];
    if (l) open[l - 1] = true;
    const r = labels[y * m.width + m.width - 1];
    if (r) open[r - 1] = true;
  }
  return areas.filter((a, k) => !open[k] && a >= min).length;
}

/** labelled pixels at most `band` px from the label's outside: approximated by the alpha channel */
function outerBand(r: Render, band: number): number[] {
  const { width, height, rgba } = r;
  const out: number[] = [];
  const step = Math.max(1, Math.round(band / 4));
  const opaque = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < width && y < height && rgba[(y * width + x) * 4 + 3] > 127;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!opaque(x, y)) continue;
      let edge = false;
      for (let a = 0; a < 8 && !edge; a++) {
        const dx = Math.round(Math.cos((a * Math.PI) / 4) * band);
        const dy = Math.round(Math.sin((a * Math.PI) / 4) * band);
        edge = !opaque(x + dx, y + dy);
      }
      if (edge && (x + y) % step === 0) out.push(y * width + x);
    }
  }
  return out;
}

describe('generate-logo', () => {
  let master: Master;
  let nav: Render;
  let hero: Render;

  beforeAll(async () => {
    master = await loadMaster(source);
    [nav, hero] = await Promise.all([renderLogo('nav'), renderLogo('hero')]);
  }, 180_000);

  it('cleaning changes the glyph area by < 1 % and keeps every real hole (palm, A, D, R, B)', () => {
    expect(Math.abs(area(master.clean) - area(master.raw)) / area(master.raw)).toBeLessThan(0.01);
    expect(realHoles(master.clean, 100)).toBe(realHoles(master.raw, 100));
  });

  it('finds two rows: DĚTSKÝ TÁBOR above MALEDIVY, cap height = the lower row', () => {
    expect(master.rows).toHaveLength(2);
    const [top, bottom] = master.rows;
    expect(bottom.y1 - bottom.y0).toBeGreaterThan(top.y1 - top.y0);
    expect(top.y1).toBeLessThanOrEqual(bottom.y0);
    expect(master.capHeight).toBe(bottom.y1 - bottom.y0);
  });

  it('ink alpha inside the glyphs averages ≥ 0.92', () => {
    for (const r of [nav, hero]) {
      let sum = 0;
      let n = 0;
      for (let i = 0; i < r.spray.length; i++) {
        if (r.glyphs.data[i]) {
          sum += r.spray[i];
          n++;
        }
      }
      expect(sum / n).toBeGreaterThanOrEqual(0.92);
    }
  });

  it('the outer 0.03 H band of the label is ≥ 95 % paper-rim', () => {
    for (const r of [nav, hero]) {
      const band = outerBand(r, 0.03 * r.capHeight);
      expect(band.length).toBeGreaterThan(100);
      const clean = band.filter((i) =>
        RIM.every((c, ch) => Math.abs(r.rgba[i * 4 + ch] - c) <= 16),
      ).length;
      expect(clean / band.length).toBeGreaterThanOrEqual(0.95);
    }
  });

  it('mist density falls with distance and is zero beyond 0.10 H from any glyph', () => {
    for (const r of [nav, hero]) {
      const H = r.capHeight;
      const bins = [0, 0.02, 0.04, 0.06, 0.08, 0.1].map((d) => d * H);
      const sum = new Array(bins.length - 1).fill(0);
      const count = new Array(bins.length - 1).fill(0);
      for (let i = 0; i < r.sdf.length; i++) {
        const d = r.sdf[i];
        if (d > bins.at(-1)!) expect(r.spray[i]).toBe(0);
        if (d <= 0 || d > bins.at(-1)!) continue;
        const b = Math.min(bins.length - 2, Math.floor((d / H) * 50));
        sum[b] += r.spray[i];
        count[b]++;
      }
      const means = sum.map((s, b) => s / count[b]);
      for (let b = 1; b < means.length; b++) expect(means[b]).toBeLessThan(means[b - 1]);
      expect(means[0]).toBeGreaterThan(0.01);
    }
  }, 30_000);

  it('droplets never touch the stencil edge: the ring just outside it is mist only', () => {
    for (const r of [nav, hero]) {
      const H = r.capHeight;
      for (let i = 0; i < r.sdf.length; i++) {
        const d = r.sdf[i];
        // 1.5 px inside the clearance: the soft rim of a droplet right at its limit
        if (d > 0.0065 * H && d < LOGO_SPEC.dotClearance * H - 1.5) {
          expect(r.spray[i]).toBeLessThanOrEqual(0.25);
        }
      }
    }
  }, 30_000);

  it('the hero spray is fine: 99 % of the droplets stay under the radius of 0.0075 H', () => {
    const H = hero.capHeight;
    const droplets: Mask = {
      data: Uint8Array.from(hero.spray, (a, i) => (a > 0.3 && hero.sdf[i] > 0.0065 * H ? 1 : 0)),
      width: hero.width,
      height: hero.height,
    };
    const areas = labelComponents(droplets).areas.sort((a, b) => a - b);
    expect(areas.length).toBeGreaterThan(300);
    const p99 = areas[Math.floor(areas.length * 0.99)];
    expect(p99).toBeLessThanOrEqual(Math.PI * (0.0075 * H) ** 2);
  });

  it('DĚTSKÝ TÁBOR gets a proportionally lighter spray than MALEDIVY', () => {
    const r = hero;
    const H = r.capHeight;
    // the blank pixel rows between the two lines of glyphs
    const inked = (y: number) => {
      for (let x = 0; x < r.width; x++) if (r.glyphs.data[y * r.width + x]) return true;
      return false;
    };
    let first = 0;
    while (!inked(first)) first++;
    let split = first;
    while (inked(split)) split++;
    const band = (from: number, to: number) => {
      let sum = 0;
      let n = 0;
      for (let y = from; y < to; y++) {
        for (let x = 0; x < r.width; x++) {
          const i = y * r.width + x;
          if (r.sdf[i] > 0.02 * H && r.sdf[i] < 0.05 * H) {
            sum += r.spray[i];
            n++;
          }
        }
      }
      return sum / n;
    };
    expect(band(0, split)).toBeLessThan(band(split, r.height) * 0.6);
  });

  it('the spray varies along the word: some stretches are at least 2× denser than others', () => {
    const r = hero;
    const H = r.capHeight;
    const block = Math.round(0.75 * H);
    const means: number[] = [];
    for (let bx = 0; bx + block <= r.width; bx += block) {
      let sum = 0;
      let n = 0;
      for (let y = 0; y < r.height; y++) {
        for (let x = bx; x < bx + block; x++) {
          const i = y * r.width + x;
          if (r.sdf[i] > 0.01 * H && r.sdf[i] < 0.06 * H) {
            sum += r.spray[i];
            n++;
          }
        }
      }
      if (n > 1000) means.push(sum / n);
    }
    expect(means.length).toBeGreaterThanOrEqual(3);
    expect(Math.max(...means) / Math.min(...means)).toBeGreaterThanOrEqual(2);
  });

  it('the nav label is cut in long straight runs, not a wobble', () => {
    const toCss = 46 / nav.height;
    const lengths = nav.polygon
      .map(([x, y], i) => {
        const [nx, ny] = nav.polygon[(i + 1) % nav.polygon.length];
        return Math.hypot(nx - x, ny - y) * toCss;
      })
      .sort((a, b) => a - b);
    expect(nav.polygon.length).toBeLessThanOrEqual(20);
    expect(lengths[Math.floor(lengths.length / 2)]).toBeGreaterThanOrEqual(14);
  });

  it('the hero label has one roof line above the word, no skyline', () => {
    const r = hero;
    const H = r.capHeight;
    // the top edge of the label per column; smaller y is higher
    const top: number[] = [];
    for (let x = 0; x < r.width; x += 8) {
      let y = 0;
      while (y < r.height && r.rgba[(y * r.width + x) * 4 + 3] < 128) y++;
      top.push(y);
    }
    // topographic prominence: how far down until higher ground, on the lower of the two sides
    const prominence = (i: number) => {
      const side = (step: number) => {
        let deepest = top[i];
        for (let j = i + step; j >= 0 && j < top.length; j += step) {
          // a tie goes to the left one's neighbour, so two equal columns are one summit
          if (top[j] < top[i] || (step > 0 && top[j] === top[i])) return deepest - top[i];
          deepest = Math.max(deepest, top[j]);
        }
        return Infinity;
      };
      return Math.min(side(-1), side(1));
    };
    let summits = 0;
    for (let i = 1; i < top.length - 1; i++) {
      const isSummit = top[i] <= top[i - 1] && top[i] < top[i + 1];
      if (isSummit && prominence(i) >= 0.03 * H) summits++;
    }
    expect(summits).toBeLessThanOrEqual(1);
  });

  it('the mist is patchy overspray, not an even glow around the word', () => {
    const r = hero;
    const H = r.capHeight;
    const ring: number[] = [];
    let rough = 0;
    let mean = 0;
    for (let i = 0; i < r.spray.length - 3; i++) {
      if (r.sdf[i] > 0.015 * H && r.sdf[i] < 0.03 * H && r.spray[i] < 0.3) {
        ring.push(r.spray[i]);
        rough += Math.abs(r.spray[i + 3] - r.spray[i]);
        mean += r.spray[i];
      }
    }
    // whole stretches of the contour carry no mist at all
    expect(ring.filter((a) => a < 0.004).length / ring.length).toBeGreaterThanOrEqual(0.25);
    // where there is mist it is grainy: a smooth ring changes by far less over 3 px
    expect(rough / mean).toBeGreaterThanOrEqual(0.25);
  });

  it('the phone hero has its own spray on the same cut: less mist, larger droplets', async () => {
    const phone = await renderLogo('hero', undefined, LOGO_SPEC.spray.heroPhone);
    expect(phone.polygon).toEqual(hero.polygon);
    expect(Buffer.compare(phone.rgba, hero.rgba)).not.toBe(0);
    const H = hero.capHeight;
    const near = (r: Render) => {
      let sum = 0;
      let n = 0;
      for (let i = 0; i < r.spray.length; i++) {
        if (r.sdf[i] > 0.0065 * H && r.sdf[i] < LOGO_SPEC.dotClearance * H - 1.5) {
          sum += r.spray[i];
          n++;
        }
      }
      return sum / n;
    };
    expect(near(phone)).toBeLessThan(near(hero));
    const median = (r: Render) => {
      const droplets: Mask = {
        data: Uint8Array.from(r.spray, (a, i) => (a > 0.3 && r.sdf[i] > 0.0065 * H ? 1 : 0)),
        width: r.width,
        height: r.height,
      };
      const areas = labelComponents(droplets).areas.sort((a, b) => a - b);
      return areas[Math.floor(areas.length / 2)];
    };
    expect(median(phone)).toBeGreaterThan(median(hero) * 1.5);
  }, 60_000);

  it('never paints drips: no ink below the glyph box + 0.12 H', () => {
    for (const r of [nav, hero]) {
      let bottom = 0;
      for (let i = 0; i < r.glyphs.data.length; i++) {
        if (r.glyphs.data[i]) bottom = Math.max(bottom, Math.floor(i / r.width));
      }
      const limit = Math.ceil(bottom + 0.12 * r.capHeight);
      for (let y = limit; y < r.height; y++) {
        for (let x = 0; x < r.width; x++) expect(r.spray[y * r.width + x]).toBe(0);
      }
    }
  });

  it('the gaps between palm leaves stay ≥ 60 % white', () => {
    const r = hero;
    const gaps = close(r.glyphs, 0.02 * r.capHeight);
    let white = 0;
    let n = 0;
    for (let i = 0; i < gaps.data.length; i++) {
      if (gaps.data[i] && !r.glyphs.data[i]) {
        n++;
        if (r.spray[i] < 0.4) white++;
      }
    }
    expect(n).toBeGreaterThan(500);
    expect(white / n).toBeGreaterThanOrEqual(0.6);
  });

  it('the label mean stays within ±2 levels of paper-rim; ink/label contrast ≥ 15', () => {
    for (const r of [nav, hero]) {
      const sum = [0, 0, 0];
      let n = 0;
      for (let i = 0; i < r.spray.length; i++) {
        if (r.spray[i] === 0 && r.rgba[i * 4 + 3] === 255) {
          for (let ch = 0; ch < 3; ch++) sum[ch] += r.rgba[i * 4 + ch];
          n++;
        }
      }
      for (let ch = 0; ch < 3; ch++) expect(Math.abs(sum[ch] / n - RIM[ch])).toBeLessThanOrEqual(2);
    }
    expect(contrastRatio(tokens.colors.ink, tokens.colors['paper-rim'])).toBeGreaterThanOrEqual(15);
  });

  it('the label is transparent outside its polygon of straight scissor runs', () => {
    for (const r of [nav, hero]) {
      expect(r.rgba[3]).toBe(0); // a corner of the bounding box is never paper…
      expect(r.polygon.length).toBeGreaterThanOrEqual(6);
      expect(r.polygon.length).toBeLessThanOrEqual(60);
      let opaque = 0;
      for (let i = 3; i < r.rgba.length; i += 4) if (r.rgba[i] === 255) opaque++;
      expect(opaque / (r.width * r.height)).toBeGreaterThan(0.6);
    }
  });

  it('nav renders only MALEDIVY, hero the whole lockup', () => {
    const H = nav.capHeight;
    // the label's height: the row plus the margin both ways, DP and scissor kinks may trim it a bit
    expect(nav.height / (H * (1 + 2 * LOGO_SPEC.margin.nav))).toBeGreaterThan(0.96);
    expect(nav.height / (H * (1 + 2 * LOGO_SPEC.margin.nav))).toBeLessThan(1.03);
    const lockup = master.rows[1].y1 - master.rows[0].y0;
    expect(hero.height).toBeGreaterThan(lockup);
    expect(hero.height).toBeLessThan(lockup + 2 * LOGO_SPEC.margin.hero * H + 8);
  });

  it('is deterministic', async () => {
    const again = await renderLogo('nav');
    expect(Buffer.compare(again.rgba, nav.rgba)).toBe(0);
    const other = await renderLogo('nav', 99);
    expect(Buffer.compare(other.rgba, nav.rgba)).not.toBe(0);
  }, 60_000);
});

describe('logo outputs', () => {
  let dir: string;
  let metaPath: string;
  let meta: { nav: LogoMeta; hero: LogoMeta; seed: number };
  let first: Map<string, Buffer>;
  const snapshot = (d: string) =>
    new Map(readdirSync(d).map((f) => [f, readFileSync(join(d, f))] as const));

  beforeAll(async () => {
    dir = mkdtempSync(join(tmpdir(), 'logo-'));
    metaPath = join(dir, 'logo.generated.json');
    await writeAll(dir, metaPath);
    meta = JSON.parse(readFileSync(metaPath, 'utf8'));
    first = snapshot(dir);
  }, 180_000);

  it('writes three widths of both formats for both variants, the flat SVG and the JSON', () => {
    for (const variant of ['nav', 'hero'] as const) {
      for (const w of LOGO_SIZES[variant]) {
        for (const ext of ['avif', 'webp']) {
          expect(statSync(join(dir, `logo-${variant}-${w}.${ext}`)).size).toBeGreaterThan(500);
        }
      }
    }
    expect(first.size).toBe(14);
  });

  it('no smaller width is heavier than the budget of the largest', () => {
    for (const variant of ['nav', 'hero'] as const) {
      for (const w of LOGO_SIZES[variant]) {
        const budget = LOGO_BUDGET[variant];
        expect(statSync(join(dir, `logo-${variant}-${w}.avif`)).size).toBeLessThanOrEqual(
          budget.avif,
        );
        expect(statSync(join(dir, `logo-${variant}-${w}.webp`)).size).toBeLessThanOrEqual(
          budget.webp,
        );
      }
    }
  });

  it('the 600 width comes from the phone spray, not from a resize of the desktop one', async () => {
    const desktop = await renderLogo('hero');
    const resized = await encodeLogo(desktop.rgba, desktop.width, desktop.height, 600);
    expect(Buffer.compare(first.get('logo-hero-600.avif')!, resized.avif)).not.toBe(0);
  }, 60_000);

  it('keeps the largest width within budget', () => {
    for (const variant of ['nav', 'hero'] as const) {
      const w = Math.max(...LOGO_SIZES[variant]);
      const budget = LOGO_BUDGET[variant];
      expect(statSync(join(dir, `logo-${variant}-${w}.avif`)).size).toBeLessThanOrEqual(
        budget.avif,
      );
      expect(statSync(join(dir, `logo-${variant}-${w}.webp`)).size).toBeLessThanOrEqual(
        budget.webp,
      );
    }
  });

  it('the committed metadata is what the generator writes now', () => {
    expect(JSON.parse(readFileSync(COMMITTED_META, 'utf8')), 'make brand').toEqual(meta);
  });

  it('describes each variant: sizes, aspect, polygon in % of the label', () => {
    expect(meta.seed).toBe(2027);
    for (const variant of ['nav', 'hero'] as const) {
      const m = meta[variant];
      expect(m.variant).toBe(variant);
      expect(m.sizes).toEqual([...LOGO_SIZES[variant]]);
      expect(m.polygon.length).toBeGreaterThanOrEqual(6);
      expect(m.polygon.length).toBeLessThanOrEqual(60);
      for (const [x, y] of m.polygon) {
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(100);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThanOrEqual(100);
      }
      expect(m.capHeightShare).toBeGreaterThan(0.4);
      expect(m.capHeightShare).toBeLessThan(0.8);
    }
    expect(meta.nav.aspect).toBeGreaterThan(3.5);
    expect(meta.hero.aspect).toBeGreaterThan(2.5);
  });

  it('the flat SVG is one path in the units of the source', () => {
    const svg = first.get('logo-flat.svg')!.toString('utf8');
    expect(svg.match(/<path/g)).toHaveLength(1);
    expect(svg).toContain('viewBox="0 0 4000 800"');
    expect(svg).toContain('fill="#2B1D14"');
    expect(svg.length).toBeLessThan(60_000);
  });

  it('a second run writes the same bytes', async () => {
    const again = mkdtempSync(join(tmpdir(), 'logo-'));
    await writeAll(again, join(again, 'logo.generated.json'));
    const second = snapshot(again);
    for (const [name, bytes] of first)
      expect(Buffer.compare(second.get(name)!, bytes), name).toBe(0);
    rmSync(again, { recursive: true });
    rmSync(dir, { recursive: true });
  }, 180_000);
});
