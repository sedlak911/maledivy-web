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
} as const;

export type LabPage = keyof typeof labPages;

export function isLabEnabled(flag: string | undefined): boolean {
  return flag !== undefined && flag !== '' && flag !== '0' && flag.toLowerCase() !== 'false';
}

export function labStaticPaths(flag: string | undefined): Array<{ params: { page: LabPage } }> {
  if (!isLabEnabled(flag)) return [];
  return (Object.keys(labPages) as LabPage[]).map((page) => ({ params: { page } }));
}
