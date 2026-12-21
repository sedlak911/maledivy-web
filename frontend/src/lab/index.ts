import { isLabEnabled } from '../lib/lab-flag';

/**
 * Laboratory registry. Each entry is a prototype page rendered at /lab/<key> by
 * src/pages/lab/[page].astro — only when LAB_ENABLED is set, so production builds carry none.
 * Playwright (tests/shots) iterates over the same keys.
 */
export const labPages = {
  paper: () => import('./paper.astro'),
  brand: () => import('./brand.astro'),
  hardware: () => import('./hardware.astro'),
  motion: () => import('./motion.astro'),
  sections: () => import('./sections.astro'),
  hero: () => import('./hero.astro'),
  pribeh: () => import('./pribeh.astro'),
  dilna: () => import('./dilna.astro'),
  rekvizity: () => import('./rekvizity.astro'),
  motivy: () => import('./motivy.astro'),
  'behem-tabora': () => import('./behem-tabora.astro'),
  nastenka: () => import('./nastenka.astro'),
  album: () => import('./album.astro'),
  fotka: () => import('./fotka.astro'),
  police: () => import('./police.astro'),
  kino: () => import('./kino.astro'),
  'o-nas': () => import('./o-nas.astro'),
} as const;

export type LabPage = keyof typeof labPages;

/**
 * lab pages that bring their own Layout (a hero is a slot of it, or the bar and footer of the real
 * page are part of what is judged), so the router adds none
 */
export const ownLayout: readonly LabPage[] = [
  'behem-tabora',
  'album',
  'fotka',
  'police',
  'kino',
  'o-nas',
  'rekvizity',
  'motivy',
];

export { isLabEnabled };

export function labStaticPaths(flag: string | undefined): Array<{ params: { page: LabPage } }> {
  if (!isLabEnabled(flag)) return [];
  return (Object.keys(labPages) as LabPage[]).map((page) => ({ params: { page } }));
}
