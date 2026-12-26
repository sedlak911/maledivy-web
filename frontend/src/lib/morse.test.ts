import { describe, expect, it } from 'vitest';
import {
  cross,
  CROSS_BOX,
  crossDrawing,
  encode,
  LETTERS,
  letters,
  MORSE,
  signals,
  syllables,
  UNIT_MS,
} from './morse';

describe('letters', () => {
  it('reads a message the way a scout does: no accents, CH is one letter, words apart', () => {
    expect(letters('Ahoj')).toEqual(['A', 'H', 'O', 'J']);
    expect(letters('chléb')).toEqual(['CH', 'L', 'E', 'B']);
    expect(letters('Příští šifra!')).toEqual([
      'P',
      'R',
      'I',
      'S',
      'T',
      'I',
      ' ',
      'S',
      'I',
      'F',
      'R',
      'A',
    ]);
  });

  it('one gap between words, however many spaces there are, and none round the message', () => {
    expect(letters('  sos   sos  ')).toEqual(['S', 'O', 'S', ' ', 'S', 'O', 'S']);
    expect(letters('a ? b 1.')).toEqual(['A', ' ', 'B']);
    expect(letters('  ?! ')).toEqual([]);
  });
});

describe('encode', () => {
  it('has every letter of the Czech code, CH among them, and no two alike', () => {
    expect(LETTERS).toHaveLength(27);
    expect(new Set(LETTERS.map((letter) => MORSE[letter])).size).toBe(27);
    for (const letter of LETTERS) expect(MORSE[letter]).toMatch(/^[.-]{1,4}$/);
    // the letters a mistake would show in first
    expect(MORSE).toMatchObject({ A: '.-', CH: '----', Q: '--.-', Y: '-.--', H: '....' });
  });

  it('writes each letter with its code and a gap between words with none', () => {
    expect(encode('SOS ano')).toEqual([
      { letter: 'S', code: '...' },
      { letter: 'O', code: '---' },
      { letter: 'S', code: '...' },
      { letter: ' ', code: '' },
      { letter: 'A', code: '.-' },
      { letter: 'N', code: '-.' },
      { letter: 'O', code: '---' },
    ]);
  });
});

describe('cross', () => {
  it('a letter is the walls of its cell and the place of its dot', () => {
    // the first cell has a wall on the right and one under it, the middle one all four
    expect(cross('A')).toEqual({ walls: ['right', 'bottom'], dot: 0 });
    expect(cross('C')).toEqual({ walls: ['right', 'bottom'], dot: 2 });
    expect(cross('M')).toEqual({ walls: ['top', 'right', 'bottom', 'left'], dot: 1 });
    expect(cross('Z')).toEqual({ walls: ['top', 'left'], dot: 2 });
    // CH stands in the third cell with G and H
    expect(cross('CH')).toEqual({ walls: ['bottom', 'left'], dot: 2 });
  });

  it('every letter has a picture of its own', () => {
    expect(new Set(LETTERS.map((letter) => JSON.stringify(cross(letter)))).size).toBe(27);
  });
});

describe('crossDrawing', () => {
  it('draws the walls and puts the dot in its place, inside the box', () => {
    expect(crossDrawing('A')).toEqual({ walls: 'M28 2V28M2 28H28', dot: { x: 7, y: 15 } });
    expect(crossDrawing('N').dot.x).toBeGreaterThan(crossDrawing('M').dot.x);
    for (const letter of LETTERS) expect(crossDrawing(letter).dot.x).toBeLessThan(CROSS_BOX);
  });
});

describe('signals', () => {
  it('a dash is three dots long, a letter ends with three units of silence, a word with seven', () => {
    const on = signals('A E').filter(({ on }) => on);
    expect(on.map(({ units }) => units)).toEqual([1, 3, 1]);
    expect(signals('A E').map(({ on, units }) => (on ? units : -units))).toEqual([1, -1, 3, -7, 1]);
    expect(signals('EE').map(({ on, units }) => (on ? units : -units))).toEqual([1, -3, 1]);
    expect(signals('')).toEqual([]);
  });

  it('says which sign of which letter is on', () => {
    expect(signals('EA').filter(({ on }) => on)).toMatchObject([
      { letter: 0, sign: 0 },
      { letter: 1, sign: 0 },
      { letter: 1, sign: 1 },
    ]);
  });

  it('never blinks more than three times a second (WCAG 2.3.1)', () => {
    expect(1000 / (2 * UNIT_MS)).toBeLessThan(3);
  });
});

describe('syllables', () => {
  it('a long syllable is a dash, and the word reads whole again', () => {
    const parts = syllables('Chléb nám schá-zí');
    expect(parts.map(({ long }) => long)).toEqual([true, true, true, true]);
    expect(parts.map(({ text, after }) => text + after).join('')).toBe('Chléb nám schází');
    expect(syllables('Vy-u-če-ný').map(({ long }) => long)).toEqual([false, false, false, true]);
  });
});
