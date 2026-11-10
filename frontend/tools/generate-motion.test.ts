import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { settleEasing, settleSamples, swingEasing, swingSamples } from './generate-motion';

const generatedCss = readFileSync(resolve(__dirname, '../src/styles/motion.generated.css'), 'utf8');

describe('swingEasing (spec § 4.8, principle 5)', () => {
  const s = swingSamples();

  it('has 24 points from 0 to 1', () => {
    expect(s).toHaveLength(24);
    expect(s[0]).toBe(0);
    expect(s.at(-1)).toBe(1);
  });

  it('peaks at 3.33, so Δ .6° reaches 2° and no further', () => {
    expect(Math.max(...s)).toBeCloseTo(3.33, 2);
    expect(Math.max(...s) * 0.6).toBeLessThanOrEqual(2.001);
  });

  it('swings back past the start and settles', () => {
    expect(Math.min(...s)).toBeLessThan(0);
    expect(Math.abs(s[21] - 1)).toBeLessThan(0.2);
  });

  it('is a linear() of those points, written to the generated sheet', () => {
    expect(swingEasing()).toMatch(/^linear\(0, .*, 1\)$/);
    expect(generatedCss).toContain(`--ease-swing: ${swingEasing()};`);
  });

  it('is deterministic', () => {
    expect(swingEasing()).toBe(swingEasing());
  });
});

// the owner, 2026-11-10: the sun and the moon stopped dead where they came up
describe('settleEasing: a piece comes up, goes a little past and comes to rest', () => {
  const s = settleSamples();

  it('has 24 points from 0 to 1, never below the start', () => {
    expect(s).toHaveLength(24);
    expect(s[0]).toBe(0);
    expect(s.at(-1)).toBe(1);
    expect(Math.min(...s)).toBeGreaterThanOrEqual(0);
  });

  it('goes 4 % past its place, no more', () => {
    expect(Math.max(...s)).toBeGreaterThan(1.03);
    expect(Math.max(...s)).toBeLessThanOrEqual(1.04);
  });

  it('is all but still at the end, so it never stops dead', () => {
    expect(Math.abs(s.at(-1)! - s.at(-2)!)).toBeLessThan(0.005);
  });

  it('starts quickly, as out of the sea', () => {
    expect(s[1]).toBeGreaterThan(0.1);
  });

  it('is a linear() of those points, written to the generated sheet', () => {
    expect(settleEasing()).toMatch(/^linear\(0, .*, 1\)$/);
    expect(generatedCss).toContain(`--ease-settle: ${settleEasing()};`);
  });
});
