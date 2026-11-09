import { isLabEnabled } from '../lib/lab-flag';
import { theme as current } from './2027/index';
import type { YearTheme } from './types';

/* swapping a year's theme changes these lines and the folder they point to, nothing else */
export { theme } from './2027/index';
export { default as HeroProp } from './2027/HeroProp.astro';
export { default as Pribeh } from './2027/Pribeh.astro';

export function themeShown(
  t: YearTheme = current,
  showDrafts: boolean = isLabEnabled(import.meta.env.LAB_ENABLED),
): boolean {
  return !t.draft || showDrafts;
}
