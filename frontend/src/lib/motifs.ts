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
