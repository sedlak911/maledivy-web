/**
 * The notes on the big sheet (ADR 0016, 0017, DESIGN.md § Components → Lístečky): four tones of
 * paper of their own, and the paper tape that holds them, its tone picked from the note's seed.
 */
import { mulberry32 } from '../../tools/lib/noise';
import type { PaperColor } from '../components/materials/types';

export type NoteTone = 'yellow' | 'sky' | 'white' | 'brown';

/** each tone's paper: the only place to change if the owner wants other tones (ADR 0017) */
export const NOTE_PAPER: Record<NoteTone, PaperColor> = {
  yellow: 'note-yellow',
  sky: 'note-sky',
  white: 'note-white',
  brown: 'note-brown',
};

/** the four points of the landing page take the tones in the order the owner named them (P35) */
export const POINT_TONES: readonly NoteTone[] = ['yellow', 'sky', 'white', 'brown'];

/** paper tape is hardware: never sun, which is the button's (DESIGN.md § Hardware); wine is the camp's own (ADR 0041) */
export type TapeTone = 'wine' | 'palm' | 'sea';

const TAPE_TONES: readonly TapeTone[] = ['wine', 'palm', 'sea'];
/** sea on a blue note would read as a stain of the same paper */
const ON_SKY: readonly TapeTone[] = ['wine', 'palm'];

/** the tone of a note's tape, the same for the same seed on every build */
export function noteTape(tone: NoteTone, seed: number): TapeTone {
  const tones = tone === 'sky' ? ON_SKY : TAPE_TONES;
  return tones[Math.floor(mulberry32(seed * 71 + 29)() * tones.length)]!;
}
