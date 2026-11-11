import { describe, expect, it } from 'vitest';
import { NOTE_PAPER, noteTape, POINT_TONES } from './notes';

const SEEDS = Array.from({ length: 200 }, (_, seed) => seed);

describe('the notes on the big sheet (ADR 0017)', () => {
  it('noteTape never puts sea on a blue note and keeps its pick per seed', () => {
    for (const seed of SEEDS) {
      expect(['coral', 'palm'], `seed ${seed}`).toContain(noteTape('sky', seed));
      expect(noteTape('sky', seed)).toBe(noteTape('sky', seed));
      expect(noteTape('white', seed)).toBe(noteTape('white', seed));
    }
    expect(new Set(SEEDS.map((seed) => noteTape('sky', seed)))).toEqual(new Set(['coral', 'palm']));
    expect(new Set(SEEDS.map((seed) => noteTape('white', seed)))).toEqual(
      new Set(['coral', 'palm', 'sea']),
    );
  });

  it('each tone has its own paper, and the points come in the order of P35', () => {
    expect(NOTE_PAPER).toEqual({
      yellow: 'note-yellow',
      sky: 'note-sky',
      white: 'note-white',
      brown: 'note-brown',
    });
    expect(POINT_TONES).toEqual(['yellow', 'sky', 'white', 'brown']);
  });
});
