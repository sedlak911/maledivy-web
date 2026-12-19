import type { PropKind } from './props';

/**
 * A small paper picture beside the name of each thing a parent reads about (review 2026-12-19: the
 * page was eight cards of words). Cut from paper like the props, bottom piece first, and as silent:
 * the heading beside it says what the card is about. Keyed by the id of the block in the content;
 * a block with no picture here simply has none.
 */
const box = { width: 100, height: 100, size: 2.75 };
const disc = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

export const PICTOGRAMS: Record<string, PropKind> = {
  /** a coin */
  platba: {
    ...box,
    pieces: [
      { color: 'sun', d: disc(50, 50, 42) },
      { color: 'kraft', d: `${disc(50, 50, 31)}${disc(50, 50, 25)}`, evenodd: true },
    ],
  },
  /** a leaf of a calendar */
  storno: {
    ...box,
    pieces: [
      { color: 'sky', d: 'M13 18 88 16 90 88 11 90Z' },
      { color: 'coral', d: 'M13 18 88 16 88.5 36 12.5 37Z' },
      {
        color: 'lagoon',
        d: 'M24 48H38V60H24ZM44 48H58V60H44ZM64 48H78V60H64ZM24 68H38V80H24ZM44 68H58V80H44Z',
      },
    ],
  },
  /** the train to the camp */
  doprava: {
    ...box,
    pieces: [
      { color: 'logo', d: `${disc(28, 78, 10)}${disc(72, 78, 10)}` },
      { color: 'lagoon', d: 'M6 28 76 26 94 48 94 72 6 73Z' },
      { color: 'sky', d: 'M16 36H32V50H16ZM40 36H56V50H40ZM64 36 74 36 84 50H64Z' },
    ],
  },
  /** a tent */
  ubytovani: {
    ...box,
    pieces: [
      { color: 'palm', d: 'M3 82 97 80 98 92 2 93Z' },
      { color: 'coral', d: 'M50 12 92 84 8 85Z' },
      { color: 'deep', d: 'M50 44 65 84.5 35 84.5Z' },
    ],
  },
  /** a bowl of soup and its spoon */
  strava: {
    ...box,
    pieces: [
      { color: 'kraft', d: 'M66 6 75 10 58 48 49 44Z' },
      { color: 'lagoon', d: 'M8 46H92A42 42 0 0 1 8 46Z' },
      { color: 'sun', d: 'M14 46A36 9 0 0 1 86 46Z' },
    ],
  },
  /** the first aid box */
  zdravotnik: {
    ...box,
    pieces: [
      { color: 'coral', d: 'M14 16 86 13 88 86 12 88Z' },
      { color: 'gloss', d: 'M41 26H59V41H74V59H59V74H41V59H26V41H41Z' },
    ],
  },
  /** a phone that stays at home */
  telefony: {
    ...box,
    pieces: [
      { color: 'logo', d: 'M30 8 70 7 71 92 29 93Z' },
      { color: 'sky', d: 'M35 16H65V78H35Z' },
      { color: 'coral', d: 'M10 80 80 10 90 20 20 90Z' },
    ],
  },
  /** a letter */
  posta: {
    ...box,
    pieces: [
      { color: 'kraft', d: 'M7 24 93 22 94 78 6 80Z' },
      { color: 'sand', d: 'M7 24 93 22 50 58Z' },
      { color: 'coral', d: 'M72 60H86V72H72Z' },
    ],
  },
};
