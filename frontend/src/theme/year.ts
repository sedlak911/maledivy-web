import { isLabEnabled } from '../lib/lab-flag';
import { theme as current } from './2027/index';
import type { YearTheme } from './types';

/**
 * The year's theme as data, for astro.config.ts and the build check, which cannot load its .astro
 * pieces. current.ts names the same folder (current.test.ts holds them to it).
 */
export { theme } from './2027/index';

export function themeShown(
  t: YearTheme = current,
  showDrafts: boolean = isLabEnabled(import.meta.env.LAB_ENABLED),
): boolean {
  return !t.draft || showDrafts;
}

/** the hero prop: shown with the theme, or before it as a teaser (review P14) */
export function propShown(
  t: YearTheme = current,
  showDrafts: boolean = isLabEnabled(import.meta.env.LAB_ENABLED),
): boolean {
  return t.teaser === true || themeShown(t, showDrafts);
}
