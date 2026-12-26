import cs from '../i18n/cs.json';
import type { MotifName } from './motifs';
import { routes } from './routes';

/** where a page can send a parent next: a picture, two words, a sentence (NextSteps.astro) */
const STEPS = {
  prihlaska: { href: routes.registration, motif: 'form' },
  coSbalit: { href: routes.packing, motif: 'suitcase' },
  proRodice: { href: routes.parents, motif: 'backpack' },
  kontakty: { href: routes.contacts, motif: 'postbox' },
  oNas: { href: routes.about, motif: 'tent' },
  galerie: { href: routes.gallery, motif: 'camera' },
  nastenka: { href: routes.news, motif: 'sign' },
  keStazeni: { href: routes.downloads, motif: 'folder' },
  kokosy: { href: routes.coconuts, motif: 'coconutHalf' },
} as const satisfies Record<string, { href: string; motif: MotifName }>;

export type NextStep = keyof typeof STEPS;

export const nextStep = (key: NextStep) => ({ ...STEPS[key], ...cs.dal.kam[key] });
