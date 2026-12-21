import { describe, expect, it } from 'vitest';
import { lightOf } from './photo-light';

const of = (...colours: [number, number, number][]) => lightOf(Uint8Array.from(colours.flat()));
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

describe('the light of a photo in the hall (ADR 0046)', () => {
  it('a fire in the dark lights the hall orange, not black', () => {
    const [r, g, b] = rgb(of([4, 3, 2], [4, 3, 2], [4, 3, 2], [250, 140, 30]));
    expect(r).toBeGreaterThan(170);
    expect(r).toBeGreaterThan(g!);
    expect(g).toBeGreaterThan(b!);
  });

  it('a fire in a blue dusk gives one of the two lights, never a grey between them', () => {
    const light = rgb(of(...Array(6).fill([60, 90, 140]), ...Array(5).fill([250, 140, 30])));
    expect(Math.max(...light) - Math.min(...light)).toBeGreaterThan(60);
  });

  it('a white fog does not glare, a black photo still gives a little light', () => {
    expect(Math.max(...rgb(of([250, 250, 250])))).toBeLessThan(180);
    expect(Math.min(...rgb(of([0, 0, 0])))).toBeGreaterThan(110);
  });

  it('is the same at every build', () => {
    expect(of([10, 60, 120], [90, 90, 20])).toBe(of([10, 60, 120], [90, 90, 20]));
  });
});
