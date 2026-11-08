/**
 * Seeded placement and colour of the hardware (DESIGN.md § Hardware): everything a fastener varies
 * is derived at build time from the piece's seed and the page it lies on, never from build order.
 */
import { mulberry32 } from '../../../tools/lib/noise';
import { hash32, tapeStyle } from '../materials/types';

export type WashiTone = 'sea' | 'coral' | 'palm' | 'sand';
export type WashiPrint = 'dots' | 'stripes' | 'waves';

const WASHI_TONES: WashiTone[] = ['sea', 'coral', 'palm', 'sand'];
const WASHI_PRINTS: WashiPrint[] = ['dots', 'stripes', 'waves'];
const WASHI_WIDTH: [number, number] = [40, 50];

/** the 2–3 tones one page uses: a real desk has a couple of rolls, not the whole shop */
export function washiPalette(pathname: string): WashiTone[] {
  const page = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname;
  const rand = mulberry32(hash32(page));
  const tones = [...WASHI_TONES];
  for (let i = tones.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [tones[i], tones[j]] = [tones[j], tones[i]];
  }
  return tones.slice(0, rand() < 0.5 ? 2 : 3);
}

export function washiPrint(seed: number): WashiPrint {
  return WASHI_PRINTS[Math.abs(seed) % WASHI_PRINTS.length];
}

/** plain tape's hand placement at washi's width, plus one tone of the page's palette */
export function washiStyle(seed: number, pathname: string, tiltDeg = 0): string {
  const palette = washiPalette(pathname);
  const tone = palette[Math.floor(mulberry32(seed * 53 + 7)() * palette.length)];
  return `${tapeStyle(seed, tiltDeg, WASHI_WIDTH)}; --washi: var(--paper-${tone})`;
}
