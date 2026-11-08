import { describe, expect, it } from 'vitest';
import { mulberry32, valueNoise1d } from './noise';

describe('mulberry32', () => {
  it('is deterministic and uniform in [0,1)', () => {
    const a = mulberry32(7);
    const b = mulberry32(7);
    const xs = Array.from({ length: 1000 }, () => a());
    expect(xs).toEqual(Array.from({ length: 1000 }, () => b()));
    expect(Math.min(...xs)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...xs)).toBeLessThan(1);
    const mean = xs.reduce((s, v) => s + v, 0) / xs.length;
    expect(mean).toBeGreaterThan(0.45);
    expect(mean).toBeLessThan(0.55);
  });
});

describe('valueNoise1d', () => {
  it('stays within [-1, 1] and is continuous', () => {
    const n = valueNoise1d(3);
    let prev = n(0);
    for (let t = 0.001; t < 20; t += 0.001) {
      const v = n(t);
      expect(v).toBeGreaterThanOrEqual(-1);
      expect(v).toBeLessThanOrEqual(1);
      expect(Math.abs(v - prev)).toBeLessThan(0.05);
      prev = v;
    }
  });

  it('is periodic when a period is given', () => {
    const n = valueNoise1d(5, 16);
    expect(n(0.37)).toBeCloseTo(n(16.37), 10);
    expect(n(3)).toBeCloseTo(n(19), 10);
  });

  it('differs between seeds', () => {
    expect(valueNoise1d(1)(2.5)).not.toBe(valueNoise1d(2)(2.5));
  });
});
