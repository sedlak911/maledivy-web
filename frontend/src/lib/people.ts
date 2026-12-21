import type { PaperColor } from '../components/materials/types';
import { disc } from './cut-path';
import type { CutPiece } from './motifs';
import type { TeamData } from './schemas';

/**
 * The people of the team cut from paper, for a frame that has no photo yet (spec 2026-12-21): the
 * same friendly head and shoulders for everyone, told apart by a hat, a scarf and what the role
 * carries. They stand for a role, not for how anybody looks; a photo in team.json replaces them.
 */
export const PORTRAIT = { x: 0, y: 0, width: 120, height: 130 } as const;

const HATS: readonly ((color: PaperColor) => CutPiece[])[] = [
  // a cap with its peak
  (color) => [
    { color, d: 'M32 45Q32 19 60 19T88 45Z', lift: 2 },
    { color, d: 'M82 37 112 42 108 49 80 46Z', lift: 2 },
  ],
  // a scarf tied over the head
  (color) => [
    { color, d: 'M31 45Q34 20 60 20T89 45Q60 36 31 45ZM32 40 14 34 20 46 12 54 32 48Z', lift: 2 },
  ],
  // a hat with a brim
  (color) => [
    { color, d: 'M38 38Q40 12 60 15T82 38Z', lift: 2 },
    { color, d: 'M14 42Q60 28 106 42 98 50 60 45 22 50 14 42Z', lift: 2 },
  ],
  // a knitted one with a bobble
  (color) => [
    { color: 'gloss', d: disc(60, 15, 8), lift: 2 },
    { color, d: 'M32 46Q32 19 60 19T88 46Z', lift: 2 },
    { color: 'gloss', d: 'M30 40H90V49H30Z', lift: 2 },
  ],
];
const HAIR: readonly PaperColor[] = ['wood', 'kraft', 'deep', 'coral-text'];
const SHIRTS: readonly PaperColor[] = ['lagoon', 'palm', 'coral', 'sun', 'wine', 'palm-dark'];
const HAT_TONES: readonly PaperColor[] = ['coral', 'sun', 'lagoon', 'palm'];

/** what the role carries, on the chest */
const BADGES: Partial<Record<TeamData['funkce'], CutPiece[]>> = {
  'hlavni-vedouci': [
    { color: 'kraft', d: disc(84, 112, 13), lift: 2 },
    { color: 'gloss', d: disc(84, 112, 9), lift: 2 },
    { color: 'coral', d: 'M90 104 86 114 82 110Z', lift: 2 },
  ],
  zdravotnice: [
    { color: 'gloss', d: 'M72 100H98V125H72Z', lift: 2 },
    { color: 'coral', d: 'M82 103H88V110H95V116H88V122H82V116H75V110H82Z', lift: 2 },
  ],
  hospodar: [
    { color: 'sun', d: disc(84, 112, 12), lift: 2 },
    { color: 'kraft', d: `${disc(84, 112, 8)}${disc(84, 112, 5)}`, evenodd: true, lift: 2 },
  ],
  zastupce: [
    { color: 'moon', d: 'M74 102 98 100 100 122 76 124Z', lift: 2 },
    { color: 'lagoon', d: 'M79 107 94 106V109L79 110ZM79 114 92 113V116L79 117Z', lift: 2 },
  ],
};

export function portrait(funkce: TeamData['funkce'], order: number): CutPiece[] {
  const pick = <T>(list: readonly T[], step: number) => list[(order * step + 1) % list.length]!;
  const shirt = funkce === 'zdravotnice' ? 'gloss' : pick(SHIRTS, 1);
  const hat = funkce === 'hlavni-vedouci' ? HATS[2]! : pick(HATS, 1);
  const hatTone = HAT_TONES.filter((tone) => tone !== shirt)[(order * 3) % 3]!;
  const long = order % 3 === 1;
  return [
    {
      color: pick(HAIR, 3),
      d: long
        ? 'M29 50Q27 22 60 22T91 50V88Q84 94 78 88V50H42V88Q36 94 29 88Z'
        : 'M31 56Q26 22 60 22T89 56Q88 64 84 66H36Q32 64 31 56Z',
    },
    { color: shirt, d: 'M10 130Q12 96 42 90H78Q108 96 110 130Z' },
    { color: 'dawn', d: `M50 72V92Q60 100 70 92V72Z${disc(60, 55, 25)}` },
    { color: hatTone, d: 'M40 86Q60 100 80 86L85 95 66 104 71 124 60 122 57 104 35 95Z', lift: 2 },
    ...(BADGES[funkce] ?? []),
    ...hat(hatTone),
    {
      color: 'deep',
      d: `${disc(51, 56, 2.6)}${disc(69, 56, 2.6)}M49 65Q60 76 71 65 60 70 49 65Z`,
    },
  ];
}
