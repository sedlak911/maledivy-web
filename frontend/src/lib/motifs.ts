import type { PaperColor } from '../components/materials/types';
import { disc, movePath } from './cut-path';

/**
 * What the site draws of the camp, each thing once (spec 2026-12-21, ADR 0037): the pictures at the
 * head of the pages, the maps, the packing list and the small pictures by the words all take it
 * from here, so a tent looks the same everywhere. Drawn after the real camp: white canvas tents on
 * brick-red wooden bases, a tall wood behind them, benches of logs round the fire. A thing is a few
 * pieces of cut paper, the bottom one first, standing on the lower edge of its box.
 */
export interface CutPiece {
  color: PaperColor;
  d: string;
  evenodd?: boolean;
  /** how high the piece lies: 1 unless it stands out */
  lift?: 1 | 2 | 3;
}

export interface MotifDrawing {
  width: number;
  height: number;
  pieces: CutPiece[];
}

const ring = (cx: number, cy: number, r: number, thick: number) =>
  `${disc(cx, cy, r)}${disc(cx, cy, r - thick)}`;

/** a rectangle round its middle, turned by some degrees */
const slab = (cx: number, cy: number, wide: number, tall: number, degrees = 0) => {
  const [cos, sin] = [Math.cos((degrees * Math.PI) / 180), Math.sin((degrees * Math.PI) / 180)];
  const corner = (x: number, y: number) =>
    `${(cx + x * cos - y * sin).toFixed(1)} ${(cy + x * sin + y * cos).toFixed(1)}`;
  const [w, h] = [wide / 2, tall / 2];
  return `M${corner(-w, -h)}L${corner(w, -h)} ${corner(w, h)} ${corner(-w, h)}Z`;
};
/** an arrow from a point on: a shaft and a head, turned by some degrees from pointing right */
const arrow = (x: number, y: number, long: number, thick: number, degrees = 0) => {
  const [cos, sin] = [Math.cos((degrees * Math.PI) / 180), Math.sin((degrees * Math.PI) / 180)];
  const at = (along: number, side: number) =>
    `${(x + along * cos - side * sin).toFixed(1)} ${(y + along * sin + side * cos).toFixed(1)}`;
  const [t, head] = [thick / 2, thick * 1.6];
  return `M${at(0, -t)}L${at(long - head * 1.3, -t)} ${at(long - head * 1.3, -head)} ${at(long, 0)} ${at(long - head * 1.3, head)} ${at(long - head * 1.3, t)} ${at(0, t)}Z`;
};
/** the letter S (sever): beside an arrow that points to the north */
const north = (x: number, y: number) =>
  movePath(
    'M10 3Q8 0 5 0 0 0 0 4 0 7 5 8 7.5 8.5 7.5 10 7.5 12 5 12 3 12 2 10L0 11.5Q1.5 14 5 14 10 14 10 10 10 6.5 5 5.8 2.5 5.3 2.5 4 2.5 2.2 5 2.2 7 2.2 8 4Z',
    x,
    y,
    1.2,
  );

/**
 * A pile of logs seen from its side: a log across, then the ends of two that lie away from us, and
 * so on up; `narrow` is how much shorter each floor is than the one under it.
 */
function pile(cx: number, foot: number, half: number, narrow: number) {
  const T = 13;
  const across: string[] = [];
  const bark: string[] = [];
  const cut: string[] = [];
  for (let floor = 0; floor < 6; floor++) {
    const y = foot - T / 2 - floor * T;
    const reach = half - floor * narrow;
    if (floor % 2) across.push(slab(cx, y, reach * 2, T - 1.5, floor % 4 === 1 ? 0.7 : -0.7));
    else
      for (const x of [cx - reach + 11, cx + reach - 11]) {
        bark.push(disc(x, y, T / 2 + 0.6));
        cut.push(disc(x, y, T / 2 - 1.6));
      }
  }
  return { across: across.join(''), bark: bark.join(''), cut: cut.join('') };
}
const PYRE = pile(60, 116, 54, 0);
const PAGODA = pile(60, 116, 57, 5.5);
const FIRE = 'M62 4Q66 22 80 34 94 52 84 78L78 108H40L34 80Q28 58 42 44 48 36 46 24 58 18 62 4Z';
const FIRE_HEART = 'M62 40Q64 52 72 60 78 74 70 90L66 106H50L46 86Q46 70 54 62 60 54 62 40Z';
/** the stones round a fire */
const STONES =
  'M2 114Q8 108 15 114L16 122H1ZM19 117Q27 111 34 117L35 124H18ZM38 118Q46 112 54 118L55 125H37ZM58 118Q66 112 74 118L75 125H57ZM78 118Q86 112 94 117L95 124H77ZM97 115Q105 109 112 114L114 122H97Z';

/** a sheet of a map: a wood, a brook, a path */
const MAP_SHEET: CutPiece[] = [
  { color: 'gloss', d: 'M6 8 214 4 216 152 4 156Z' },
  {
    color: 'palm',
    d: 'M118 14Q152 6 208 12L209 58Q184 72 160 60 128 58 118 14ZM12 118Q44 104 66 126 70 142 62 149L12 150Z',
  },
  {
    color: 'lagoon',
    d: 'M10 76Q50 62 84 84T150 108 212 96L213 106Q180 122 146 118T80 94 10 86Z',
  },
];
/** the plate of a compass with its dial: `turn` is where its arrow points, up is 0 */
const plate = (cx: number, cy: number, turn: number): CutPiece[] => {
  const rad = (turn * Math.PI) / 180;
  const along = (far: number): [number, number] => [
    cx + far * Math.sin(rad),
    cy - far * Math.cos(rad),
  ];
  const [dialX, dialY] = along(-16);
  const [tipX, tipY] = along(18);
  return [
    { color: 'sea', d: slab(cx, cy, 56, 104, turn), lift: 2 },
    { color: 'kraft', d: ring(dialX, dialY, 24, 6), evenodd: true, lift: 2 },
    // the arrow of the plate, and the needle, which points up the page whatever the plate does: the
    // map lies the way the land does
    {
      color: 'coral',
      d: `${arrow(tipX, tipY, 28, 5, turn - 90)}M${dialX - 6} ${dialY}L${dialX} ${dialY - 17} ${dialX + 6} ${dialY}Z`,
      lift: 2,
    },
    {
      color: 'deep',
      d: `M${dialX - 6} ${dialY}L${dialX} ${dialY + 17} ${dialX + 6} ${dialY}Z`,
      lift: 2,
    },
  ];
};

export const MOTIFS = {
  /** the camp's tent: canvas over a wooden base, seen from the corner */
  tent: {
    width: 124,
    height: 100,
    pieces: [
      { color: 'coral-text', d: 'M64 70 120 68 119 95 64 99Z' },
      { color: 'coral', d: 'M7 71 65 70 65 99 8 98Z' },
      { color: 'gloss', d: 'M37 7 100 4 123 70 64 72Z' },
      { color: 'moon', d: 'M37 6 67 72 3 73Z', lift: 2 },
      { color: 'deep', d: 'M37 30 49 72 24 72.5Z' },
    ],
  },
  spruce: {
    width: 74,
    height: 150,
    pieces: [
      { color: 'wood', d: 'M32 118H43L45 150H30Z' },
      {
        color: 'palm-dark',
        d: 'M37 2 53 36 46 35 61 70 52 68 73 124 40 128 1 125 22 69 13 71 28 35 21 37Z',
      },
    ],
  },
  /** a leafy tree */
  tree: {
    width: 110,
    height: 150,
    pieces: [
      { color: 'wood', d: 'M49 84 61 83 65 150H46Z' },
      {
        color: 'palm',
        d: 'M52 4Q74-2 84 16 106 20 104 42 114 62 98 76 90 98 66 92 48 104 34 90 10 92 8 70-4 54 8 38 6 16 28 14 36 2 52 4Z',
      },
    ],
  },
  bush: {
    width: 90,
    height: 40,
    pieces: [{ color: 'palm', d: 'M2 40Q0 20 18 20 24 2 42 8 58-2 66 14 88 14 88 40Z' }],
  },
  /** the fire in its ring of stones */
  campfire: {
    width: 110,
    height: 84,
    pieces: [
      { color: 'wood', d: 'M16 70 22 62 96 76 94 84ZM94 70 88 62 14 76 16 84Z' },
      {
        color: 'coral',
        d: 'M54 2Q60 20 74 30 84 46 76 62 66 78 48 76 30 72 30 52 32 36 44 28 42 14 54 2Z',
      },
      { color: 'sun', d: 'M55 32Q58 44 66 50 68 66 56 72 42 72 42 58 44 46 55 32Z', lift: 2 },
      {
        color: 'kraft',
        d: 'M4 72Q14 64 22 72L24 84H2ZM26 76Q36 68 44 76L45 84H25ZM47 76Q56 69 64 76L65 84H46ZM66 76Q76 68 84 76L85 84H66ZM87 72Q96 64 106 72L108 84H86Z',
        lift: 2,
      },
    ],
  },
  /** a log to sit on */
  bench: {
    width: 100,
    height: 30,
    pieces: [
      { color: 'wood', d: 'M14 20H24V30H14ZM74 20H84V30H74ZM4 4H90V22H4Z' },
      { color: 'sand', d: 'M90 4A5 9 0 0 1 90 22 5 9 0 0 1 90 4Z' },
    ],
  },
  /** the canvas dining hall with its long table */
  mess: {
    width: 240,
    height: 128,
    pieces: [
      { color: 'sand', d: 'M24 50H216V124H24Z' },
      { color: 'deep', d: 'M46 58H112V124H46ZM128 58H194V124H128Z' },
      {
        color: 'wood',
        d: 'M54 92H106V98H54ZM60 98H65V124H60ZM95 98H100V124H95ZM136 92H188V98H136ZM142 98H147V124H142ZM177 98H182V124H177Z',
      },
      {
        color: 'gloss',
        d: 'M4 56 58 6 184 4 236 56 224 64 212 56 198 64 184 56 170 64 156 56 142 64 128 56 114 64 100 56 86 64 72 56 58 64 44 56 30 64 18 56Z',
        lift: 2,
      },
    ],
  },
  /** a kettle over the fire */
  kettle: {
    width: 110,
    height: 130,
    pieces: [
      { color: 'wood', d: 'M52 2 58 3 18 130H10ZM58 2 52 3 92 130H100Z' },
      { color: 'coral', d: 'M56 86Q58 98 68 104 72 122 56 126 40 124 42 108 48 100 56 86Z' },
      { color: 'sun', d: 'M56 102Q58 110 62 114 62 124 54 124 48 120 50 112Z' },
      { color: 'deep', d: 'M53 8H57V56H53ZM30 56H80Q80 86 55 88 30 86 30 56Z', lift: 2 },
      { color: 'coral-text', d: 'M34 54Q55 46 76 54L76 59H34Z', lift: 2 },
    ],
  },
  /** a target on its stand, two arrows in it */
  target: {
    width: 100,
    height: 130,
    pieces: [
      { color: 'wood', d: 'M28 70 36 72 20 130H11ZM72 70 64 72 80 130H89Z' },
      { color: 'gloss', d: disc(50, 48, 44) },
      { color: 'lagoon', d: ring(50, 48, 35, 9), evenodd: true },
      { color: 'coral', d: disc(50, 48, 17) },
      { color: 'wood', d: 'M54 45 92 22 94 25 56 49ZM46 56 82 72 80 75 45 60Z', lift: 2 },
    ],
  },
  compass: {
    width: 100,
    height: 108,
    pieces: [
      { color: 'kraft', d: `${disc(50, 58, 48)}M42 2H58V14H42Z` },
      { color: 'gloss', d: disc(50, 58, 38) },
      {
        color: 'deep',
        d: 'M48.5 22H51.5V30H48.5ZM48.5 86H51.5V94H48.5ZM14 56.5H22V59.5H14ZM78 56.5H86V59.5H78Z',
      },
      { color: 'coral', d: 'M72 32 56 64 44 52Z', lift: 2 },
      { color: 'deep', d: 'M28 84 44 52 56 64Z', lift: 2 },
    ],
  },
  /** the train to the camp: an engine and a carriage */
  train: {
    width: 320,
    height: 84,
    pieces: [
      {
        color: 'deep',
        d: `${disc(34, 73, 10)}${disc(70, 73, 10)}${disc(110, 73, 10)}${disc(192, 73, 10)}${disc(228, 73, 10)}${disc(286, 73, 10)}M146 60H164V65H146Z`,
      },
      { color: 'coral', d: 'M4 20 14 10H146V68H4Z' },
      { color: 'lagoon', d: 'M162 10H284Q304 14 314 46V68H162Z' },
      { color: 'moon', d: 'M4 48H146V54H4ZM162 48H314L315 54H162Z' },
      {
        color: 'sky',
        d: 'M18 20H42V40H18ZM52 20H76V40H52ZM86 20H110V40H86ZM120 20H138V40H120ZM174 20H198V40H174ZM208 20H232V40H208ZM246 20H280Q292 24 296 40H246Z',
      },
    ],
  },
  backpack: {
    width: 100,
    height: 118,
    pieces: [
      { color: 'wood', d: 'M36 14Q36 2 50 2T64 14V24H56V14Q56 9 50 9T44 14V24H36Z' },
      { color: 'lagoon', d: 'M16 44Q16 14 50 14T84 44V112Q50 120 16 112Z' },
      { color: 'deep', d: 'M8 62H22V104Q8 104 6 92ZM92 62H78V104Q92 104 94 92Z' },
      { color: 'sun', d: 'M28 70H72V102Q50 107 28 102Z', lift: 2 },
      { color: 'kraft', d: 'M22 48Q50 58 78 48V56Q50 66 22 56ZM46 76H54V88H46Z', lift: 2 },
    ],
  },
  /** a suitcase, shut and strapped */
  suitcase: {
    width: 140,
    height: 104,
    pieces: [
      { color: 'wood', d: 'M50 18V8Q50 2 58 2H82Q90 2 90 8V18H82V10H58V18Z' },
      { color: 'coral', d: 'M4 18 136 16 138 102 2 103Z' },
      { color: 'coral-text', d: 'M3 56 137 55V61L3 62Z' },
      { color: 'kraft', d: 'M28 17H40V103H28ZM100 17H112V103H100Z', lift: 2 },
      { color: 'moon', d: 'M54 72 86 70 87 90 55 92Z', lift: 2 },
    ],
  },
  /** the suitcase open, things in it */
  openCase: {
    width: 240,
    height: 150,
    pieces: [
      { color: 'coral-text', d: 'M20 4 220 2 232 84 8 86Z' },
      { color: 'sand', d: 'M32 14 208 12 218 78 22 80Z' },
      { color: 'lagoon', d: 'M26 62Q30 38 60 40T96 62V96H26Z' },
      { color: 'sun', d: 'M84 58 104 40 124 50 144 40 164 58 152 70V96H94V70Z', lift: 2 },
      { color: 'gloss', d: 'M154 52 210 46 216 96H152Z' },
      { color: 'palm', d: 'M158 60 211 55 212 62 159 67ZM159 74 213 69 214 76 159 81Z' },
      { color: 'coral', d: 'M4 86 236 84 232 146 8 148Z', lift: 3 },
      { color: 'kraft', d: 'M54 86H66V148H54ZM172 86H184V147H172ZM104 98H136V110H104Z', lift: 3 },
    ],
  },
  /** the sleeping bag, rolled */
  sleepingBag: {
    width: 130,
    height: 70,
    pieces: [
      { color: 'palm', d: 'M30 4H98A32 32 0 0 1 98 68H30Z' },
      { color: 'palm-dark', d: disc(33, 36, 32) },
      { color: 'moon', d: `${ring(33, 36, 23, 5)}${ring(33, 36, 12, 5)}`, evenodd: true },
      { color: 'kraft', d: 'M72 3H80V69H72ZM100 4 108 6V66L100 68Z', lift: 2 },
    ],
  },
  /** wellingtons */
  boots: {
    width: 120,
    height: 100,
    pieces: [
      { color: 'coral-text', d: 'M58 88H118V98H58Z' },
      { color: 'coral', d: 'M66 8 94 6 95 56Q116 60 118 78V90H60V56Z' },
      { color: 'coral-text', d: 'M2 90H62V100H2Z', lift: 2 },
      { color: 'coral', d: 'M10 10 38 8 39 58Q60 62 62 80V92H4V58Z', lift: 2 },
      { color: 'moon', d: 'M9 18 38 16V22L9 24Z', lift: 2 },
    ],
  },
  /** a head torch and its light */
  torch: {
    width: 130,
    height: 70,
    pieces: [
      { color: 'sun', d: 'M62 24 128 2V68L62 46Z' },
      { color: 'deep', d: 'M4 22H46V48H4Z' },
      { color: 'coral', d: 'M44 16 66 10V60L44 54Z', lift: 2 },
      { color: 'moon', d: 'M18 26H32V32H18Z', lift: 2 },
    ],
  },
  tshirt: {
    width: 120,
    height: 104,
    pieces: [
      { color: 'lagoon', d: 'M38 4Q60 20 82 4L118 24 106 48 92 42V102H28V42L14 48 2 24Z' },
      { color: 'gloss', d: 'M29 58H91V68H29ZM29 78H91V88H29Z' },
    ],
  },
  /** a mug, a brush and paste */
  wash: {
    width: 100,
    height: 120,
    pieces: [
      { color: 'coral', d: 'M58 6 66 4 76 62 68 64Z' },
      { color: 'gloss', d: 'M56 4 74 0 77 20 60 24Z' },
      { color: 'palm', d: 'M24 14H46L44 66H28Z' },
      { color: 'gloss', d: 'M28 4H42V14H28Z' },
      { color: 'sky', d: 'M14 50H78L74 118H18Z', lift: 2 },
      {
        color: 'lagoon',
        d: 'M15 66H77L76 76H16ZM78 62Q98 62 96 80T74 98L75 90Q88 90 88 80T77 70Z',
        lift: 2,
      },
    ],
  },
  /** a mess tin with a spoon */
  bowl: {
    width: 130,
    height: 96,
    pieces: [
      { color: 'wood', d: 'M96 2Q108 0 108 12T98 26L74 56 68 50 90 20Q86 6 96 2Z' },
      { color: 'coral-text', d: 'M12 44Q62 30 112 44L108 54H16Z' },
      { color: 'moon', d: 'M4 48H122Q118 92 84 94H42Q8 92 4 48Z', lift: 2 },
      { color: 'sea', d: 'M10 62H116L113 70H13Z', lift: 2 },
    ],
  },
  /** a book and a teddy bear */
  teddy: {
    width: 110,
    height: 120,
    pieces: [
      {
        color: 'kraft',
        d: `${disc(30, 18, 13)}${disc(80, 18, 13)}M20 74Q4 78 6 96L26 100ZM90 74Q106 78 104 96L84 100Z`,
      },
      { color: 'kraft', d: 'M55 60Q90 62 88 96 84 120 55 120T22 96Q20 62 55 60Z' },
      { color: 'kraft', d: disc(55, 38, 30), lift: 2 },
      {
        color: 'sand',
        d: `${disc(55, 48, 12)}M55 74Q74 76 72 96 68 110 55 110T38 96Q36 76 55 74Z`,
        lift: 2,
      },
      { color: 'deep', d: `${disc(44, 34, 3)}${disc(66, 34, 3)}M50 43H60L55 49Z`, lift: 2 },
    ],
  },
  /** papers in an envelope */
  papers: {
    width: 120,
    height: 100,
    pieces: [
      { color: 'gloss', d: 'M18 4 92 2 96 80 20 82Z' },
      { color: 'lagoon', d: 'M28 14H70V19H28ZM28 25H84V30H28ZM28 36H80V41H28Z' },
      { color: 'kraft', d: 'M4 44 60 72 116 42 117 98 5 99Z', lift: 2 },
      { color: 'coral', d: disc(60, 78, 9), lift: 3 },
    ],
  },
  /** a phone that stays at home */
  phone: {
    width: 100,
    height: 110,
    pieces: [
      { color: 'deep', d: 'M28 4 72 3 73 106 27 107Z' },
      { color: 'sky', d: 'M33 14H67V92H33Z' },
      { color: 'coral', d: 'M6 92 88 10 96 19 14 101Z', lift: 2 },
    ],
  },
  /** a signpost */
  sign: {
    width: 120,
    height: 130,
    pieces: [
      { color: 'wood', d: 'M54 10H66V130H54Z' },
      { color: 'sand', d: 'M8 16 96 13 116 32 97 50 9 52Z', lift: 2 },
      { color: 'kraft', d: 'M112 62 30 60 10 78 31 94 111 96Z', lift: 2 },
    ],
  },
  /** a letter box on its post */
  postbox: {
    width: 90,
    height: 130,
    pieces: [
      { color: 'wood', d: 'M38 70H52V130H38Z' },
      { color: 'gloss', d: 'M26 8 66 4 68 40 28 42Z' },
      { color: 'sun', d: 'M8 38Q8 20 24 20H66Q82 20 82 38V80H8Z', lift: 2 },
      { color: 'deep', d: 'M20 38H70V44H20Z', lift: 2 },
      { color: 'coral', d: 'M36 54H54V70H36Z', lift: 2 },
    ],
  },
  /** the application and a pencil on it */
  form: {
    width: 130,
    height: 130,
    pieces: [
      { color: 'gloss', d: 'M8 6 98 2 104 124 12 128Z' },
      { color: 'coral', d: 'M20 18 66 16V26L20 28Z' },
      {
        color: 'lagoon',
        d: 'M20 42 90 39V43L20 46ZM20 58 90 55V59L20 62ZM20 74 74 72V76L20 78ZM22 92H34V104H22ZM42 95 80 93V98L42 100Z',
      },
      { color: 'sun', d: 'M118 30 128 38 76 104 66 96Z', lift: 2 },
      { color: 'sand', d: 'M66 96 76 104 60 112Z', lift: 2 },
      { color: 'deep', d: 'M63 104 67 107 60 112Z', lift: 2 },
    ],
  },
  /** a folder with papers looking out */
  folder: {
    width: 170,
    height: 130,
    pieces: [
      { color: 'wood', d: 'M6 22 62 20 72 32 164 30V126H6Z' },
      { color: 'gloss', d: 'M24 8 104 4 108 90H28Z' },
      { color: 'sky', d: 'M70 14 146 18 142 100H66Z' },
      { color: 'coral', d: 'M34 18 72 16V24L34 26ZM80 28 130 31V37L80 34Z' },
      { color: 'kraft', d: 'M2 50 168 46 162 126 8 128Z', lift: 2 },
      { color: 'moon', d: 'M56 74 114 72 115 96 57 98Z', lift: 2 },
    ],
  },
  /** cottages under a church tower: the village */
  village: {
    width: 230,
    height: 130,
    pieces: [
      { color: 'gloss', d: 'M92 50H124V130H92Z' },
      { color: 'coral-text', d: 'M108 2 130 52H86Z' },
      { color: 'moon', d: 'M10 88H78V130H10ZM140 84H214V130H140Z', lift: 2 },
      { color: 'coral', d: 'M2 90 24 60H66L86 90ZM132 86 152 54H202L224 86Z', lift: 2 },
      {
        color: 'deep',
        d: 'M22 100H36V114H22ZM50 100H64V130H50ZM102 64H114V80H102ZM152 98H166V112H152ZM184 98H198V130H184Z',
        lift: 2,
      },
    ],
  },
  moon: {
    width: 90,
    height: 90,
    pieces: [{ color: 'moon', d: 'M58 4A42 42 0 1 0 86 58 34 34 0 0 1 58 4Z' }],
  },
  sun: {
    width: 100,
    height: 100,
    pieces: [{ color: 'sun', d: disc(50, 50, 46) }],
  },
  cloud: {
    width: 200,
    height: 92,
    pieces: [
      {
        color: 'gloss',
        d: 'M30 90a26 26 0 0 1 4-52a34 34 0 0 1 62-14a30 30 0 0 1 56 12a28 28 0 0 1 18 54Z',
      },
    ],
  },
  ball: {
    width: 70,
    height: 70,
    pieces: [
      { color: 'gloss', d: disc(35, 35, 33) },
      {
        color: 'coral',
        d: 'M35 2Q14 35 35 68A33 33 0 0 1 35 2ZM35 2A33 33 0 0 1 35 68Q56 35 35 2Z',
      },
    ],
  },
  heart: {
    width: 90,
    height: 84,
    pieces: [
      {
        color: 'coral',
        d: 'M45 82Q2 50 4 26 8 2 28 4 40 6 45 20 50 6 62 4 82 2 86 26 88 50 45 82Z',
      },
    ],
  },
  coin: {
    width: 100,
    height: 100,
    pieces: [
      { color: 'sun', d: disc(50, 50, 46) },
      { color: 'kraft', d: ring(50, 50, 35, 6), evenodd: true },
      { color: 'kraft', d: 'M44 32H52V46L62 32H72L58 50 72 68H62L52 54V68H44Z' },
    ],
  },
  /** a leaf of a calendar */
  calendar: {
    width: 100,
    height: 100,
    pieces: [
      { color: 'gloss', d: 'M8 14 92 12 94 94 6 96Z' },
      { color: 'coral', d: 'M8 14 92 12 92.5 34 7.5 35Z' },
      { color: 'lagoon', d: 'M20 46H36V60H20ZM42 46H58V60H42ZM64 46H80V60H64ZM20 68H36V82H20Z' },
      { color: 'sun', d: 'M42 67H60V84H42Z', lift: 2 },
    ],
  },
  umbrella: {
    width: 110,
    height: 110,
    pieces: [
      { color: 'wood', d: 'M52 50H58V94Q58 108 46 108T34 96H40Q40 102 46 102T52 94Z' },
      {
        color: 'coral',
        d: 'M4 56Q8 10 55 8T106 56Q96 46 88 56 72 46 55 56 38 46 22 56 14 46 4 56Z',
      },
      { color: 'coral-text', d: 'M55 8Q34 26 38 51 46 48 55 56 64 48 72 51 76 26 55 8Z' },
    ],
  },
  thermometer: {
    width: 60,
    height: 120,
    pieces: [
      { color: 'gloss', d: 'M20 14Q20 4 30 4T40 14V72A22 22 0 1 1 20 72Z' },
      { color: 'coral', d: `M27 34H33V82H27Z${disc(30, 92, 13)}` },
    ],
  },
  /** a tick under a glass */
  tick: {
    width: 110,
    height: 110,
    pieces: [
      { color: 'wood', d: 'M72 64 106 98 98 106 64 72Z' },
      { color: 'lagoon', d: disc(44, 44, 40) },
      { color: 'gloss', d: disc(44, 44, 31) },
      {
        color: 'deep',
        d: `M44 32Q58 34 57 48T44 62 31 50 44 32ZM40 24H48V34H40ZM30 38 20 32 22 29 33 35ZM58 38 68 32 66 29 55 35ZM30 48H18V45H30ZM58 48H70V45H58ZM32 56 22 63 24 66 35 59ZM56 56 66 63 64 66 53 59Z`,
      },
    ],
  },
  /** a canoe with its paddle */
  boat: {
    width: 150,
    height: 60,
    pieces: [
      { color: 'wood', d: 'M92 2 98 5 66 48 60 45ZM54 44Q62 40 66 48L56 60Q48 58 48 52Z' },
      {
        color: 'coral',
        d: 'M4 18Q14 32 30 32H120Q136 32 146 18 146 54 116 56H34Q4 54 4 18Z',
        lift: 2,
      },
      { color: 'moon', d: 'M22 40H128L124 46H26Z', lift: 2 },
    ],
  },
  camera: {
    width: 130,
    height: 96,
    pieces: [
      { color: 'deep', d: 'M42 4H84L92 20H36ZM14 12H32V22H14Z' },
      { color: 'coral', d: 'M4 18 126 16 127 92 3 94Z' },
      { color: 'moon', d: 'M4 34 126 33V48L4 49Z' },
      { color: 'gloss', d: disc(65, 56, 31), lift: 2 },
      { color: 'deep', d: disc(65, 56, 23), lift: 2 },
      { color: 'sky', d: disc(58, 48, 7), lift: 2 },
    ],
  },
  /** the big army tent the camp eats in: its sides rolled up, long tables under it */
  hangar: {
    width: 260,
    height: 124,
    pieces: [
      { color: 'deep', d: 'M22 58H238V118H22Z' },
      {
        color: 'kraft',
        d: 'M38 84H112V91H38ZM46 91H51V118H46ZM99 91H104V118H99ZM148 84H222V91H148ZM156 91H161V118H156ZM209 91H214V118H209Z',
      },
      { color: 'wood', d: 'M20 56H26V120H20ZM127 56H133V120H127ZM234 56H240V120H234Z' },
      { color: 'note-brown', d: 'M4 58 40 12Q130 -2 220 12L256 58Q130 48 4 58Z', lift: 2 },
      { color: 'sky', d: 'M4 57Q130 47 256 57L253 70Q130 60 7 70Z', lift: 2 },
    ],
  },
  /** the kitchen: a cabin of dark boards with a counter to hand the food over */
  cabin: {
    width: 170,
    height: 120,
    pieces: [
      { color: 'wood', d: 'M14 34H156V116H14Z' },
      { color: 'deep', d: 'M30 54H98V84H30Z' },
      { color: 'kraft', d: 'M24 84H104V91H24ZM112 52H144V116H112Z' },
      { color: 'sea', d: 'M2 30 14 8 158 14 168 38Z', lift: 2 },
      { color: 'gloss', d: 'M34 98H48V118H34ZM54 102H70V118H54Z', lift: 2 },
    ],
  },
  teepee: {
    width: 110,
    height: 140,
    pieces: [
      { color: 'wood', d: 'M36 2 41 0 60 32 54 34ZM72 0 77 3 58 36 53 32ZM54 0H59V30H54Z' },
      { color: 'gloss', d: 'M56 20 108 136Q56 142 3 136Z' },
      { color: 'moon', d: 'M56 20 74 57 60 138 108 136Z' },
      { color: 'deep', d: 'M56 78 72 138 42 138.5Z' },
    ],
  },
  /** a coconut palm on the beach */
  palm: {
    width: 210,
    height: 300,
    pieces: [
      {
        color: 'palm-dark',
        d: 'M104 98Q62 78 14 124 62 98 102 110ZM104 98Q156 92 192 146 152 108 104 110ZM104 96Q92 40 44 22 92 48 100 102Z',
      },
      { color: 'wood', d: 'M94 298Q112 190 97 98L113 95Q134 184 122 298Z' },
      {
        color: 'palm',
        d: 'M106 98Q58 44 2 84 56 66 102 106ZM106 98Q96 24 30 4 86 34 98 104ZM106 98Q132 24 194 18 142 46 112 104ZM106 98Q168 64 208 112 154 84 108 108Z',
      },
      { color: 'wood', d: `${disc(96, 113, 12)}${disc(117, 116, 13)}`, lift: 2 },
    ],
  },
  coconut: {
    width: 60,
    height: 58,
    pieces: [
      { color: 'wood', d: 'M30 2Q52 3 57 25 59 48 38 56 14 58 4 38 0 12 30 2Z' },
      { color: 'logo', d: `${disc(24, 20, 3.4)}${disc(36, 19, 3.4)}${disc(31, 29, 3.4)}` },
    ],
  },
  /** half a coconut: the shell, the white inside */
  coconutHalf: {
    width: 64,
    height: 40,
    pieces: [
      { color: 'wood', d: 'M2 12Q4 38 32 39 60 38 62 12Z' },
      { color: 'gloss', d: 'M2 12Q6 2 32 2T62 12Q56 22 32 22T2 12Z' },
      { color: 'sky', d: 'M12 12Q16 7 32 7T52 12Q46 17 32 17T12 12Z' },
    ],
  },
  /** two ropes tied into one: a reef knot */
  knot: {
    width: 100,
    height: 56,
    pieces: [
      {
        color: 'coral',
        d: 'M0 14H30Q44 2 60 2 76 4 76 28T60 54Q44 54 30 42H0V34H32Q46 46 60 46 68 44 68 28T60 10Q46 10 34 22H0Z',
      },
      {
        color: 'moon',
        d: 'M100 14H70Q66 10 60 7L55 12Q62 16 66 22H100ZM100 42H70Q66 46 60 49L55 44Q62 40 66 34H100ZM40 2Q24 4 24 28T40 54L46 51 41 46Q32 44 32 28T41 10L46 5Z',
        lift: 2,
      },
    ],
  },
  /** how a bowline is remembered: the dragon out of its pond, and the tree it goes round */
  dragon: {
    width: 200,
    height: 124,
    pieces: [
      { color: 'wood', d: 'M144 56H160L166 116H138Z' },
      {
        color: 'palm',
        d: 'M152 2Q182 0 186 26 202 42 184 58 166 74 146 64 118 66 120 42 110 20 132 12 138 2 152 2Z',
      },
      { color: 'sea', d: 'M2 104Q8 88 66 88T130 104Q124 122 66 122T2 104Z' },
      {
        color: 'sun',
        d: 'M46 88 34 82 47 76ZM48 72 38 62 54 62ZM57 58 52 44 67 52ZM18 94 20 82 28 92Z',
      },
      {
        color: 'palm-dark',
        d: 'M46 106Q38 74 56 58 74 44 92 54 100 60 100 66L114 70Q116 78 108 80L90 80Q80 80 80 70 72 66 66 74 60 86 66 106ZM10 106Q22 82 38 106Z',
        lift: 2,
      },
      { color: 'gloss', d: disc(88, 62, 4.4), lift: 2 },
      { color: 'deep', d: disc(89, 62, 2), lift: 2 },
    ],
  },
  /** a word in Morse code: dots and dashes */
  morse: {
    width: 96,
    height: 56,
    pieces: [
      {
        color: 'moon',
        d: `${disc(10, 14, 7)}M26 8H58V20H26Z${disc(76, 14, 7)}M4 36H36V48H4Z${disc(54, 42, 7)}${disc(76, 42, 7)}`,
      },
    ],
  },
  eye: {
    width: 100,
    height: 56,
    pieces: [
      { color: 'gloss', d: 'M2 28Q26 2 50 2T98 28Q74 54 50 54T2 28Z' },
      { color: 'lagoon', d: disc(50, 28, 19) },
      { color: 'deep', d: disc(50, 28, 9) },
      { color: 'gloss', d: disc(57, 21, 4), lift: 2 },
    ],
  },
  /** the fire like a pyramid of floors, each a little shorter */
  pagoda: {
    width: 120,
    height: 126,
    pieces: [
      { color: 'coral', d: FIRE },
      { color: 'sun', d: FIRE_HEART },
      { color: 'wood', d: PAGODA.across },
      { color: 'wood', d: PAGODA.bark, lift: 2 },
      { color: 'sand', d: PAGODA.cut, lift: 2 },
      { color: 'kraft', d: STONES, lift: 2 },
    ],
  },
  /** a square of logs of one length */
  pyre: {
    width: 120,
    height: 126,
    pieces: [
      { color: 'coral', d: FIRE },
      { color: 'sun', d: FIRE_HEART },
      { color: 'wood', d: PYRE.across },
      { color: 'wood', d: PYRE.bark, lift: 2 },
      { color: 'sand', d: PYRE.cut, lift: 2 },
      { color: 'kraft', d: STONES, lift: 2 },
    ],
  },
  /** logs with their ends together, pushed in through the night */
  watchFire: {
    width: 136,
    height: 104,
    pieces: [
      { color: 'wood', d: `${slab(42, 58, 52, 12, 18)}${slab(94, 58, 52, 12, -18)}` },
      {
        color: 'coral',
        d: 'M69 4Q74 20 86 32 96 50 86 68 78 80 66 80 48 78 46 60 46 44 58 34 66 24 69 4Z',
      },
      { color: 'sun', d: 'M69 36Q72 46 78 54 80 68 70 74 56 74 56 62 58 52 69 36Z' },
      {
        color: 'wood',
        d: `${slab(36, 82, 62, 14, -14)}${slab(100, 82, 62, 14, 14)}M60 74H78L81 98H57Z`,
        lift: 2,
      },
      { color: 'sand', d: `${disc(8, 89, 6.5)}${disc(128, 89, 6.5)}${disc(69, 95, 8)}`, lift: 2 },
      { color: 'kraft', d: `${disc(8, 89, 3)}${disc(128, 89, 3)}${disc(69, 95, 4)}`, lift: 2 },
    ],
  },
  /** a Scots pine, its trunk red higher up, and its needles two and two */
  pine: {
    width: 150,
    height: 150,
    pieces: [
      { color: 'wood', d: 'M42 74H54L58 148H38Z' },
      { color: 'coral-text', d: 'M44 30H50L54 92 58 80 64 84 55 104H42L40 88 28 76 32 71 42 82Z' },
      {
        color: 'palm-dark',
        d: 'M48 2Q70 0 74 14 92 20 82 34 58 40 40 36 18 40 16 26 20 10 48 2ZM20 52Q38 44 42 58 40 72 20 72 2 70 4 60 8 52 20 52ZM70 58Q92 54 94 68 90 80 72 80 54 80 54 70 58 60 70 58Z',
      },
      { color: 'wood', d: 'M116 128 122 126 128 150H114Z' },
      {
        color: 'palm',
        d: 'M116 130Q104 82 112 34 114 34 113 36 110 84 121 128ZM118 130Q128 84 142 44 144 44 143 48 132 90 124 128Z',
      },
    ],
  },
  daisy: {
    width: 110,
    height: 130,
    pieces: [
      {
        color: 'palm-dark',
        d: 'M54 126Q28 100 6 108 4 122 54 128ZM54 126Q42 92 24 88 20 102 52 128ZM56 126Q82 100 104 108 106 122 56 128ZM56 126Q68 92 86 88 90 102 58 128Z',
      },
      { color: 'palm', d: 'M52 126Q58 92 52 52H57Q64 92 58 126Z' },
      {
        color: 'gloss',
        d: 'M55 38Q46 22 50 4 55-1 60 4 64 22 55 38ZM55 38Q56 20 70 9 78 8 77 16 70 32 55 38ZM55 38Q66 24 84 24 91 28 86 34 72 42 55 38ZM55 38Q72 36 85 48 86 56 79 56 63 52 55 38ZM55 38Q68 48 69 66 64 73 58 68 50 54 55 38ZM55 38Q58 56 46 69 38 70 38 62 42 46 55 38ZM55 38Q46 52 28 54 21 51 25 44 38 36 55 38ZM55 38Q38 42 24 32 22 24 29 23 46 26 55 38ZM55 38Q40 28 38 12 42 5 48 9 56 20 55 38Z',
        lift: 2,
      },
      { color: 'sun', d: disc(55, 38, 11), lift: 2 },
    ],
  },
  /** a wild boar's print: two claws, two small ones behind */
  boarTrack: {
    width: 110,
    height: 120,
    pieces: [
      { color: 'sand', d: 'M52 2Q92-1 106 34 112 74 92 104 62 124 28 114 0 96 3 54 10 10 52 2Z' },
      {
        color: 'wood',
        d: 'M51 18Q32 26 30 54 32 76 48 80 53 62 51 18ZM59 18Q78 26 80 54 78 76 62 80 57 62 59 18ZM32 84Q22 86 20 98 30 104 42 94 42 86 32 84ZM78 84Q88 86 90 98 80 104 68 94 68 86 78 84Z',
      },
    ],
  },
  /** a hare's: the long hind feet land in front of the small fore ones */
  hareTrack: {
    width: 110,
    height: 120,
    pieces: [
      { color: 'sky', d: 'M50 2Q90 0 104 36 112 78 90 106 60 124 26 112-1 92 4 48 12 8 50 2Z' },
      {
        color: 'lagoon',
        d: 'M36 12Q46 14 45 32 45 52 38 56 29 54 29 34 28 14 36 12ZM71 14Q81 16 80 34 80 54 73 58 64 56 64 36 63 16 71 14ZM51 66Q59 68 58 77 57 86 51 86 44 84 44 76 45 67 51 66ZM60 92Q68 94 67 102 66 110 60 110 54 108 54 101 54 93 60 92Z',
      },
    ],
  },
  /** a stump: its rings lie closer on the side to the north */
  stump: {
    width: 170,
    height: 110,
    pieces: [
      {
        color: 'wood',
        d: 'M14 34H112L118 82Q128 92 140 96 112 100 96 94 64 108 34 94 18 100 0 98 14 88 16 78Z',
      },
      { color: 'sand', d: 'M12 34Q14 12 63 11T114 34Q112 56 63 57T12 34Z', lift: 2 },
      {
        color: 'wood',
        evenodd: true,
        d: 'M24 34Q28 17 68 17T108 34Q104 51 68 51T24 34ZM27 34Q30 48 68 48T105 34Q102 20 68 20T27 34ZM42 34Q46 23 74 23T103 34Q100 45 74 45T42 34ZM45 34Q48 42 74 42T100 34Q98 26 74 26T45 34ZM60 34Q64 29 80 29T98 34Q96 39 80 39T60 34Z',
        lift: 2,
      },
      { color: 'coral', d: `${arrow(122, 34, 30, 5)}${north(156, 26)}`, lift: 2 },
    ],
  },
  /** an old church: the tower to the west, the altar to the sunrise */
  church: {
    width: 170,
    height: 120,
    pieces: [
      { color: 'sun', d: disc(142, 74, 22) },
      { color: 'gloss', d: 'M20 40H50V116H20ZM48 72H112V116H48ZM110 80H128Q136 98 130 116H110Z' },
      {
        color: 'coral-text',
        d: 'M35 4 56 42H14ZM46 74 56 50H108L116 74ZM108 82 114 64Q130 66 134 82Z',
        lift: 2,
      },
      {
        color: 'deep',
        d: 'M31 54H39V68H31ZM60 86Q65 78 70 86V102H60ZM80 86Q85 78 90 86V102H80ZM28 96H42V116H28Z',
      },
      { color: 'palm', d: 'M2 114Q60 108 168 113L168 120H2Z', lift: 2 },
    ],
  },
  /** snow that stays on the shaded side of a tree */
  snowTree: {
    width: 170,
    height: 120,
    pieces: [
      { color: 'palm', d: 'M2 104Q60 96 168 103L168 119H2Z' },
      {
        color: 'wood',
        d: 'M40 2H78L82 84Q92 100 104 106 78 108 64 102 46 110 22 108 38 98 40 82Z',
      },
      {
        color: 'gloss',
        d: 'M78 42Q88 62 90 78 112 92 142 98 156 104 148 112 100 116 70 108 84 100 80 84Z',
        lift: 2,
      },
      { color: 'coral', d: `${arrow(108, 46, 34, 5)}${north(148, 38)}`, lift: 2 },
    ],
  },
  /** the compass laid along the edge of the map, all of it turned to the north */
  mapNorth: {
    width: 220,
    height: 160,
    pieces: [...MAP_SHEET, ...plate(33, 84, 0)],
  },
  /** the edge of the compass from where one stands to where one goes */
  mapBearing: {
    width: 220,
    height: 160,
    pieces: [
      ...MAP_SHEET,
      ...plate(118, 88, 52),
      { color: 'wine', d: `${disc(91, 144, 6)}M179 76 176 74 186 46 210 54 189 62Z`, lift: 2 },
    ],
  },
  /** the first aid box */
  firstAid: {
    width: 110,
    height: 96,
    pieces: [
      { color: 'wood', d: 'M40 18V6H70V18H63V12H47V18Z' },
      { color: 'gloss', d: 'M4 18 106 16 108 92 3 94Z' },
      { color: 'coral', d: 'M47 32H63V47H78V63H63V78H47V63H32V47H47Z', lift: 2 },
    ],
  },
} as const satisfies Record<string, MotifDrawing>;

export type MotifName = keyof typeof MOTIFS;
export const MOTIF_NAMES = Object.keys(MOTIFS) as MotifName[];

/** where a thing stands: the middle of its foot, and how wide it is there */
export interface Place {
  x: number;
  y: number;
  width: number;
  flip?: boolean;
}

/**
 * The same thing at many places, piece by piece: all the canvases of a row of tents are one sheet
 * of paper, so a camp of ten tents is as many papers as one tent.
 */
export function lay(name: MotifName, places: readonly Place[]): CutPiece[] {
  const { width, height, pieces }: MotifDrawing = MOTIFS[name];
  return pieces.map((piece) => ({
    ...piece,
    d: places
      .map((place) => {
        const scale = place.width / width;
        const left = place.x + (place.flip ? place.width / 2 : -place.width / 2);
        return movePath(piece.d, left, place.y - height * scale, scale, place.flip);
      })
      .join(''),
  }));
}
