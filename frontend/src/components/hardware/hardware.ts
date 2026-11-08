/**
 * Seeded placement and colour of the hardware (DESIGN.md § Hardware): everything a fastener varies
 * is derived at build time from the piece's seed and the page it lies on, never from build order.
 */
import { mulberry32 } from '../../../tools/lib/noise';
import { hash32, tapeStyle } from '../materials/types';

export type WashiTone = 'sea' | 'coral' | 'palm' | 'sand';
export type WashiPrint = 'dots' | 'stripes' | 'waves';
export type HardwareColor = 'coral' | 'sea' | 'palm' | 'deep' | 'wine';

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

const HARDWARE_COLORS: HardwareColor[] = ['coral', 'sea', 'palm', 'deep', 'wine'];
/** deep vanishes on dark paper, so it only ever comes on request */
const SEEDED_COLORS: HardwareColor[] = ['coral', 'sea', 'palm', 'wine'];

export function seededHardwareColor(seed: number): HardwareColor {
  return SEEDED_COLORS[Math.floor(mulberry32(seed * 67 + 19)() * SEEDED_COLORS.length)];
}

/** the custom property of a hardware colour; sun is the CTA's alone and never allowed */
export function hardwareColorVar(color: string, component: string): string {
  if (!HARDWARE_COLORS.includes(color as HardwareColor)) {
    throw new Error(`${component}: colour "${color}" is not hardware (DESIGN.md § Hardware)`);
  }
  return `--hw-color: var(--paper-${color})`;
}

export function pinStyle(seed: number): string {
  const left = 40 + mulberry32(seed * 59 + 11)() * 20;
  return `--hw-left: ${left.toFixed(1)}%`;
}

export function clipStyle(seed: number): string {
  const rand = mulberry32(seed * 61 + 13);
  const left = rand() < 0.5 ? 20 + rand() * 15 : 65 + rand() * 15;
  const rotate = -6 + rand() * 12;
  return `--hw-left: ${left.toFixed(1)}%; --hw-rotate: ${rotate.toFixed(1)}deg`;
}
