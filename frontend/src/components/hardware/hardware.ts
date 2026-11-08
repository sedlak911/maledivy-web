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

function shuffled<T>(items: T[], rand: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * The 2–3 rolls one page uses: a real desk has a couple of rolls, not the whole shop. A roll is one
 * tone with one print, so a page never shows the same colour in two patterns.
 */
function washiRolls(pathname: string): { tone: WashiTone; print: WashiPrint }[] {
  const page = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname;
  const rand = mulberry32(hash32(page));
  const tones = shuffled(WASHI_TONES, rand).slice(0, rand() < 0.5 ? 2 : 3);
  const prints = shuffled(WASHI_PRINTS, rand);
  return tones.map((tone, i) => ({ tone, print: prints[i] }));
}

const washiRoll = (seed: number, pathname: string) => {
  const rolls = washiRolls(pathname);
  return rolls[Math.floor(mulberry32(seed * 53 + 7)() * rolls.length)];
};

export const washiPalette = (pathname: string): WashiTone[] =>
  washiRolls(pathname).map((roll) => roll.tone);

export const washiPrint = (seed: number, pathname: string): WashiPrint =>
  washiRoll(seed, pathname).print;

/** plain tape's hand placement at washi's width, plus the tone of the piece's roll */
export function washiStyle(seed: number, pathname: string, tiltDeg = 0): string {
  const { tone } = washiRoll(seed, pathname);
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
