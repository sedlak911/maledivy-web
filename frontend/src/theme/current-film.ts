/*
 * The film of the year's page, apart from current.ts on purpose: the landing page imports that
 * module for its hero prop, and a film exported from it would put the film's styles on the landing
 * page too. Swapped with the theme, as current.ts is (current.test.ts).
 */
export { default as Film } from './2027/Film.astro';
