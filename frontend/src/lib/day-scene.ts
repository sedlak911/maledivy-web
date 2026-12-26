import { disc, movePath } from './cut-path';
import { lay, type CutPiece, type MotifName, type Place } from './motifs';

/**
 * The day at camp as one picture (spec 2026-12-21, ADR 0040): the clearing with its tents, over it
 * the sky of the morning, of the day, of the evening and of the night, one over the other. The
 * scroll fades one into the next, sends the sun over and the moon up, and lets each part of the day
 * bring its own thing into the clearing (sections/DayStage.astro). The ruler is 1600 wide and 900
 * tall; a phone shows its middle.
 */
export const STAGE = { x: 0, y: 0, width: 1600, height: 900 } as const;

/** the thing of each part of the day, in the order of landing.den.polozky */
export const DAY_PICTURES: readonly MotifName[] = [
  'kettle',
  'target',
  'bowl',
  'backpack',
  'campfire',
];

const at = (width: number, ...spots: [x: number, y: number, flip?: boolean][]): Place[] =>
  spots.map(([x, y, flip]) => ({ x, y, width, ...(flip ? { flip } : {}) }));

const row = (count: number, from: number, to: number, y: number, size: number) =>
  Array.from({ length: count }, (_, i) => ({
    x: from + ((to - from) * i) / (count - 1) + ((i * 17) % 5) * 4,
    y: y + ((i * 7) % 3) * 5,
    width: size * (0.82 + ((i * 11) % 6) * 0.07),
    flip: i % 2 === 0,
  }));
const pick = <T>(list: T[], keep: (i: number) => boolean) => list.filter((_, i) => keep(i));
const far = row(24, 0, 1600, 520, 98);
const near = [...row(7, -20, 330, 600, 150), ...row(7, 1290, 1640, 600, 150)];

export const DAY_STAGE = {
  hills: [
    {
      color: 'palm',
      d: 'M-20 470Q200 330 430 400T860 350 1240 390 1620 340V640H-20Z',
    },
  ] satisfies CutPiece[],
  wood: [
    ...lay(
      'tree',
      pick(far, (i) => i % 4 === 2),
    ),
    ...lay(
      'spruce',
      pick(far, (i) => i % 4 !== 2),
    ),
    ...lay(
      'tree',
      pick(near, (i) => i % 3 === 1),
    ),
    ...lay(
      'spruce',
      pick(near, (i) => i % 3 !== 1),
    ),
  ],
  ground: [
    { color: 'palm', d: 'M-20 560Q400 500 820 530T1620 540V920H-20Z' },
    { color: 'sand', d: 'M420 740Q600 660 820 668T1190 740 820 826 420 740Z' },
    ...lay('hangar', at(270, [1310, 660])),
    ...lay(
      'tent',
      at(128, [350, 640], [500, 612], [650, 598], [800, 594], [950, 600], [1090, 614]),
    ),
    ...lay('bench', at(110, [560, 760], [1060, 762, true])),
  ] satisfies CutPiece[],
  /** what each part of the day brings, in the order of landing.den.polozky */
  parts: [
    lay('kettle', at(120, [806, 770])),
    [...lay('target', at(110, [640, 800])), ...lay('compass', at(76, [970, 800]))],
    [...lay('bowl', at(130, [720, 800])), ...lay('bowl', at(130, [890, 812, true]))],
    [
      ...lay('sign', at(110, [660, 800])),
      ...lay('backpack', at(100, [800, 806])),
      ...lay('ball', at(56, [930, 806])),
    ],
    lay('campfire', at(190, [806, 800])),
  ] satisfies CutPiece[][],
  /** the tents with a light on when it gets dark: their doors */
  lamps: [350, 650, 950].map((x, i) => {
    const y = [640, 598, 600][i]!;
    const scale = 128 / 124;
    return movePath('M37 30 49 72 24 72.5Z', x - 64, y - 100 * scale, scale);
  }),
  /** scattered by the golden ratio: even, and never in a row */
  stars: Array.from({ length: 44 }, (_, i) => {
    const [x, y] = [((i * 0.618034) % 1) * 1600, ((i * 0.7548777 + 0.2) % 1) * 400 + 8];
    return disc(Math.round(x), Math.round(y), 1.6 + (i % 4) * 0.9);
  }).join(''),
};
