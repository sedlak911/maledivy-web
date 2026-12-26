import type { CoverDrawing } from '../../lib/shelf';
import Beach from './Beach.astro';
import Campfire from './Campfire.astro';
import Tent from './Tent.astro';

/** the drawings a print shows where its album has no photo of its own (lib/shelf.ts names them) */
export const PRINT_DRAWINGS: Record<CoverDrawing, typeof Beach> = {
  beach: Beach,
  tent: Tent,
  campfire: Campfire,
};
