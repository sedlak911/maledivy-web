/**
 * What each page lays on its table (ADR 0012, DESIGN.md § Stůl a předměty). The sets follow the
 * table "stránka → předměty" in research/predmety-na-stole.md, narrowed to the kinds drawn so far
 * (components/desk/items.ts); a page left with one kind gets a second from the list of things that
 * belong everywhere. The things take turns left and right down the table, the first at 8 % of its
 * height and each next 22 % lower, each turned by up to 25° from a seed of the page: the same page
 * lies the same way every build. The side of the first thing comes from the seed too, unless the
 * page already has a piece of its own in that margin (FIRST_SIDE).
 */
import { hash32 } from '../components/materials/types';
import type { DeskKind } from '../components/desk/items';

export type DeskPage =
  | 'home'
  | 'year'
  | 'news'
  | 'gallery'
  | 'about'
  | 'contacts'
  | 'downloads'
  | 'parents'
  | 'registration'
  | 'notFound';

export interface DeskPlacement {
  kind: DeskKind;
  side: 'start' | 'end';
  /** 0–1 of the table's height */
  at: number;
  /** degrees, clockwise */
  rotate: number;
}

const SETS: Record<DeskPage, DeskKind[]> = {
  home: ['crayons', 'stamp', 'stamp-print', 'scissors'],
  // research: crayons, paints, pebbles, a cone; the print comes from the things for everywhere
  year: ['crayons', 'stamp-print'],
  news: ['glue', 'stamp-print'],
  gallery: ['stamp', 'stamp-print'],
  about: ['glue', 'scissors'],
  // research: a pen, a cup telephone, an envelope, a sharpener; the eraser goes with the pen
  contacts: ['pen', 'eraser'],
  // research: scissors, clips, pegs, a medal; documents are cut and stuck together
  downloads: ['scissors', 'glue'],
  parents: ['mess-tin', 'pen'],
  registration: ['pen', 'eraser'],
  notFound: ['stamp', 'stamp-print'],
};

export const DESK_PAGES = Object.keys(SETS) as DeskPage[];

/** pages whose own pieces take a margin near the top, so the first thing lies on the other side */
const FIRST_SIDE: Partial<Record<DeskPage, DeskPlacement['side']>> = {
  // AboutCamp's palm frond reaches over the sheet's end edge (DESIGN.md § Layout)
  about: 'start',
};

const FIRST_AT = 0.08;
const STEP_AT = 0.22;
const MAX_TURN = 25;

export function deskFor(page: DeskPage): DeskPlacement[] {
  const first = FIRST_SIDE[page] ?? (hash32(page) % 2 ? 'start' : 'end');
  return SETS[page].map((kind, k) => {
    const turn = (hash32(`${page}:${k}`) % 5001) / 100 - MAX_TURN;
    return {
      kind,
      side: (k % 2 === 0) === (first === 'start') ? 'start' : 'end',
      at: FIRST_AT + k * STEP_AT,
      rotate: Math.round(turn * 10) / 10,
    };
  });
}
