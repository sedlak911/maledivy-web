import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { generateStrip, roughenPath, stripProfile, type StripStyle } from './generate-edges';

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

describe('stripProfile', () => {
  for (const style of ['torn', 'deckle', 'pinking'] as StripStyle[]) {
    it(`${style}: seamless (first y equals last y) and inside the strip depth`, () => {
      const ys = stripProfile(style, 1, 640, 24);
      expect(ys[0]).toBeCloseTo(ys[ys.length - 1], 6);
      expect(Math.min(...ys)).toBeGreaterThanOrEqual(0);
      expect(Math.max(...ys)).toBeLessThanOrEqual(24);
    });
  }

  it('torn uses at least half of the depth', () => {
    const ys = stripProfile('torn', 1, 640, 24);
    const range = Math.max(...ys) - Math.min(...ys);
    expect(range).toBeGreaterThanOrEqual(12);
    expect(range).toBeLessThanOrEqual(24);
  });

  it('is deterministic per seed', () => {
    expect(stripProfile('torn', 2, 640, 24)).toEqual(stripProfile('torn', 2, 640, 24));
    expect(stripProfile('torn', 2, 640, 24)).not.toEqual(stripProfile('torn', 3, 640, 24));
  });
});

describe('generateStrip', () => {
  it('emits a black SVG with the right viewBox', () => {
    const svg = generateStrip('torn', 'top', 1);
    expect(svg).toContain('viewBox="0 0 640 24"');
    expect(svg).toContain('fill="#000"');
    expect(svg).toMatch(/<path [^>]*d="M/);
  });

  it('top strip keeps the bottom corners, bottom strip keeps the top corners', () => {
    expect(generateStrip('torn', 'top', 1)).toMatch(/L640 24 L0 24 Z/);
    expect(generateStrip('torn', 'bottom', 1)).toMatch(/^.*M0 0 L640 0/s);
  });
});

describe('roughenPath', () => {
  it('samples the cloud densely and keeps the silhouette', () => {
    const d = roughenPath(cloudD, 'torn', 1);
    const pts = points(d);
    expect(pts.length).toBeGreaterThanOrEqual(100);
    const original = bbox([
      [60, 40],
      [520, 250],
    ]); // cloud control-point extent, generous
    const rough = bbox(pts);
    expect(rough.w).toBeLessThanOrEqual(original.w + 8); // 2 × torn amplitude
    expect(rough.h).toBeLessThanOrEqual(original.h + 8);
  });

  it('is deterministic per seed and closes the path', () => {
    const a = roughenPath(cloudD, 'cut', 9);
    expect(a).toBe(roughenPath(cloudD, 'cut', 9));
    expect(a).not.toBe(roughenPath(cloudD, 'cut', 10));
    expect(a.trim().endsWith('Z')).toBe(true);
  });
});
