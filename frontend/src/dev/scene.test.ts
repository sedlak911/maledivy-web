import { describe, expect, it } from 'vitest';
import { readScene } from './scene';

describe('the scene chosen in the dev panel', () => {
  it('an empty or broken store means no override', () => {
    expect(readScene(null)).toEqual({});
    expect(readScene('{')).toEqual({});
    expect(readScene('{"phase":"dusk","weather":"hurikan"}')).toEqual({});
  });

  it('keeps what it knows', () => {
    expect(readScene('{"phase":"evening","weather":"snih","weak":true}')).toEqual({
      phase: 'evening',
      weather: 'snih',
      weak: true,
    });
  });
});
