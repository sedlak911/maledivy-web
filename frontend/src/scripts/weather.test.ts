import { describe, expect, it } from 'vitest';
import {
  labelOf,
  parseWeather,
  phaseOf,
  readWeather,
  seasonOf,
  weatherScene,
  type Weather,
} from './weather';

const NOW = new Date('2026-07-15T12:00:00+02:00');
const cas = Math.floor(NOW.getTime() / 1000);
const base: Weather = { cas, teplota: 18.4, kod: 0, oblacnost: 0, vitr: 0, den: true };
const scene = (over: Partial<Weather>) => weatherScene({ ...base, ...over });

describe('what the weather means for the collage', () => {
  it.each([
    [{ kod: 0, oblacnost: 0 }, 0, 'jasno', false],
    [{ kod: 1, oblacnost: 19 }, 2, 'jasno', false],
    [{ kod: 2, oblacnost: 50 }, 4, 'polojasno', false],
    [{ kod: 3, oblacnost: 80 }, 6, 'oblačno', false],
    [{ kod: 3, oblacnost: 100 }, 8, 'zataženo', true],
  ] as const)('%o: %i clouds, %s', (over, mraky, popis, zatazeno) => {
    const result = scene(over);
    expect(result.mraky).toBe(mraky);
    expect(result.popis).toBe(popis);
    expect(result.zatazeno).toBe(zatazeno);
    expect(result.srazky).toBeUndefined();
  });

  it.each([
    [45, 'mlha', 'mlha'],
    [48, 'mlha', 'mlha'],
    [51, 'dest', 'déšť'],
    [61, 'dest', 'déšť'],
    [66, 'dest', 'déšť'],
    [80, 'dest', 'déšť'],
    [71, 'snih', 'sníh'],
    [77, 'snih', 'sníh'],
    [86, 'snih', 'sníh'],
    [95, 'bourka', 'bouřka'],
    [99, 'bourka', 'bouřka'],
  ] as const)('code %i is %s', (kod, srazky, popis) => {
    const result = scene({ kod, oblacnost: 40 });
    expect(result.srazky).toBe(srazky);
    expect(result.popis).toBe(popis);
  });

  it('rain, snow and storm come with a full sky, fog hides the sky but keeps its clouds', () => {
    expect(scene({ kod: 61, oblacnost: 40 }).zatazeno).toBe(true);
    expect(scene({ kod: 61, oblacnost: 40 }).mraky).toBe(8);
    expect(scene({ kod: 45, oblacnost: 40 }).zatazeno).toBe(true);
    expect(scene({ kod: 45, oblacnost: 40 }).mraky).toBe(3);
  });

  it('an unknown code goes by the clouds alone', () => {
    expect(scene({ kod: 42, oblacnost: 50 }).srazky).toBeUndefined();
    expect(scene({ kod: 42, oblacnost: 50 }).popis).toBe('polojasno');
  });

  it.each([
    [0, 0.6],
    [20, 1.6],
    [100, 2.5],
  ])('wind of %i km/h runs the loops at %f', (vitr, rate) => {
    expect(scene({ vitr }).vitr).toBeCloseTo(rate);
  });

  // review P32: when it blows, the palm leaves flap, wider than their idle sway
  it.each([
    [0, 0],
    [10, 0],
    [30, 0.5],
    [50, 1],
    [100, 1],
  ])('wind of %i km/h flaps the palm leaves at %f of a gale', (vitr, gust) => {
    expect(scene({ vitr }).poryv).toBeCloseTo(gust);
  });
});

describe('the label', () => {
  it('says what the data says', () => {
    const plain = (w: Partial<Weather>) =>
      labelOf({ ...base, ...w }, scene(w)).replaceAll(' ', ' ');
    expect(plain({ teplota: 18.4, kod: 2, oblacnost: 50 })).toBe('V Borači teď: 18 °C, polojasno');
    expect(plain({ teplota: -3.2, kod: 71 })).toBe('V Borači teď: −3 °C, sníh');
    expect(plain({ teplota: -0.2 })).toBe('V Borači teď: 0 °C, jasno');
  });
});

describe('what comes from the server', () => {
  const good = { cas, teplota: 18, kod: 2, oblacnost: 50, vitr: 3, den: true };

  it('takes good data', () => {
    expect(parseWeather(good, NOW)).toEqual(good);
    expect(parseWeather({ ...good, vychod: 1, zapad: 2 }, NOW)?.zapad).toBe(2);
  });

  it.each([
    ['nothing', null],
    ['a string', 'x'],
    ['no temperature', { ...good, teplota: undefined }],
    ['a word for a number', { ...good, kod: 'x' }],
    ['no number at all', { ...good, vitr: Number.NaN }],
    ['four hours old', { ...good, cas: cas - 4 * 3600 }],
    ['from the future', { ...good, cas: cas + 3600 }],
  ])('refuses %s', (_, json) => {
    expect(parseWeather(json, NOW)).toBeUndefined();
  });

  it.each([
    ['empty', null, null],
    ['words', '05:10', '21:00'],
    ['half there', 1, null],
  ])('drops sun times that are %s and keeps the rest', (_, vychod, zapad) => {
    // a null sunrise would make the whole day night, a string sunset the whole night day
    const parsed = parseWeather({ ...good, vychod, zapad }, NOW);
    expect(parsed).toEqual(good);
    expect(Object.keys(parsed ?? {})).not.toContain('vychod');
    expect(Object.keys(parsed ?? {})).not.toContain('zapad');
  });

  it('says what became of the data, for the hero to keep (code review K1)', () => {
    expect(readWeather(good, NOW)).toEqual({ state: 'ok', weather: good });
    expect(readWeather({ ...good, kod: 'x' }, NOW)).toEqual({ state: 'bad' });
    expect(readWeather(null, NOW)).toEqual({ state: 'bad' });
    expect(readWeather({ ...good, cas: cas - 4 * 3600 }, NOW)).toEqual({ state: 'stale' });
    expect(readWeather({ ...good, cas: cas + 3600 }, NOW)).toEqual({ state: 'stale' });
  });

  it('takes data up to three hours old and five minutes ahead', () => {
    expect(parseWeather({ ...good, cas: cas - 3 * 3600 }, NOW)).toBeDefined();
    expect(parseWeather({ ...good, cas: cas + 300 }, NOW)).toBeDefined();
  });
});

describe('the time of day', () => {
  const at = (time: string) => new Date(`2026-07-15T${time}:00+02:00`);
  const vychod = Math.floor(at('05:10').getTime() / 1000);
  const zapad = Math.floor(at('21:00').getTime() / 1000);
  const sun = { ...base, vychod, zapad };

  it.each([
    ['04:30', 'night'],
    ['04:45', 'morning'],
    ['07:05', 'morning'],
    ['07:15', 'day'],
    ['18:55', 'day'],
    ['19:05', 'evening'],
    ['21:25', 'evening'],
    ['21:35', 'night'],
    ['23:00', 'night'],
  ] as const)('at %s it is %s', (time, phase) => {
    expect(phaseOf(at(time), sun)).toBe(phase);
  });

  it('without the sun times it goes by is_day', () => {
    expect(phaseOf(at('12:00'), { ...base, den: true })).toBe('day');
    expect(phaseOf(at('12:00'), { ...base, den: false })).toBe('night');
  });
});

describe('the season', () => {
  it.each([
    ['2026-01-15', 'winter'],
    ['2026-02-15', 'winter'],
    // review P16: spring has its own colours
    ['2026-03-01', 'spring'],
    ['2026-05-31', 'spring'],
    ['2026-06-01', 'summer'],
    ['2026-08-31', 'summer'],
    ['2026-09-01', 'autumn'],
    ['2026-11-30', 'autumn'],
    ['2026-12-01', 'winter'],
  ] as const)('%s is %s', (date, season) => {
    expect(seasonOf(new Date(`${date}T12:00:00`))).toBe(season);
  });
});
