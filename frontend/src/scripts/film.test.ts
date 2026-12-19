import { describe, expect, it } from 'vitest';
import { STOPS_2027 } from '../theme/2027/film';
import { story } from '../theme/2027/story';
import { nextStop, rideSeconds } from './film';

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

  it('a longer way takes longer, between 1.4 and 5 seconds', () => {
    expect(rideSeconds(2)).toBe(1.4);
    expect(rideSeconds(-10)).toBeCloseTo(3);
    expect(rideSeconds(60)).toBe(5);
  });

  it('the film of 2027 stops at the top, once in every line and at the end, in order', () => {
    expect(STOPS_2027[0]).toBe(0);
    expect(STOPS_2027.at(-1)).toBe(100);
    expect(STOPS_2027.length).toBe(story.zabery.length + 1);
    expect([...STOPS_2027].sort((a, b) => a - b)).toEqual([...STOPS_2027]);
  });
});
