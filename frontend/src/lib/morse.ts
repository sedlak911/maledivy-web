/**
 * The two ciphers the camp trains (content/kokosy.json, /kokosy/): Morse code and the great Polish
 * cross. Pure, so it can be tested: the page draws what these return at build time and its script
 * (scripts/kokosy.ts) draws it again for what a child writes.
 */

/** the Czech code: 27 letters, CH among them */
export const MORSE = {
  A: '.-',
  B: '-...',
  C: '-.-.',
  D: '-..',
  E: '.',
  F: '..-.',
  G: '--.',
  H: '....',
  CH: '----',
  I: '..',
  J: '.---',
  K: '-.-',
  L: '.-..',
  M: '--',
  N: '-.',
  O: '---',
  P: '.--.',
  Q: '--.-',
  R: '.-.',
  S: '...',
  T: '-',
  U: '..-',
  V: '...-',
  W: '.--',
  X: '-..-',
  Y: '-.--',
  Z: '--..',
} as const;
export type Letter = keyof typeof MORSE;
/** in the order of the alphabet, CH after H */
export const LETTERS = Object.keys(MORSE) as [Letter, ...Letter[]];

/** what a gap between two words is called here */
const GAP = ' ';
export type Sign = Letter | typeof GAP;

/**
 * A message as the letters of the code: no accents, CH one letter, one gap between words. What the
 * code has no sign for (a number, a full stop) is left out.
 */
export function letters(message: string): Sign[] {
  const plain = message
    .normalize('NFD')
    .toUpperCase()
    .replace(/[^A-Z\s]/g, '')
    .trim();
  return (plain.match(/CH|[A-Z]|\s+/g) ?? []).map((it) => (it.trim() ? it : GAP) as Sign);
}

export interface Encoded {
  letter: Sign;
  /** dots and dashes; nothing for a gap */
  code: string;
}

export const encode = (message: string): Encoded[] =>
  letters(message).map((letter) => ({ letter, code: letter === GAP ? '' : MORSE[letter] }));

export type Wall = 'top' | 'right' | 'bottom' | 'left';
export interface CrossSign {
  walls: Wall[];
  /** where in its cell the letter stands: left, in the middle, right */
  dot: 0 | 1 | 2;
}

/**
 * A letter in the great Polish cross: two lines down and two across make nine cells, three letters
 * to each. The letter is written as the walls of its cell and a dot in its place there.
 */
export function cross(letter: Letter): CrossSign {
  const at = LETTERS.indexOf(letter);
  const cell = Math.floor(at / 3);
  const [row, column] = [Math.floor(cell / 3), cell % 3];
  const walls: Wall[] = [];
  if (row > 0) walls.push('top');
  if (column < 2) walls.push('right');
  if (row < 2) walls.push('bottom');
  if (column > 0) walls.push('left');
  return { walls, dot: (at % 3) as CrossSign['dot'] };
}

/** the box a sign of the cross is drawn in, and the sign: its walls as a path, its dot as a point */
export const CROSS_BOX = 30;
const WALLS: Record<Wall, string> = {
  top: 'M2 2H28',
  right: 'M28 2V28',
  bottom: 'M2 28H28',
  left: 'M2 2V28',
};
export function crossDrawing(letter: Letter): { walls: string; dot: { x: number; y: number } } {
  const { walls, dot } = cross(letter);
  return { walls: walls.map((wall) => WALLS[wall]).join(''), dot: { x: 7 + dot * 8, y: 15 } };
}

/** a dot; a slower hand than on the radio, so a child can follow it, and it blinks under 3 Hz */
export const UNIT_MS = 180;

export interface Signal {
  on: boolean;
  /** how long, in dots */
  units: number;
  /** which letter of the message and which of its signs, while it is on */
  letter: number;
  sign: number;
}

/** the message in time: a dash is three dots, between signs one, between letters three, words seven */
export function signals(message: string): Signal[] {
  const out: Signal[] = [];
  const silence = (units: number) => {
    const last = out.at(-1);
    if (last?.on) out.push({ on: false, units, letter: -1, sign: -1 });
    else if (last) last.units = units;
  };
  encode(message).forEach(({ code }, letter) => {
    if (!code) return silence(7);
    [...code].forEach((it, sign) => {
      out.push({ on: true, units: it === '-' ? 3 : 1, letter, sign });
      silence(1);
    });
    silence(3);
  });
  if (out.at(-1)?.on === false) out.pop();
  return out;
}

export interface Syllable {
  text: string;
  long: boolean;
  /** what stands before the next syllable of the word: a space, or nothing */
  after: string;
}

/** a helper word (`Blýs-ka-vi-ce`) as its syllables; the long ones are the dashes of its letter */
export const syllables = (word: string): Syllable[] =>
  [...word.matchAll(/([^\s-]+)([\s-]?)/g)].map(([, text, after]) => ({
    text: text!,
    long: /[áéíóúůý]/i.test(text!),
    after: after === ' ' ? ' ' : '',
  }));
