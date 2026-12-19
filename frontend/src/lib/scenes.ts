import type { PaperColor } from '../components/materials/types';

/**
 * Paper scenes for the pages (owner, 2026-12-19: the pages besides the landing one need large
 * pictures, not more words): a strip of sky paper glued on the big sheet with a sea and a paper
 * boat, or a beach with a palm, a tent and a fire, cut from the same papers as the hero. A scene
 * is drawn on a ruler 1000 wide and 320 tall; every piece says where it stands on it, bottom
 * first. Decoration: hidden from a screen reader.
 */
export interface ScenePiece {
  color: PaperColor;
  /** the piece's own box */
  box: readonly [number, number];
  d: string;
  evenodd?: boolean;
  /** where its left edge and its foot are on the ruler, and how wide it is there */
  x: number;
  y: number;
  width: number;
  /** degrees */
  turn?: number;
  lift?: 1 | 2 | 3;
}

export const SCENE = { width: 1000, height: 320 } as const;

const disc = (r: number) => `M0 ${r}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const CLOUD = 'M30 90a26 26 0 0 1 4-52a34 34 0 0 1 62-14a30 30 0 0 1 56 12a28 28 0 0 1 18 54Z';
const WAVE = 'M0 30Q62 0 125 30T250 30T375 30T500 30T625 30T750 30T875 30T1000 30V80H0Z';
const DUNE = 'M0 60Q250 10 520 40T1000 30V90H0Z';
const GULLS =
  'M4 22Q20 4 34 20Q48 4 64 22Q48 12 34 26Q20 12 4 22ZM70 12Q80 0 90 10Q100 0 110 12Q100 6 90 14Q80 6 70 12Z';
const TRUNK = 'M92 300Q112 180 96 96L112 94Q132 180 120 300Z';
const LEAVES =
  'M104 96Q60 50 6 78Q56 66 100 104ZM104 96Q90 30 34 12Q84 34 98 100ZM104 96Q130 30 186 22Q138 44 110 102ZM104 96Q160 70 196 110Q150 86 106 106Z';
const LEAVES_UNDER = 'M104 98Q70 80 22 118Q66 96 102 108ZM104 98Q150 96 182 140Q146 108 106 108Z';
const TENT_CANVAS = 'M97 4 L103 3 L189 113 L188 119 L12 120 L10 114 Z M100 38 L68 119 L133 119 Z';
const TENT_BASE = 'M14 118H186V160H14Z';
const TENT_DOOR = 'M100 38 L68 119 L133 119 Z';
const FLAME = 'M50 2 L62 30 L80 52 L78 82 L62 102 L40 104 L22 86 L20 60 L34 44 L38 22 Z';
const FLAME_IN = 'M50 40 L60 62 L64 84 L52 98 L38 92 L34 72 L44 60 Z';
const LOGS = 'M8 96 L14 90 L92 108 L90 118 L84 120 Z M92 96 L86 90 L8 108 L10 118 L16 120 Z';
const BALL_STRIPE = 'M30 3Q18 30 30 57Q42 30 30 3Z';
const BOAT_SAIL = 'M70 6 104 52H36Z';
const BOAT_FOLD = 'M70 6V52H36Z';
const BOAT_HULL = 'M6 50H134L104 84H36Z';

const sky = (seed: number): ScenePiece[] => {
  const sunX = seed % 2 ? 120 : 790;
  const shift = (seed % 5) * 22;
  return [
    {
      color: 'note-yellow',
      box: [100, 100],
      d: disc(50),
      x: sunX - 22,
      y: 150,
      width: 154,
      lift: 1,
    },
    { color: 'sun', box: [100, 100], d: disc(50), x: sunX, y: 172, width: 110, lift: 2 },
    { color: 'gloss', box: [200, 100], d: CLOUD, x: 330 + shift, y: 196, width: 190, lift: 2 },
    { color: 'cream', box: [200, 100], d: CLOUD, x: 600 - shift, y: 150, width: 130, lift: 1 },
    {
      color: 'logo',
      box: [120, 40],
      d: GULLS,
      x: sunX > 500 ? 150 : 720,
      y: 232,
      width: 84,
      lift: 1,
    },
  ];
};

/** the sea: two waves, a paper boat riding between them */
const sea = (seed: number): ScenePiece[] => {
  const boatX = 300 + (seed % 4) * 110;
  return [
    ...sky(seed),
    { color: 'sea', box: [1000, 80], d: WAVE, x: -20, y: 36, width: 1040, lift: 1 },
    {
      color: 'gloss',
      box: [140, 90],
      d: BOAT_SAIL,
      x: boatX,
      y: 64,
      width: 150,
      turn: -4,
      lift: 2,
    },
    { color: 'sand', box: [140, 90], d: BOAT_FOLD, x: boatX, y: 64, width: 150, turn: -4, lift: 2 },
    {
      color: 'gloss',
      box: [140, 90],
      d: BOAT_HULL,
      x: boatX,
      y: 64,
      width: 150,
      turn: -4,
      lift: 2,
    },
    { color: 'lagoon', box: [1000, 80], d: WAVE, x: -80, y: -8, width: 1120, lift: 2 },
  ];
};

/** the beach: a dune, a palm, the tent on its wooden base, the fire and a ball */
const beach = (seed: number): ScenePiece[] => {
  const flip = seed % 2 === 1;
  const at = (x: number, width: number) => (flip ? SCENE.width - x - width : x);
  return [
    ...sky(seed + 1),
    { color: 'lagoon', box: [1000, 80], d: WAVE, x: -20, y: 58, width: 1040, lift: 1 },
    { color: 'sand', box: [1000, 90], d: DUNE, x: -20, y: -6, width: 1040, lift: 2 },
    { color: 'wood', box: [200, 300], d: TRUNK, x: at(60, 190), y: 26, width: 190, lift: 2 },
    {
      color: 'palm-dark',
      box: [200, 300],
      d: LEAVES_UNDER,
      x: at(60, 190),
      y: 26,
      width: 190,
      lift: 2,
    },
    { color: 'palm', box: [200, 300], d: LEAVES, x: at(60, 190), y: 26, width: 190, lift: 3 },
    { color: 'deep', box: [200, 170], d: TENT_DOOR, x: at(420, 210), y: 22, width: 210, lift: 1 },
    { color: 'wood', box: [200, 170], d: TENT_BASE, x: at(420, 210), y: 22, width: 210, lift: 2 },
    {
      color: 'coral',
      box: [200, 170],
      d: TENT_CANVAS,
      evenodd: true,
      x: at(420, 210),
      y: 22,
      width: 210,
      lift: 3,
    },
    { color: 'coral', box: [100, 120], d: FLAME, x: at(690, 64), y: 34, width: 64, lift: 2 },
    { color: 'sun', box: [100, 120], d: FLAME_IN, x: at(690, 64), y: 34, width: 64, lift: 3 },
    { color: 'wood', box: [100, 120], d: LOGS, x: at(690, 64), y: 30, width: 64, lift: 3 },
    { color: 'coral', box: [60, 60], d: disc(30), x: at(850, 52), y: 30, width: 52, lift: 2 },
    { color: 'gloss', box: [60, 60], d: BALL_STRIPE, x: at(850, 52), y: 30, width: 52, lift: 3 },
  ];
};

export const SCENES = { sea, beach } as const;
export type SceneName = keyof typeof SCENES;

/** one piece as the mask Paper cuts its colour by */
export function sceneCut(piece: ScenePiece): string {
  const rule = piece.evenodd ? ' fill-rule="evenodd"' : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${piece.box[0]} ${piece.box[1]}" preserveAspectRatio="none"><path${rule} d="${piece.d}"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
