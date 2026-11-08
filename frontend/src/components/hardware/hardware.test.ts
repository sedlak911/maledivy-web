import { describe, expect, it } from 'vitest';
import { washiPalette, washiPrint, washiStyle } from './hardware';

describe('washi (spec § 4.4)', () => {
  it('each page gets 2–3 washi tones, always the same ones', () => {
    for (const path of ['/', '/lab/paper', '/galerie', '/turnusy', '/kontakt']) {
      const palette = washiPalette(path);
      expect(palette.length).toBeGreaterThanOrEqual(2);
      expect(palette.length).toBeLessThanOrEqual(3);
      expect(new Set(palette).size).toBe(palette.length);
      expect(washiPalette(path)).toEqual(palette);
    }
  });

  it('a trailing slash is the same page: the dev server and the build agree', () => {
    expect(washiPalette('/lab/hardware/')).toEqual(washiPalette('/lab/hardware'));
    expect(washiStyle(5, '/galerie/')).toBe(washiStyle(5, '/galerie'));
  });

  it('pages do not all share one palette', () => {
    const paths = ['/', '/lab/paper', '/galerie', '/turnusy', '/kontakt', '/tym', '/pribeh'];
    expect(new Set(paths.map((p) => washiPalette(p).join())).size).toBeGreaterThan(1);
  });

  it('a page uses only its palette, and seeds reach every tone of it', () => {
    const palette = washiPalette('/lab/hardware');
    const seen = new Set(
      Array.from(
        { length: 60 },
        (_, s) => washiStyle(s, '/lab/hardware').match(/--washi: var\(--paper-(\w+)\)/)![1],
      ),
    );
    expect([...seen].sort()).toEqual([...palette].sort());
  });

  it('washi is 40–50 % wide and keeps off level on screen like plain tape', () => {
    for (let s = 0; s < 60; s++) {
      const style = washiStyle(s, '/', 2.5);
      const width = +style.match(/--tape-width: ([\d.]+)%/)![1];
      expect(width).toBeGreaterThanOrEqual(40);
      expect(width).toBeLessThanOrEqual(50);
      const rotate = +style.match(/--tape-rotate: (-?[\d.]+)deg/)![1];
      expect(Math.abs(2.5 + rotate)).toBeGreaterThanOrEqual(2);
    }
  });

  it('all three prints occur', () => {
    expect(new Set(Array.from({ length: 60 }, (_, s) => washiPrint(s))).size).toBe(3);
  });
});
