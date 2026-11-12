/**
 * The shelf of albums on /galerie/ (plan 5A, Task 6): which albums stand there and in what order,
 * which shelf each one stands on and where, the paper of its cover and its lean, and where its
 * title leads. Pure, so it can be tested; components/album/Shelf.astro only draws it.
 *
 * A shelf holds two albums on a phone and more as it grows (PER_SHELF). How many fit is the width's
 * to say, which the build does not know, so every album carries its place for each count and the
 * shelf picks one by a container query: the page stays without a script (ADR 0009). There are as
 * many boards as a phone needs; a wider shelf puts away the ones nothing stands on.
 */
import { albumHasPage, albumOrder, albumsWithContent, EVENT_ORDER } from './content';
import { routes } from './routes';
import type { GalleryData } from './schemas';

/** albums on one shelf: on a phone, from 36 rem of shelf, from 56 rem (shelf.css) */
export const PER_SHELF = [2, 3, 4] as const;
export type PerShelf = (typeof PER_SHELF)[number];

/**
 * The papers an album's cover is made of, dark as a real album's linen, the title written on them
 * in light ink (shelf.css). Each has its night value (DESIGN.md § Colors).
 */
export const COVER_PAPERS = ['wine', 'deep', 'palm-dark'] as const;
export type CoverPaper = (typeof COVER_PAPERS)[number];

export interface ShelfAlbum<T> {
  album: T;
  /** for each count of albums on a shelf: the shelf it stands on and its place there, both from 1 */
  at: Record<PerShelf, { shelf: number; place: number }>;
  paper: CoverPaper;
  tiltSign: 1 | -1;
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

export function shelfLayout<T extends Shelvable>(
  albums: T[],
): { albums: ShelfAlbum<T>[]; boards: ShelfBoard[] } {
  const standing = albumOrder(albumsWithContent(albums));
  let previous: CoverPaper | undefined;
  const placed = standing.map((album, i): ShelfAlbum<T> => {
    // by its year and kind, so an album keeps its cover when a newer one comes; never its
    // neighbour's, so two of one colour never stand side by side
    let paper = COVER_PAPERS[(album.rok + EVENT_ORDER[album.typ]) % COVER_PAPERS.length]!;
    if (paper === previous) {
      paper = COVER_PAPERS[(COVER_PAPERS.indexOf(paper) + 1) % COVER_PAPERS.length]!;
    }
    previous = paper;
    const own = albumHasPage(album);
    return {
      album,
      at: Object.fromEntries(
        PER_SHELF.map((k) => [k, { shelf: Math.floor(i / k) + 1, place: (i % k) + 1 }]),
      ) as ShelfAlbum<T>['at'],
      paper,
      tiltSign: i % 2 === 0 ? 1 : -1,
      link: own
        ? { href: routes.album(album.id), outside: false }
        : { href: album.externi!, outside: true },
    };
  });
  const boards = Array.from({ length: Math.ceil(placed.length / PER_SHELF[0]) }, (_, i) => ({
    row: i + 1,
    spare: PER_SHELF.filter((k) => i + 1 > Math.ceil(placed.length / k)),
  }));
  return { albums: placed, boards };
}
