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

/** a ring of trees round the clearing, far ones first */
const RING: [number, number, 'spruce' | 'tree'][] = Array.from({ length: 34 }, (_, i) => {
  const turn = Math.PI * (0.98 + (i / 33) * 1.04);
  const near = 1 + ((i * 7) % 5) * 0.035;
  return [
    600 + Math.cos(turn) * 560 * near,
    330 + Math.sin(turn) * 215 * near,
    i % 4 === 1 ? 'tree' : 'spruce',
  ];
});
const ring = (kind: 'spruce' | 'tree', width: number) =>
  lay(
    kind,
    RING.filter(([, , it]) => it === kind)
      .toSorted((a, b) => a[1] - b[1])
      .map(([x, y], i) => ({ x, y, width: width + ((i * 13) % 4) * 8, flip: i % 2 === 0 })),
  );
/** the tents in an arc round the clearing, their doors to the fire */
const TENTS: [number, number, boolean][] = Array.from({ length: 9 }, (_, i) => {
  const turn = Math.PI * (1.1 + (i / 8) * 0.8);
  return [600 + Math.cos(turn) * 380, 372 + Math.sin(turn) * 142, i > 4];
});

export const CAMP_MAP: { land: CutPiece[]; things: CutPiece[] } = {
  land: [
    {
      color: 'palm-dark',
      d: 'M20 330Q10 190 150 120 380 30 640 40 960 30 1100 140 1210 240 1180 360 1150 470 960 500 600 560 260 510 40 460 20 330Z',
    },
    ...ring('tree', 92),
    ...ring('spruce', 66),
    {
      color: 'palm',
      d: 'M96 372Q110 230 330 190 600 140 880 192 1100 240 1106 372 1090 480 900 508 600 552 320 512 100 480 96 372Z',
    },
    {
      color: 'sand',
      d: 'M-10 396Q120 372 300 404 420 360 610 366 800 372 850 420 820 480 610 492 420 490 340 440 180 424 -10 446Z',
    },
    {
      color: 'lagoon',
      d: 'M-20 540Q180 500 420 556T820 546 1220 500V596Q1010 620 800 606T400 616 -20 606Z',
    },
    {
      color: 'sea',
      d: 'M40 566Q230 536 430 584T800 574 1160 540L1162 548Q980 580 800 584T430 594 40 576Z',
    },
  ],
  things: [
    ...lay(
      'tent',
      TENTS.map(([x, y, flip]) => ({ x, y, width: 86, flip })),
    ),
    ...lay('mess', at(196, [980, 416])),
    ...lay('tent', at(104, [214, 398])),
    ...lay('firstAid', at(40, [288, 402])),
    ...lay('bench', at(76, [470, 424], [742, 424, true], [520, 480], [694, 480, true])),
    ...lay('campfire', at(110, [606, 470])),
    ...lay('target', at(58, [380, 500])),
    ...lay('ball', at(26, [440, 506])),
    ...lay('sign', at(62, [66, 412])),
  ],
};

/** where the names lie: the middle of the tag, on the ruler */
export const CAMP_TAGS: Record<MapPlace, readonly [number, number]> = {
  stany: [600, 262],
  ohniste: [606, 498],
  jidelna: [980, 440],
  zdravotnice: [222, 424],
  louka: [800, 350],
  reka: [900, 578],
};

export const WAY_FRAME = { x: 0, y: 0, width: 1400, height: 430 } as const;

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

export const WAY_MAP: { back: CutPiece[]; front: CutPiece[]; train: CutPiece[] } = {
  back: [
    {
      color: 'palm-dark',
      d: 'M330 330Q470 170 610 236 720 90 870 190 980 60 1120 160 1290 70 1420 220V340H330Z',
    },
    ...lay(
      'spruce',
      at(
        52,
        [560, 262],
        [604, 256],
        [780, 214],
        [822, 206],
        [866, 214],
        [1180, 212],
        [1226, 200],
        [1272, 206],
        [1318, 214],
        [1362, 226],
      ),
    ),
    { color: 'palm', d: 'M300 330Q520 230 700 288T1020 262 1410 270V352H300Z' },
    ...CITY,
    ...lay('village', at(168, [700, 306], [1010, 300, true])),
    ...lay('tree', at(58, [584, 312], [806, 308], [908, 304])),
    ...lay('tent', at(62, [1190, 306], [1252, 300], [1314, 306])),
    ...lay('spruce', at(58, [1372, 312], [1138, 306])),
  ],
  front: [
    { color: 'palm', d: 'M-10 322Q300 306 700 318T1410 308V400Q1000 420 640 404T-10 408Z' },
    {
      color: 'lagoon',
      d: 'M430 414Q640 372 860 392T1410 354V392Q1130 420 860 420T430 430Z',
    },
    { color: 'wood', d: 'M-10 350H1100V356H-10Z' },
    {
      color: 'kraft',
      d: `${Array.from({ length: 46 }, (_, i) => `M${i * 24} 347h9v13h-9Z`).join('')}`,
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
  tabor: [1252, 250],
} as const;
