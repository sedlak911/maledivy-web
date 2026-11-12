import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { type LightingMode, resolveLighting } from '../src/scripts/lighting';
import { seasonOf } from '../src/scripts/weather';

const source = readFileSync(new URL('../src/scripts/head.inline.js', import.meta.url), 'utf8');

/** runs the head script at a given time and returns what it set on <html> and in the storage */
function run(time: string, stored: Record<string, string> = {}) {
  vi.useFakeTimers({ now: new Date(time) });
  const dataset: Record<string, string> = {};
  const storage = { ...stored };
  new Function('document', 'localStorage', 'addEventListener', source)(
    { documentElement: { dataset } },
    {
      getItem: (key: string) => storage[key] ?? null,
      setItem: (key: string, value: string) => {
        storage[key] = value;
      },
    },
    () => undefined,
  );
  vi.useRealTimers();
  return Object.assign(dataset, { storage });
}

describe('the head script', () => {
  it.each(Array.from({ length: 12 }, (_, month) => month))(
    'agrees with the page on the season of month %i',
    (month) => {
      const date = new Date(2026, month, 15, 12);
      expect(run(date.toISOString()).season).toBe(seasonOf(date));
    },
  );

  it('is dark in a midnight of any month and light at noon', () => {
    for (let month = 0; month < 12; month++) {
      expect(run(new Date(2026, month, 15, 0).toISOString()).lighting).toBe('night');
      expect(run(new Date(2026, month, 15, 12).toISOString()).lighting).toBe('day');
    }
  });

  it('and lighting.ts agree', () => {
    const noon = new Date(2026, 5, 15, 12);
    const midnight = new Date(2026, 5, 15, 0);
    const modes: LightingMode[] = ['auto', 'den', 'noc'];
    for (const [date, clockNight] of [
      [noon, false],
      [midnight, true],
    ] as const) {
      const now = date.getTime();
      for (const mode of modes) {
        const base = mode === 'den' ? 'd' : mode === 'noc' ? 'n' : clockNight ? 'n' : 'd';
        const overrides = [
          null,
          'd' + base + (now - 3.6e6),
          'n' + base + (now - 3.6e6),
          'd' + (base === 'd' ? 'n' : 'd') + (now - 3.6e6),
          'n' + base + (now - 6e7 - 1),
          'zz',
        ];
        for (const override of overrides) {
          const stored: Record<string, string> = {};
          if (mode !== 'auto') stored['lighting-mode'] = mode;
          if (override !== null) stored.lighting = override;
          const dataset = run(date.toISOString(), stored);
          expect(dataset.lighting, `${mode} ${clockNight} ${override}`).toBe(
            resolveLighting({ mode, clockNight, override, now }),
          );
          expect(dataset.lightingMode).toBe(mode);
        }
      }
    }
  });

  it('old and broken stored values fall back safely', () => {
    const noon = new Date(2026, 5, 15, 12).toISOString();
    const broken = run(noon, { 'lighting-mode': 'x' });
    expect(broken.lightingMode).toBe('auto');
    expect(broken.lighting).toBe('day');
    // a notice id from before the list was a list stays closed
    expect(run(noon, { 'notice-closed': 'oznameni-2027' }).noticeClosed).toBe('oznameni-2027');
    expect(run(noon, { 'notice-closed': 'a b' }).noticeClosed).toBe('a b');
    const garbage = run(noon, { lighting: 'zz' });
    expect(garbage.lighting).toBe('day');
    expect(garbage.storage.lighting).toBeFalsy();
  });

  it('a stored pause is on before the first paint', () => {
    const noon = new Date(2026, 5, 15, 12).toISOString();
    expect(run(noon, { 'motion-paused': '1' }).motion).toBe('paused');
    expect(run(noon, { 'motion-paused': '0' }).motion).toBeUndefined();
    expect(run(noon).motion).toBeUndefined();
  });
});
