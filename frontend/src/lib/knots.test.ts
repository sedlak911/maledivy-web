import { describe, expect, it } from 'vitest';
import { crossings, KNOTS, runs, type KnotStep } from './knots';

const steps = Object.entries(KNOTS).flatMap(([name, list]) =>
  list.map((step, i) => [`${name} ${i + 1}`, step] as const),
);

/** which rope lies on top where two runs cross, from the order the runs are laid in */
function top(step: KnotStep, at: { rope: string; share: number }[]): string {
  const laid = at.map(({ rope, share }) =>
    step.runs.findLastIndex((r) => r.rope === rope && share >= r.from && share <= r.to),
  );
  expect(Math.min(...laid), 'both ropes are drawn there').toBeGreaterThanOrEqual(0);
  expect(laid[0], 'one of them lies over the other').not.toBe(laid[1]);
  return laid[0]! > laid[1]! ? at[0]!.rope : at[1]!.rope;
}

describe('the knots', () => {
  it('every stretch of every rope is laid, none twice under the other', () => {
    for (const [name, step] of steps) {
      for (const rope of Object.keys(step.ropes)) {
        const laid = step.runs.filter((r) => r.rope === rope).toSorted((a, b) => a.from - b.from);
        expect(laid[0]!.from, `${name} ${rope}`).toBe(0);
        let reached = 0;
        for (const { from, to } of laid) {
          expect(from, `${name} ${rope}: a gap at ${reached}`).toBeLessThanOrEqual(reached);
          reached = Math.max(reached, to);
        }
        expect(reached, `${name} ${rope}`).toBe(100);
      }
    }
  });

  it('a reef knot: each rope goes under both strands of the other’s loop, over them inside', () => {
    const [half, reef] = KNOTS.ambulak;
    const over = (step: KnotStep) =>
      crossings(step, 'a', 'b')
        .toSorted((p, q) => p.y - q.y || p.x - q.x)
        .map(({ a, b }) =>
          top(step, [
            { rope: 'a', share: a },
            { rope: 'b', share: b },
          ]),
        );
    // the first half: three crossings that alternate
    expect(crossings(half!, 'a', 'b')).toHaveLength(3);
    const byX = crossings(half!, 'a', 'b').toSorted((p, q) => p.x - q.x);
    expect(
      byX.map(({ a, b }) =>
        top(half!, [
          { rope: 'a', share: a },
          { rope: 'b', share: b },
        ]),
      ),
    ).toEqual(['a', 'b', 'a']);
    // the whole: the same three above and below, mirrored, which a granny knot has not
    expect(over(reef!).toSorted()).toEqual(['a', 'a', 'a', 'a', 'b', 'b']);
    const rows = crossings(reef!, 'a', 'b');
    const middle = rows.filter(({ x }) => Math.abs(x - 120) < 5);
    expect(middle).toHaveLength(2);
    for (const { a, b } of middle)
      expect(
        top(reef!, [
          { rope: 'a', share: a },
          { rope: 'b', share: b },
        ]),
      ).toBe('b');
  });

  it('a bowline: up through the loop from below, behind the standing rope and back down', () => {
    const last = KNOTS.dracak.at(-1)!;
    // by the way of the rope: at each crossing, whether its later part lies over or under
    const way = crossings(last, 'a', 'a')
      .toSorted((p, q) => p.b - q.b)
      .map(({ a, b }) => {
        const [first, later] = [a, b].map((share) =>
          last.runs.findLastIndex((r) => share >= r.from && share <= r.to),
        );
        return later! > first! ? 'over' : 'under';
      });
    // the loop closes over the standing rope; then the end: under the rim, over the rim, behind the
    // standing rope, over it, over the rim and under the rim
    expect(way).toEqual(['over', 'under', 'over', 'under', 'over', 'over', 'under']);
  });

  it('a clove hitch: both ends lie under the turn that crosses them', () => {
    const last = KNOTS.lodak.at(-1)!;
    expect(last.runs.at(-1)!.rope).toBe('b');
    expect(crossings(last, 'a', 'b')).toHaveLength(1);
    expect(crossings(last, 'c', 'b')).toHaveLength(1);
    expect(crossings(last, 'a', 'c')).toHaveLength(0);
  });

  it('a run is a piece of its rope: it begins and ends on it', () => {
    const line = 'M0 0C10 0 20 0 30 0C40 0 50 0 60 0';
    expect(runs(line, 0, 100)).toBe('M0 0C10 0 20 0 30 0C40 0 50 0 60 0');
    expect(runs(line, 50, 100)).toMatch(/^M30 0C.* 60 0$/);
    expect(runs(line, 25, 75)).toMatch(/^M15 0C.* 45 0$/);
  });
});
