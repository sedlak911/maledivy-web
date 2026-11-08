import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { contrastRatio } from './lib/contrast';
import { close, labelComponents, type Mask } from './lib/raster';
import {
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
