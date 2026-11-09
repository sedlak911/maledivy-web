import { describe, expect, it } from 'vitest';
import { parseScene, sceneAttributes } from './scene';

describe('the scene chosen in the dev panel', () => {
  it('an empty or broken store means no override', () => {
    expect(parseScene(null)).toEqual({});
    expect(parseScene('{')).toEqual({});
    expect(parseScene('{"phase":"dusk","weather":"hurikan"}')).toEqual({});
  });

  it('keeps what it knows', () => {
    expect(parseScene('{"phase":"evening","weather":"snih","weak":true}')).toEqual({
      phase: 'evening',
      weather: 'snih',
      weak: true,
    });
  });

  it('a night phase brings night light unless the light was chosen', () => {
    expect(sceneAttributes({ phase: 'night' })).toEqual({ phase: 'night', lighting: 'night' });
    expect(sceneAttributes({ phase: 'night', lighting: 'day' }).lighting).toBe('day');
    expect(sceneAttributes({ phase: 'morning' }).lighting).toBe('day');
  });
});
