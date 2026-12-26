import { disc, pathBox } from './cut-path';
import { lay, type CutPiece, type MotifName, type Place } from './motifs';

/**
 * The picture at the head of each page (spec 2026-12-21, ADR 0037): one strip of ground across the
 * whole window and on it what the page is about, drawn from lib/motifs.ts. The ruler is 2400 wide
 * and 360 tall; a laptop shows its middle, from 480 to 1920. The words of the page lie over the
 * left half of that, so what stands in the scene keeps to the right of SCENE_FROM and leaves them
 * only ground, hills and the wood at the far ends. A phone shows about a thousand units round
 * `focus`.
 */
export interface PageScene {
  /** the middle of what a phone shows, on the ruler */
  focus: number;
  /** what stands behind the ground: it sinks a little as the page scrolls away (ADR 0040) */
  back: CutPiece[];
  /** the ground and what stands on it */
  front: CutPiece[];
}

export const HEAD = { x: 0, y: 0, width: 2400, height: 360 } as const;
/** nothing but ground stands left of this: there are the words (PageHead.astro) */
export const SCENE_FROM = 1076;

const band = (color: CutPiece['color'], top: number, bottom: number, shift = 0): CutPiece => ({
  color,
  d: `M0 ${top + shift}Q300 ${top - 16} 640 ${top + 4}T1260 ${top}T1840 ${top - 4}T2400 ${top + shift}V${bottom - 6}Q1900 ${bottom + 10} 1300 ${bottom - 2}T0 ${bottom - 4}Z`,
});
const at = (width: number, ...spots: [x: number, y: number, flip?: boolean][]): Place[] =>
  spots.map(([x, y, flip]) => ({ x, y, width, ...(flip ? { flip } : {}) }));

/** the wood behind: tall spruces and leafy trees, thinner toward the words */
const wood = (from: number, to: number, foot: number, size = 1): CutPiece[] => {
  const spruces: Place[] = [];
  const trees: Place[] = [];
  let x = from;
  for (let i = 0; x < to; i++) {
    const wide = (74 + ((i * 37) % 5) * 9) * size;
    const spot = { x, y: foot - ((i * 13) % 4) * 3, width: wide, flip: i % 2 === 1 };
    if (i % 3 === 2) trees.push({ ...spot, width: wide * 1.25 });
    else spruces.push(spot);
    x += wide * (0.62 + ((i * 29) % 4) * 0.07);
  }
  return [...lay('tree', trees), ...lay('spruce', spruces)];
};
/** the far ends, which only a very wide window sees, and one tree behind the words */
const ends = (foot: number): CutPiece[] => [
  ...wood(60, 470, foot, 0.95),
  ...wood(1960, 2380, foot, 1.05),
];

const things = (...list: [MotifName, Place[]][]): CutPiece[] =>
  list.flatMap(([name, places]) => lay(name, places));

/** a line between two trees and prints pegged on it */
const LINE = 'M1190 96Q1520 190 1880 92L1880 96Q1520 195 1190 100Z';
const PRINTS = [
  [1262, 120, -5],
  [1380, 142, 3],
  [1502, 150, -2],
  [1628, 143, 4],
  [1746, 124, -4],
] as const;
const quad = (x: number, y: number, w: number, h: number, lean: number) =>
  `M${x} ${y}L${x + w} ${y + lean}L${x + w - lean} ${y + h + lean}L${x - lean} ${y + h}Z`;

export const PAGE_SCENES = {
  /** O nás: the camp itself */
  camp: {
    focus: 1500,
    back: [...ends(300), ...wood(1150, 1960, 292, 1.35)],
    front: [
      band('palm', 284, 352),
      ...things(
        ['mess', at(236, [1828, 300])],
        ['tent', at(104, [1180, 300], [1296, 296], [1412, 294], [1528, 294], [1644, 297])],
        ['bench', at(84, [1310, 344], [1560, 344, true])],
        ['campfire', at(104, [1436, 348])],
      ),
    ],
  },
  /** Pro rodiče: packed, and waiting before the tent */
  packed: {
    focus: 1530,
    back: [...ends(300), ...wood(1520, 1960, 290, 1.4)],
    front: [
      band('palm', 284, 352),
      ...things(
        ['tent', at(270, [1740, 316])],
        ['sleepingBag', at(136, [1330, 222])],
        ['suitcase', at(190, [1330, 340])],
        ['backpack', at(118, [1488, 342])],
        ['boots', at(104, [1604, 346])],
        ['torch', at(92, [1200, 344, true])],
      ),
    ],
  },
  /** Co sbalit: the case open, things round it */
  packing: {
    focus: 1500,
    back: [...ends(300)],
    front: [
      band('sand', 292, 352),
      ...things(
        ['openCase', at(330, [1500, 338])],
        ['sleepingBag', at(150, [1254, 340])],
        ['boots', at(120, [1740, 342])],
        ['teddy', at(96, [1850, 340])],
        ['torch', at(84, [1130, 344, true])],
        ['bowl', at(104, [1660, 350])],
      ),
    ],
  },
  /** Kokosy: two palms on a beach, a hammock between them, coconuts in the sand */
  coconuts: {
    focus: 1560,
    back: [
      { color: 'lagoon', d: 'M0 262Q600 254 1200 262T2400 258V330H0Z' },
      { color: 'sea', d: 'M0 278Q500 270 1100 279T2400 274V330H0Z' },
      ...things(['boat', at(118, [1240, 276])]),
    ],
    front: [
      band('sand', 290, 352),
      ...things(['palm', at(208, [1476, 330], [1806, 326, true])]),
      {
        color: 'coral',
        d: 'M1484 178 1492 176Q1640 282 1792 172L1800 176Q1650 330 1484 178Z',
        lift: 2,
      },
      {
        color: 'moon',
        d: 'M1546 226Q1642 276 1738 222L1744 214 1738 236Q1642 292 1544 240Z',
        lift: 2,
      },
      ...things(
        ['coconut', at(46, [1372, 344], [1592, 346], [1646, 338], [1902, 344])],
        ['coconutHalf', at(66, [1274, 346])],
      ),
    ],
  },
  /** Přihláška: the form, the pencil and the way to the post */
  apply: {
    focus: 1500,
    back: [...ends(300), ...wood(1700, 1960, 292, 1.3)],
    front: [
      band('palm', 286, 352),
      ...things(
        ['tree', at(170, [1250, 308])],
        ['form', at(226, [1420, 336])],
        ['papers', at(170, [1604, 342])],
        ['postbox', at(144, [1772, 332])],
      ),
    ],
  },
  /** Kontakty: a letter box and a signpost by the road to the village */
  post: {
    focus: 1560,
    back: [
      { color: 'palm-dark', d: 'M1040 300Q1180 150 1340 214 1470 96 1640 186 1790 110 1960 300Z' },
      ...ends(300),
      { color: 'palm', d: 'M900 304Q1120 214 1330 268T1720 250 2060 304V330H900Z' },
      ...things(['village', at(250, [1760, 288])]),
    ],
    front: [
      band('palm', 294, 354),
      {
        color: 'sand',
        d: 'M1560 294 1610 294Q1580 316 1470 330T1180 356H1010Q1240 334 1400 318T1560 294Z',
      },
      ...things(
        ['sign', at(132, [1200, 340])],
        ['postbox', at(150, [1420, 344])],
        ['papers', at(104, [1548, 350])],
      ),
    ],
  },
  /** Ke stažení: the folder with its papers */
  folder: {
    focus: 1500,
    back: [...ends(300)],
    front: [
      band('sand', 294, 352),
      ...things(
        ['folder', at(330, [1470, 340])],
        ['form', at(150, [1716, 340])],
        ['papers', at(150, [1226, 342])],
        ['heart', at(50, [1836, 344])],
      ),
    ],
  },
  /** Nástěnka: the board under the trees, papers pinned to it */
  board: {
    focus: 1520,
    back: [...ends(300), ...wood(1160, 1330, 306, 0.9), ...wood(1700, 1900, 306, 0.9)],
    front: [
      band('palm', 292, 352),
      {
        color: 'wood',
        d: 'M1352 120H1372V338H1352ZM1668 120H1688V338H1668ZM1330 92 1520 56 1710 92 1704 108 1520 74 1336 108Z',
      },
      { color: 'kraft', d: 'M1340 116H1700V268H1340Z' },
      { color: 'note-yellow', d: `${quad(1366, 136, 74, 62, -3)}${quad(1590, 184, 82, 62, 2)}` },
      { color: 'note-sky', d: `${quad(1462, 130, 90, 74, 2)}${quad(1372, 214, 64, 42, 3)}` },
      { color: 'gloss', d: `${quad(1582, 126, 92, 48, -2)}${quad(1470, 216, 96, 40, -2)}` },
      {
        color: 'deep',
        d: 'M1378 152h48v5h-48ZM1378 164h40v5h-40ZM1378 176h44v5h-44ZM1476 148h60v6h-60ZM1476 164h52v5h-52ZM1476 176h58v5h-58ZM1602 200h56v5h-56ZM1602 212h48v5h-48ZM1602 224h54v5h-54Z',
      },
      {
        color: 'wine',
        d: `${disc(1403, 139, 6)}${disc(1507, 133, 6)}${disc(1628, 130, 6)}${disc(1631, 188, 6)}${disc(1404, 218, 5)}${disc(1518, 219, 5)}`,
        lift: 2,
      },
      ...things(['bench', at(150, [1880, 340])]),
    ],
  },
  /** Fotogalerie: prints on a line between two trees */
  line: {
    focus: 1480,
    back: [...ends(300), ...things(['tree', at(226, [1190, 312], [1880, 310, true])])],
    front: [
      band('palm', 290, 352),
      { color: 'wood', d: LINE },
      { color: 'gloss', d: PRINTS.map(([x, y, lean]) => quad(x, y, 96, 112, lean)).join('') },
      {
        color: 'sky',
        d: PRINTS.map(([x, y, lean]) => quad(x + 9, y + 10, 78, 74, lean * 0.8)).join(''),
      },
      {
        color: 'palm-dark',
        d: PRINTS.map(
          ([x, y]) =>
            `M${x + 10} ${y + 84}Q${x + 30} ${y + 44} ${x + 48} ${y + 66}T${x + 85} ${y + 56}V${y + 84}Z`,
        ).join(''),
      },
      {
        color: 'coral',
        d: PRINTS.map(([x, y], i) =>
          i % 2
            ? `M${x + 40} ${y - 6}h12v24h-12Z`
            : `M${x + 40} ${y - 6}h12v24h-12ZM${x + 30} ${y + 82}l16 -26 18 26Z`,
        ).join(''),
        lift: 2,
      },
      ...things(['bench', at(150, [1490, 344])]),
    ],
  },
} as const satisfies Record<string, PageScene>;

export type PageSceneName = keyof typeof PAGE_SCENES;

/**
 * Where the first thing of a scene stands, on the ruler: never left of SCENE_FROM, in most scenes a
 * good way right of it. The words of the page have the room up to there. The ground, the hills and a
 * road at their foot run under the words, and the wood at the far end stands outside their column.
 * Measured shape by shape: things of one colour are one path, and two trees with a line between
 * them would pass for a hill.
 */
export function sceneFrom({ back, front }: PageScene): number {
  const starts = [...back, ...front]
    .flatMap(({ d }) => d.split(/(?=M)/).filter(Boolean))
    .map(pathBox)
    .filter(({ x, y, width }) => width <= HEAD.width / 3 && y <= 280 && x + width >= 540)
    // pathBox leaves a unit of air round the path
    .map(({ x }) => x + 1);
  return Math.min(...starts);
}
