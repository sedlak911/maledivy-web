import { describe, expect, it } from 'vitest';
import { STOPS_2027 } from '../theme/2027/film';
import { story } from '../theme/2027/story';
import {
  glide,
  type Glide,
  holdSeconds,
  nextStop,
  NO_PUSH,
  type Push,
  pushed,
} from './film-scroll';

describe('the stops of a film (one scroll, one line)', () => {
  const stops = [0, 6, 13, 100];

  it('a step leads to the next stop in its direction and to none past either end', () => {
    expect(nextStop(stops, 0, 1)).toBe(6);
    expect(nextStop(stops, 6.2, 1)).toBe(13);
    expect(nextStop(stops, 9, -1)).toBe(6);
    expect(nextStop(stops, 6.3, -1)).toBe(0);
    expect(nextStop(stops, 100, 1)).toBeUndefined();
    expect(nextStop(stops, 0.2, -1)).toBeUndefined();
  });

  it('a film that plays by itself waits long enough for its longest line to be read', () => {
    expect(holdSeconds('A pak mu zapálil loď.')).toBeCloseTo(1.2 + 5 / 2.6);
    for (const line of story.zabery) {
      expect(holdSeconds(line), line).toBeGreaterThan(line.length / 18);
      expect(holdSeconds(line), line).toBeLessThan(12);
    }
  });

  it('the film of 2027 stops at the top, once in every line and at the end, in order', () => {
    expect(STOPS_2027[0]).toBe(0);
    expect(STOPS_2027.at(-1)).toBe(100);
    expect(STOPS_2027.length).toBe(story.zabery.length + 1);
    expect([...STOPS_2027].sort((a, b) => a - b)).toEqual([...STOPS_2027]);
  });
});

describe('one smooth move (ADR 0045)', () => {
  const run = (start: Glide, target: number, ease: number, top: number, fps = 60) => {
    const path = [start];
    while (path.length < 2000 && Math.abs(path.at(-1)!.at - target) > 0.01) {
      path.push(glide(path.at(-1)!, target, ease, top, 1 / fps));
    }
    return path;
  };

  it('arrives without running past, and as fast on a slow screen as on a quick one', () => {
    const seconds = [30, 60, 120].map((fps) => {
      const path = run({ at: 0, speed: 0 }, 7, 0.62, 5, fps);
      expect(Math.max(...path.map(({ at }) => at))).toBeLessThanOrEqual(7);
      return path.length / fps;
    });
    expect(seconds[1]).toBeGreaterThan(1.4);
    expect(seconds[1]).toBeLessThan(4);
    expect(Math.max(...seconds) - Math.min(...seconds)).toBeLessThan(0.3);
  });

  it('never jumps: the next push takes over at the speed the picture has', () => {
    const half = run({ at: 0, speed: 0 }, 7, 0.62, 5).slice(0, 50);
    const on = run(half.at(-1)!, 14, 0.22, 9);
    const at = [...half, ...on.slice(1)].map((place) => place.at);
    const steps = at.slice(1).map((place, i) => place - at[i]!);
    // the change of speed from one frame to the next, in units
    const jolts = steps.slice(1).map((step, i) => Math.abs(step - steps[i]!));
    expect(Math.max(...jolts)).toBeLessThan(0.05);
  });
});

describe('what is one push of the wheel (ADR 0045)', () => {
  /** plays moves of the wheel, `every` ms apart, into a push held by a line from the start */
  const play = (deltas: number[], every: number, start: Push = NO_PUSH) => {
    let push = start;
    let fresh = 0;
    deltas.forEach((delta, i) => {
      const next = pushed(push, delta, 1000 + i * every);
      push = next.push;
      if (next.fresh) fresh++;
      const now = 1000 + i * every;
      push.held ??= now;
      // the picture needs about a second to get to the line
      if (now - push.held >= 1000) push.stood ??= now;
    });
    return fresh;
  };

  it('a hard flick of a touchpad with all its coasting is one push', () => {
    const flick = [4, 20, 60, 120, 180, ...Array.from({ length: 90 }, (_, i) => 180 * 0.95 ** i)];
    expect(play(flick, 16)).toBe(1);
  });

  it('a new flick into the coasting of the last one is a new push', () => {
    const coasting = Array.from({ length: 40 }, (_, i) => 180 * 0.93 ** i);
    expect(play([...coasting, 30, 80, 140], 16)).toBe(2);
  });

  it('a pause, or a turn back, begins a new push', () => {
    expect(play([100, 100], 200)).toBe(2);
    expect(play([100, -100], 20)).toBe(2);
  });

  // [gap in ms, delta]: a touchpad's coasting ends in ones, further and further apart
  const timed = (moves: readonly (readonly [number, number])[]) => {
    let push = NO_PUSH;
    let now = 1000;
    return moves.filter(([gap, delta]) => {
      now += gap;
      const next = pushed(push, delta, now);
      push = next.push;
      return next.fresh;
    }).length;
  };
  const flick = [2, 8, 14, 12, 9, 6, 4, 3, 2, 2, 1].map((delta) => [16, delta] as const);

  it('the last ones of the coasting are no push of their own, however far apart', () => {
    expect(timed([...flick, [60, 1], [120, 1], [170, 1], [240, 1], [300, 1]])).toBe(1);
  });

  it('a finger that trembles back as it leaves the touchpad does not turn the film back', () => {
    expect(timed([...flick, [30, -1], [30, -2], [30, -1]])).toBe(1);
  });

  it('after a rest the gentlest move is a push again', () => {
    expect(timed([...flick, [600, 1]])).toBe(2);
    expect(timed([...flick, [200, 6]])).toBe(2);
  });

  it('a mouse wheel turned on and on goes from line to line, with a rest at each', () => {
    const turns = play(
      Array.from({ length: 40 }, () => 100),
      100,
    );
    expect(turns).toBeGreaterThanOrEqual(2);
    expect(turns).toBeLessThanOrEqual(3);
  });
});
