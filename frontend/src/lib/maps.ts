import { lay, type CutPiece, type Place } from './motifs';
import type { MapPlace } from './schemas';

/**
 * The two drawn maps (spec 2026-12-21, ADR 0037): the campsite on /o-nas/ and the way there on
 * /kontakty/. Drawings, not plans: what stands where is told, distances are not, and neither gives
 * the campsite's exact place. Words are real text over the drawing (CampMap.astro, WayMap.astro).
 */
const at = (width: number, ...spots: [x: number, y: number, flip?: boolean][]): Place[] =>
  spots.map(([x, y, flip]) => ({ x, y, width, ...(flip ? { flip } : {}) }));

export const CAMP_FRAME = { x: 0, y: -80, width: 1200, height: 700 } as const;

/** nearer is bigger: a tree or a tent grows as it comes down the picture */
const near = (y: number, size: number) =>
  Math.round((size * (0.62 + ((y + 80) / 700) * 0.62)) / 8) * 8;
const stand = (size: number, spots: [x: number, y: number, flip?: boolean][]): Place[] =>
  spots
    .toSorted((a, b) => a[1] - b[1])
    .map(([x, y, flip]) => ({ x, y, width: near(y, size), ...(flip ? { flip } : {}) }));
const line = (
  count: number,
  [x0, y0]: readonly [number, number],
  [x1, y1]: readonly [number, number],
  flip: boolean,
): [number, number, boolean][] =>
  Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1);
    return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, flip];
  });
/** the horseshoe: a short row at the head and two long ones, every door to the grass in the middle */
const TENTS = [
  ...line(5, [476, 268], [724, 268], false),
  ...line(7, [408, 306], [290, 590], true),
  ...line(7, [792, 306], [910, 590], false),
];
/** the wood on both sides, thinned out where something stands in it */
const WOOD: [number, number, boolean][] = [
  ...line(5, [92, 236], [350, 246], false),
  ...line(5, [850, 246], [1108, 236], false),
  [66, 312, false],
  [236, 322, true],
  [304, 352, false],
  [906, 322, true],
  [1150, 300, false],
  [1168, 420, true],
  [30, 452, true],
];
/** the belt of trees along the bank */
const BANK = line(13, [70, 216], [1130, 216], false);

/** back to front: the hills over the river, the train, the wood with the clearing, what stands there */
export const CAMP_MAP: Record<'back' | 'train' | 'land' | 'things', CutPiece[]> = {
  back: [
    {
      color: 'palm',
      d: 'M44 170Q60 40 230 34 330 -56 520 0 640 -74 800 -10 950 -50 1040 40 1150 60 1160 170Z',
    },
    ...lay(
      'spruce',
      line(15, [96, 100], [1108, 100], false).map(([x, y], i) => ({
        x,
        y: y + ((i * 7) % 4) * 8 - (i > 2 && i < 12 ? 34 : 0),
        width: 36 + ((i * 5) % 3) * 7,
      })),
    ),
    { color: 'sand', d: 'M36 134Q600 118 1168 134L1172 164H32Z' },
    { color: 'wood', d: 'M36 129Q600 115 1168 129V134Q600 120 36 134Z' },
    { color: 'lagoon', d: 'M26 156Q300 144 600 156T1176 152L1180 240H20Z' },
    { color: 'sea', d: 'M90 174Q330 164 600 178T1110 170L1111 178Q880 190 600 187T92 183Z' },
  ],
  train: lay('train', at(168, [150, 133])),
  land: [
    ...lay(
      'spruce',
      BANK.filter((_, i) => i % 3 === 1).map(([x, y]) => ({ x, y, width: 48 })),
    ),
    ...lay(
      'tree',
      BANK.filter((_, i) => i % 3 !== 1).map(([x, y]) => ({ x, y: y + 6, width: 70 })),
    ),
    {
      color: 'palm-dark',
      d: 'M20 216Q300 198 600 206T1180 216Q1214 380 1176 500 1120 600 900 612 600 632 300 612 90 600 26 500 -14 380 20 216Z',
    },
    ...lay('tree', stand(92, WOOD)),
    {
      color: 'palm',
      d: 'M440 236Q600 222 760 236 850 262 884 380 944 520 960 600 780 620 600 621 420 620 240 600 256 520 318 380 352 262 440 236Z',
    },
    { color: 'sand', d: 'M34 520Q44 462 140 458 246 460 250 516 246 566 140 570 42 568 34 520Z' },
    {
      color: 'sand',
      d: 'M560 621Q566 540 600 500 616 480 640 486 656 496 634 520 606 560 626 621ZM236 506Q420 520 580 556L574 574Q420 544 236 528Z',
    },
  ],
  things: [
    ...lay('teepee', at(92, [128, 414])),
    ...lay('bush', at(70, [62, 420], [198, 422])),
    ...lay('hangar', at(218, [1052, 420])),
    ...lay('cabin', at(134, [1050, 546])),
    ...lay('tent', stand(60, TENTS)),
    ...lay('bench', at(66, [76, 512], [206, 512, true], [100, 556], [188, 556, true])),
    ...lay('campfire', at(92, [140, 540])),
    ...lay('target', at(46, [540, 372])),
    ...lay('ball', at(22, [672, 430])),
    ...lay('tent', at(92, [776, 598])),
    ...lay('firstAid', at(36, [712, 600])),
    ...lay('sign', at(56, [506, 612])),
  ],
};

/** where the names lie: the middle of the tag, on the ruler */
export const CAMP_TAGS: Record<MapPlace, readonly [number, number]> = {
  stany: [600, 290],
  louka: [600, 450],
  ohniste: [140, 584],
  jidelna: [1052, 434],
  kuchyne: [1050, 562],
  zdravotnice: [776, 524],
  typi: [128, 434],
  reka: [600, 170],
};

/**
 * The way fills a window up to 90 rem. A wider one shows more country on both sides of it: the
 * ground, the rails, the hills and the wood go on for WAY_BEYOND past the frame, which is enough
 * for a window of 2560 px, so the picture never ends in a cut edge.
 */
export const WAY_FRAME = { x: 0, y: 0, width: 1400, height: 430 } as const;
export const WAY_BEYOND = 620;

/** Brno: blocks of flats, a street and the two spires on the hill */
const CITY: CutPiece[] = [
  { color: 'kraft', d: 'M36 300Q130 210 250 220T420 300V330H36Z' },
  { color: 'deep', d: 'M196 224V128L206 70 216 128V224ZM232 224V128L242 70 252 128V224Z' },
  { color: 'gloss', d: 'M190 236V188H258V236ZM60 316V214H118V316ZM298 316V232H372V316Z' },
  { color: 'coral', d: 'M124 316V254L152 232 182 254V316ZM226 316V262L252 240 280 262V316Z' },
  {
    color: 'deep',
    d: 'M70 226H82V238H70ZM94 226H106V238H94ZM70 250H82V262H70ZM94 250H106V262H94ZM70 274H82V286H70ZM94 274H106V286H94ZM310 244H322V256H310ZM346 244H358V256H346ZM310 270H322V282H310ZM346 270H358V282H346ZM144 270H160V288H144ZM244 278H262V296H244Z',
    lift: 2,
  },
];

/** the hills over the valley, and the wood on their ridge, which stands behind them */
export const WAY_HILLS =
  'M330 330Q470 170 610 236 720 90 870 190 980 60 1120 160 1290 70 1420 220 1550 110 1700 196 1850 90 2020 180V340H330Z';
export const RIDGE_WOOD: readonly [x: number, y: number][] = [
  [556, 246],
  [600, 260],
  [776, 178],
  [822, 192],
  [868, 214],
  [1174, 166],
  [1222, 156],
  [1270, 157],
  [1318, 172],
  [1362, 198],
  [1500, 196],
  [1552, 186],
  [1604, 192],
  [1790, 180],
  [1846, 168],
  [1902, 170],
];

export const WAY_MAP: { back: CutPiece[]; front: CutPiece[]; train: CutPiece[] } = {
  back: [
    // crowns alone: the trunks are behind the hill. On the hill itself they were brown marks in the
    // air, the crowns being the hill's own paper
    ...lay('spruce', at(52, ...RIDGE_WOOD)).filter(({ color }) => color === 'palm-dark'),
    { color: 'palm-dark', d: WAY_HILLS },
    { color: 'palm', d: 'M300 330Q520 230 700 288T1020 262 1410 270Q1700 300 2020 252V352H300Z' },
    ...CITY,
    ...lay('village', at(168, [700, 306], [1010, 300, true])),
    ...lay(
      'tree',
      at(58, [584, 312], [806, 308], [908, 304], [-48, 334], [-196, 334], [-420, 334], [1560, 318]),
    ),
    ...lay('tent', at(62, [1190, 306], [1252, 300], [1314, 306])),
    ...lay(
      'spruce',
      at(
        58,
        [1372, 312],
        [1138, 306],
        [-110, 336],
        [-154, 332],
        [-350, 336],
        [-500, 334],
        [1470, 316],
        [1700, 320],
        [1760, 316],
      ),
    ),
  ],
  front: [
    {
      color: 'palm',
      d: 'M-620 326Q-320 336 -10 322T700 318 1410 308 2020 318V402Q1700 392 1410 400T640 404 -10 408 -620 402Z',
    },
    {
      color: 'lagoon',
      d: 'M430 414Q640 372 860 392T1410 354Q1700 330 2020 352V396Q1700 372 1410 392 1130 420 860 420T430 430Z',
    },
    { color: 'wood', d: 'M-620 350H1100V356H-620Z' },
    {
      color: 'kraft',
      d: `${Array.from({ length: 72 }, (_, i) => `M${(i - 26) * 24} 347h9v13h-9Z`).join('')}`,
    },
    {
      color: 'sand',
      d: 'M1096 340Q1160 352 1220 330L1262 304 1282 306 1236 344Q1170 370 1096 362Z',
    },
  ],
  train: lay('train', at(214, [150, 352])),
};

/** the names of the way: the middle of the tag */
export const WAY_TAGS = {
  brno: [214, 385],
  tisnov: [700, 385],
  borac: [1010, 385],
  tabor: [1252, 226],
} as const;
