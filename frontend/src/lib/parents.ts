import { PARENT_STAGES, type LandingData, type ParentStage } from './schemas';
import type { MotifName } from './motifs';
import type { NoteTone } from './notes';

/**
 * How /pro-rodice/ is laid out (spec 2026-12-21): its blocks along a path, in the order a parent
 * needs them, from the application to the way home. Each part has its picture and its paper; each
 * block a small picture by its name, or none.
 */
export const STAGE_LOOK: Record<ParentStage, { motif: MotifName; tone: NoteTone }> = {
  prihlaseni: { motif: 'form', tone: 'yellow' },
  priprava: { motif: 'suitcase', tone: 'sky' },
  odjezd: { motif: 'train', tone: 'white' },
  tabor: { motif: 'tent', tone: 'yellow' },
  navrat: { motif: 'heart', tone: 'sky' },
};

export const BLOCK_MOTIFS: Record<string, MotifName> = {
  'prvni-tabor': 'teddy',
  platba: 'coin',
  storno: 'calendar',
  pojisteni: 'umbrella',
  'co-sbalit': 'suitcase',
  doklady: 'form',
  leky: 'firstAid',
  kapesne: 'coin',
  doprava: 'train',
  'do-ruky': 'papers',
  louceni: 'heart',
  ubytovani: 'tent',
  strava: 'bowl',
  zdravotnik: 'firstAid',
  stesk: 'teddy',
  telefony: 'phone',
  posta: 'postbox',
  navstevy: 'sign',
  nemoc: 'thermometer',
  vyzvednuti: 'train',
  kliste: 'tick',
  fotky: 'camera',
  ztraty: 'tshirt',
  potvrzeni: 'form',
};

type Block = LandingData['proRodice'][number];

/** the parts that have something to say, each with its blocks: an empty part is not on the page */
export function parentStages(blocks: readonly Block[]): { stage: ParentStage; blocks: Block[] }[] {
  return PARENT_STAGES.map((stage) => ({
    stage,
    blocks: blocks.filter((block) => block.kdy === stage),
  })).filter((part) => part.blocks.length > 0);
}
