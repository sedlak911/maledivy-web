import { describe, expect, it } from 'vitest';
import { frameMedian, slowFrames, weakByNature } from './perf';

describe('what a browser says about itself', () => {
  it('little memory is weak', () => {
    expect(weakByNature({ deviceMemory: 2, hardwareConcurrency: 8 })).toBe(true);
    expect(weakByNature({ deviceMemory: 4, hardwareConcurrency: 8 })).toBe(false);
  });

  it('few cores are weak where the browser also tells its memory', () => {
    expect(weakByNature({ deviceMemory: 4, hardwareConcurrency: 2 })).toBe(true);
    expect(weakByNature({ deviceMemory: 4, hardwareConcurrency: 4 })).toBe(false);
  });

  it('a browser hiding its memory may be lying about its cores too', () => {
    expect(weakByNature({ hardwareConcurrency: 2 })).toBe(false);
  });

  it('asking to save data counts', () => {
    expect(weakByNature({ deviceMemory: 8, hardwareConcurrency: 8, saveData: true })).toBe(true);
  });

  it('a browser that says nothing is not called weak', () => {
    expect(weakByNature({})).toBe(false);
  });
});

describe('what the frames say', () => {
  const frames = (ms: number, count = 60) => Array.from({ length: count }, () => ms);

  it('frames below 25 fps count as weak', () => {
    expect(slowFrames(frames(16.7))).toBe(false);
    expect(slowFrames(frames(33))).toBe(false);
    expect(slowFrames(frames(40))).toBe(false);
    expect(slowFrames(frames(41))).toBe(true);
    expect(slowFrames(frames(100))).toBe(true);
  });

  it('a few long frames do not count against a smooth run', () => {
    expect(slowFrames([...frames(16, 50), ...frames(400, 10)])).toBe(false);
  });

  it('the median is kept, so a slow page can be told from a paused one (code review K1)', () => {
    expect(frameMedian([...frames(16, 50), ...frames(400, 10)])).toBe(16);
    expect(frameMedian(frames(100, 5))).toBeUndefined();
  });

  it('too few frames say nothing: the tab was hidden, or it was only a moment', () => {
    expect(slowFrames(frames(100, 5))).toBe(false);
    expect(slowFrames([])).toBe(false);
  });
});
