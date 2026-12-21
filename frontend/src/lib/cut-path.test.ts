import { describe, expect, it } from 'vitest';
import { disc, movePath, parsePath, pathBox, steps } from './cut-path';

describe('paths of paper pieces', () => {
  it('reads every command as the absolute one it stands for', () => {
    expect(parsePath('M10 10h5v5l-5 0z')).toEqual([
      { code: 'M', n: [10, 10] },
      { code: 'L', n: [15, 10] },
      { code: 'L', n: [15, 15] },
      { code: 'L', n: [10, 15] },
      { code: 'Z', n: [] },
    ]);
    // T mirrors the control point before it, numbers after M are lines
    expect(parsePath('M0 0Q5 10 10 0T20 0')[2]).toEqual({ code: 'Q', n: [15, -10, 20, 0] });
    expect(parsePath('M0 0 4 4').map(({ code }) => code)).toEqual(['M', 'L']);
    expect(() => parsePath('M1 2 3')).toThrow('wrong count');
  });

  it('moves, scales and mirrors, the arcs too', () => {
    expect(movePath('M0 0H10V10Z', 100, 50, 2)).toBe('M100 50L120 50L120 70Z');
    expect(movePath('M0 0H10', 100, 0, 1, true)).toBe('M100 0L90 0');
    const circle = movePath(disc(10, 10, 10), 50, 0, 1, true);
    expect(pathBox(circle)).toEqual(expect.objectContaining({ x: 29, width: 22 }));
  });

  it('writes a path in steps, so copies of one thing are the same text wherever they stand', () => {
    const tree = 'M10 0L20.5 30Q15 35 0 30Z';
    expect(steps(tree)).toBe('M10 0l10.5 30q-5.5 5-20.5 0z');
    const [a, b] = [movePath(tree, 100, 40, 0.7), movePath(tree, 613.4, 87.6, 0.7)].map((d) =>
      steps(d).replace(/^M[^a-z]*/, ''),
    );
    expect(a).toBe(b);
    expect(parsePath(steps(tree))).toEqual(parsePath(tree));
  });

  it('measures the curve, not its control points', () => {
    expect(pathBox(disc(50, 50, 20))).toEqual({ x: 29, y: 29, width: 42, height: 42 });
    const { height } = pathBox('M0 0Q50 100 100 0');
    expect(height).toBeGreaterThan(49);
    expect(height).toBeLessThan(54);
  });
});
