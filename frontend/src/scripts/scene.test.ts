import { describe, expect, it } from 'vitest';
import { parseScene, sceneAttributes, sceneFromQuery } from './scene';

describe('a scene: light, phase, season, weather and a weak browser', () => {
  it('keeps what it knows and drops the rest', () => {
    expect(parseScene({ phase: 'evening', weather: 'snih', weak: true, extra: 1 })).toEqual({
      phase: 'evening',
      weather: 'snih',
      weak: true,
    });
    expect(parseScene({ phase: 'dusk', weather: 'hurikan', weak: 'yes' })).toEqual({});
    expect(parseScene(null)).toEqual({});
    expect(parseScene('night')).toEqual({});
  });

  it('a night phase brings night light unless the light was chosen', () => {
    expect(sceneAttributes({ phase: 'night' })).toEqual({ phase: 'night', lighting: 'night' });
    expect(sceneAttributes({ phase: 'night', lighting: 'day' }).lighting).toBe('day');
    expect(sceneAttributes({ phase: 'morning' }).lighting).toBe('day');
  });
});

describe('a scene from the address, for the lab and a later ?debug (code review K10)', () => {
  it('says the same scene as the panel, in Czech words', () => {
    const query = new URLSearchParams('faze=night&pocasi=snih&sezona=winter&svetlo=day&slaby=1');
    expect(sceneFromQuery(query)).toEqual({
      phase: 'night',
      weather: 'snih',
      season: 'winter',
      lighting: 'day',
      weak: true,
    });
  });

  it('knows spring (review P16)', () => {
    expect(sceneFromQuery(new URLSearchParams('sezona=spring'))).toEqual({ season: 'spring' });
  });

  it('an unknown word in the address changes nothing', () => {
    expect(sceneFromQuery(new URLSearchParams('faze=dusk&pocasi=hurikan&slaby=0'))).toEqual({});
  });
});

describe('a time of day and the motion', () => {
  it('reads the time of day and the motion from the address', () => {
    expect(sceneFromQuery(new URLSearchParams('cas=21:45&pohyb=0'))).toEqual({
      time: '21:45',
      motion: false,
    });
    expect(sceneFromQuery(new URLSearchParams('pohyb=1'))).toEqual({ motion: true });
    for (const bad of ['cas=25:00', 'cas=9:05', 'cas=21:45:00', 'pohyb=2', 'pohyb='])
      expect(sceneFromQuery(new URLSearchParams(bad)), bad).toEqual({});
  });
  it('a time of day follows the month it is played in', () => {
    const july = new Date(2026, 6, 15, 12);
    const november = new Date(2026, 10, 15, 12);
    expect(sceneAttributes({ time: '17:00' }, july)).toEqual({ lighting: 'day', phase: 'day' });
    expect(sceneAttributes({ time: '17:00' }, november)).toEqual({
      lighting: 'night',
      phase: 'night',
    });
    expect(sceneAttributes({ time: '20:30' }, july)).toEqual({ lighting: 'day', phase: 'evening' });
  });
  it('a phase written out wins over the time', () => {
    expect(sceneAttributes({ phase: 'morning', time: '23:30' }, new Date(2026, 6, 15)).phase).toBe(
      'morning',
    );
  });
});
