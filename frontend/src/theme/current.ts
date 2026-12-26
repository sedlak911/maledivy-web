/*
 * Swapping a year's theme: point year.ts at the new folder and change the two lines below and the
 * one in current-film.ts to the same folder; current.test.ts holds them together. The theme font
 * comes from the folder's index.ts.
 *
 * Vite sends the styles of every piece named here to every page that imports this module, so only
 * the landing page does. A page that needs the theme's data takes them from year.ts.
 */
export { propShown, theme, themeShown } from './year';
export { default as HeroProp } from './2027/HeroProp.astro';
export { default as Teaser } from './2027/Teaser.astro';
