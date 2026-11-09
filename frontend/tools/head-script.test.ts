import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { seasonOf } from '../src/scripts/weather';

const source = readFileSync(new URL('../src/scripts/head.inline.js', import.meta.url), 'utf8');

/** runs the head script at a given time and returns what it set on <html> */
function run(time: string) {
  vi.useFakeTimers({ now: new Date(time) });
  const dataset: Record<string, string> = {};
  new Function('document', 'localStorage', 'addEventListener', source)(
    { documentElement: { dataset } },
    { getItem: () => null, setItem: () => undefined },
    () => undefined,
  );
  vi.useRealTimers();
  return dataset;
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
});
