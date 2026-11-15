import { describe, expect, it } from 'vitest';
import { chosenOver, type LightingMode, readMode, resolveLighting, setLighting } from './lighting';

const NOW = 1_800_000_000_000;
const HOUR = 3.6e6;

describe('resolveLighting', () => {
  const modes: LightingMode[] = ['auto', 'den', 'noc'];
  const base = (mode: LightingMode, clockNight: boolean) =>
    mode === 'den' ? 'd' : mode === 'noc' ? 'n' : clockNight ? 'n' : 'd';
  const name = (b: string) => (b === 'n' ? 'night' : 'day');

  for (const mode of modes) {
    for (const clockNight of [false, true]) {
      const b = base(mode, clockNight);
      const other = b === 'n' ? 'd' : 'n';
      const run = (override: string | null) =>
        resolveLighting({ mode, clockNight, override, now: NOW });
      const label = `${mode}, clock ${clockNight ? 'night' : 'day'}`;

      it(`${label}: no choice gives the base`, () => {
        expect(run(null)).toBe(name(b));
      });
      it(`${label}: a fresh choice of the same base flips it`, () => {
        expect(run(other + b + (NOW - HOUR))).toBe(name(other));
      });
      it(`${label}: a choice of another base does not count`, () => {
        expect(run(other + other + (NOW - HOUR))).toBe(name(b));
      });
      it(`${label}: a choice older than 16.7 h does not count`, () => {
        expect(run(other + b + (NOW - 6e7 - 1))).toBe(name(b));
      });
      it(`${label}: a broken choice does not count`, () => {
        for (const bad of ['', 'zz', 'x', 'nn', other + b + 'abc', other + b]) {
          expect(run(bad)).toBe(name(b));
        }
      });
    }
  }

  it('a fixed look holds against the clock', () => {
    expect(resolveLighting({ mode: 'noc', clockNight: false, override: null, now: NOW })).toBe(
      'night',
    );
    expect(resolveLighting({ mode: 'den', clockNight: true, override: null, now: NOW })).toBe(
      'day',
    );
  });
});

// what a page that catches up later asks (weather.ts): does the sun's choice still count?
describe('chosenOver', () => {
  it('gives the chosen letter while it counts, and nothing once it does not', () => {
    expect(chosenOver(`nd${NOW - HOUR}`, 'd', NOW)).toBe('n');
    expect(chosenOver(`dd${NOW - HOUR}`, 'd', NOW)).toBe('d');
    expect(chosenOver(`nd${NOW - 6e7 + 1}`, 'd', NOW)).toBe('n');
    expect(chosenOver(`nd${NOW - 6e7}`, 'd', NOW)).toBeNull();
    expect(chosenOver(`nd${NOW - HOUR}`, 'n', NOW)).toBeNull();
    expect(chosenOver(null, 'd', NOW)).toBeNull();
    // the head shows day for any letter but n (code review Z9, Z18)
    expect(chosenOver(`xd${NOW - HOUR}`, 'd', NOW)).toBe('d');
    expect(chosenOver(`xn${NOW - HOUR}`, 'n', NOW)).toBe('d');
    for (const broken of ['n', 'nd', 'xd1', 'ndx']) {
      expect(chosenOver(broken, 'd', NOW), broken).toBeNull();
    }
  });
});

describe('readMode', () => {
  const store = (value: string | null) => ({ getItem: () => value });
  it('reads the two fixed modes', () => {
    expect(readMode(store('den'))).toBe('den');
    expect(readMode(store('noc'))).toBe('noc');
  });
  it('falls back to auto for missing, unknown and unreadable', () => {
    expect(readMode(store(null))).toBe('auto');
    expect(readMode(store('x'))).toBe('auto');
    expect(readMode(null)).toBe('auto');
    expect(
      readMode({
        getItem: () => {
          throw new Error('blocked');
        },
      }),
    ).toBe('auto');
  });
});

describe('setLighting', () => {
  it('the latest call wins over a soft change that is still pending', () => {
    const pending: (() => void)[] = [];
    const root = {
      dataset: { lighting: 'day' } as Record<string, string>,
      ownerDocument: { startViewTransition: (cb: () => void) => pending.push(cb) },
    } as unknown as HTMLElement;
    setLighting(root, 'night', true);
    setLighting(root, 'day', false);
    for (const paint of pending) paint();
    expect(root.dataset.lighting).toBe('day');
  });

  /** a page whose soft change waits for its transition, and the head script writing meanwhile */
  const waiting = () => {
    const pending: (() => void)[] = [];
    const root = {
      dataset: { lighting: 'day', lightingMode: 'auto' } as Record<string, string>,
      ownerDocument: { startViewTransition: (cb: () => void) => pending.push(cb) },
    } as unknown as HTMLElement;
    return { root, paint: () => pending.forEach((paint) => paint()) };
  };

  it('a soft change still pending yields to a look chosen in the settings meanwhile', () => {
    // the weather's real sunset says night; before its fade runs the visitor chooses Den
    const { root, paint } = waiting();
    setLighting(root, 'night', true);
    root.dataset.lightingMode = 'den';
    paint();
    expect(root.dataset.lighting).toBe('day');
  });

  it('a soft change still pending yields to a click on the sun meanwhile', () => {
    const { root, paint } = waiting();
    setLighting(root, 'night', true);
    root.dataset.lightingChosen = '';
    paint();
    expect(root.dataset.lighting).toBe('day');
  });

  it('a soft change with nothing in between still lands', () => {
    const { root, paint } = waiting();
    setLighting(root, 'night', true);
    paint();
    expect(root.dataset.lighting).toBe('night');
  });
});
