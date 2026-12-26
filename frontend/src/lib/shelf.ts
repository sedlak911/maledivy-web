/**
 * The shelf of albums on /galerie/ (plan 5A, Task 6): which albums stand there and in what order,
 * which shelf each one stands on and where, the paper of its cover and its lean, the print glued on
 * it (plan 5B, Task 1) and where its title leads. Pure, so it can be tested;
 * components/album/Shelf.astro only draws it.
 *
 * A shelf holds two albums on a phone and more as it grows (PER_SHELF). How many fit is the width's
 * to say, which the build does not know, so every album carries its place for each count and the
 * shelf picks one by a container query: the page stays without a script (ADR 0009). There are as
 * many boards as a phone needs; a wider shelf puts away the ones nothing stands on.
 */
import { hash32 } from '../components/materials/types';
import { albumHasPage, albumOrder, albumsWithContent } from './content';
import { routes } from './routes';
import type { GalleryData } from './schemas';

/** albums on one shelf: on a phone, from 36 rem of shelf, from 56 rem (shelf.css) */
export const PER_SHELF = [2, 3, 4] as const;
export type PerShelf = (typeof PER_SHELF)[number];

/**
 * The papers an album's cover is made of, dark as a real album's linen, the title written on them
 * in light ink (shelf.css): the two DESIGN.md § Colors lets carry cream words, each with its night
 * value.
 */
export const COVER_PAPERS = ['deep', 'wine'] as const;
export type CoverPaper = (typeof COVER_PAPERS)[number];

/**
 * What an album without photos of its own shows on its cover instead (components/drawings/): a
 * drawing in the print's window, as on the camp board, never a photo of somebody else's event.
 */
export const COVER_DRAWINGS = ['beach', 'tent', 'campfire'] as const;
export type CoverDrawing = (typeof COVER_DRAWINGS)[number];

/** the print on a cover: the album's first photo, or a drawing where it has none */
export type ShelfCover<T extends Pick<GalleryData, 'fotky'>> =
  { kind: 'photo'; foto: T['fotky'][number] } | { kind: 'drawing'; drawing: CoverDrawing };

export interface ShelfAlbum<T extends Pick<GalleryData, 'fotky'>> {
  album: T;
  /** for each count of albums on a shelf: the shelf it stands on and its place there, both from 1 */
  at: Record<PerShelf, { shelf: number; place: number }>;
  paper: CoverPaper;
  tiltSign: 1 | -1;
  /** the print glued on the cover (plan 5B, decision 1) */
  cover: ShelfCover<T>;
  /** to its own page, or out to Rajče when it has no photos of its own */
  link: { href: string; outside: boolean };
}

export interface ShelfBoard {
  /** from 1, top down */
  row: number;
  /** the counts of albums on a shelf at which nothing stands on this one, so it is put away */
  spare: PerShelf[];
}

type Shelvable = Pick<GalleryData, 'rok' | 'typ' | 'externi' | 'fotky'> & { id: string };

/** for each count of albums on a shelf: the first free place of the last shelf, if it has one */
export type ShelfRoom = Partial<Record<PerShelf, { shelf: number; place: number }>>;

export function shelfLayout<T extends Shelvable>(
  albums: T[],
): { albums: ShelfAlbum<T>[]; boards: ShelfBoard[]; room: ShelfRoom } {
  const standing = albumOrder(albumsWithContent(albums));
  let before: ShelfCover<T> | undefined;
  const placed = standing.map((album, i): ShelfAlbum<T> => {
    const cover = coverOf(album, before);
    before = cover;
    // the two papers take turns along the shelf, so two of one colour never stand side by side.
    // That matters more than an album keeping its colour: a newer album shifts the turns, and an
    // older one may change its cover when it comes
    const paper = COVER_PAPERS[i % COVER_PAPERS.length]!;
    const own = albumHasPage(album);
    return {
      album,
      at: Object.fromEntries(
        PER_SHELF.map((k) => [k, { shelf: Math.floor(i / k) + 1, place: (i % k) + 1 }]),
      ) as ShelfAlbum<T>['at'],
      paper,
      tiltSign: i % 2 === 0 ? 1 : -1,
      cover,
      link: own
        ? { href: routes.album(album.id), outside: false }
        : { href: album.externi!, outside: true },
    };
  });
  const boards = Array.from({ length: Math.ceil(placed.length / PER_SHELF[0]) }, (_, i) => ({
    row: i + 1,
    spare: PER_SHELF.filter((k) => i + 1 > Math.ceil(placed.length / k)),
  }));
  const room = Object.fromEntries(
    PER_SHELF.filter((k) => placed.length % k).map((k) => [
      k,
      { shelf: Math.ceil(placed.length / k), place: (placed.length % k) + 1 },
    ]),
  ) as ShelfRoom;
  return { albums: placed, boards, room };
}

/**
 * The print on an album's cover. With photos, the first: as published, so a production build,
 * which has left the drafts out (loadGallery), never shows one; the lab shows it and says so. Without
 * photos, a drawing its key picks, the same on every build, unless the album standing before it
 * has that one already: then the next one. Two drawings alike side by side would read as one picture
 * printed twice, so that matters more than an album keeping its drawing when a neighbour comes.
 * Neighbours in this order are neighbours on a shelf of any width.
 */
function coverOf<T extends Shelvable>(album: T, before: ShelfCover<T> | undefined): ShelfCover<T> {
  const first = album.fotky[0];
  if (first) return { kind: 'photo', foto: first };
  const own = hash32(album.id) % COVER_DRAWINGS.length;
  const taken = before?.kind === 'drawing' ? COVER_DRAWINGS.indexOf(before.drawing) : -1;
  const pick = own === taken ? (own + 1) % COVER_DRAWINGS.length : own;
  return { kind: 'drawing', drawing: COVER_DRAWINGS[pick]! };
}
