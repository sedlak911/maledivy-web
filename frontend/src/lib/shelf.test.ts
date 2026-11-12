import { describe, expect, it } from 'vitest';
import { routes } from './routes';
import type { GalleryData } from './schemas';
import { COVER_PAPERS, PER_SHELF, shelfLayout } from './shelf';

const RAJCE = 'https://www.rajce.idnes.cz/ukazka';
const album = (
  typ: GalleryData['typ'],
  rok: number,
  { fotky = 1, externi }: { fotky?: number; externi?: string } = {},
): GalleryData & { id: string } => ({
  id: `${typ}-${rok}`,
  nazev: `Ukázka ${typ} ${rok}`,
  typ,
  rok,
  ...(externi ? { externi } : {}),
  fotky: Array.from({ length: fotky }, (_, i) => ({ soubor: `${i}.jpg`, alt: `Ukázka ${i}` })),
});

/** seven albums worth a shelf, in no order, and one with nothing at all */
const SEVEN = [
  album('tabor', 2095),
  album('vikendovka', 2098, { fotky: 0 }),
  album('tabor', 2099, { externi: RAJCE }),
  album('tabor', 2096, { fotky: 0, externi: RAJCE }),
  album('vikendovka', 2099),
  album('tabor', 2097, { fotky: 3, externi: RAJCE }),
  album('tabor', 2098, { fotky: 0, externi: RAJCE }),
  album('tabor', 2094, { fotky: 0, externi: RAJCE }),
];

describe('shelfLayout', () => {
  it('the newest album stands first, the camp before the weekend, an empty one not at all', () => {
    expect(shelfLayout(SEVEN).albums.map(({ album }) => album.id)).toEqual([
      'tabor-2099',
      'vikendovka-2099',
      'tabor-2098',
      'tabor-2097',
      'tabor-2096',
      'tabor-2095',
      'tabor-2094',
    ]);
    expect(shelfLayout([album('vikendovka', 2098, { fotky: 0 })])).toEqual({
      albums: [],
      boards: [],
    });
  });

  it('an album with photos leads to its own page, one with only Rajče straight there', () => {
    const links = Object.fromEntries(
      shelfLayout(SEVEN).albums.map(({ album, link }) => [album.id, link]),
    );
    expect(links['tabor-2099']).toEqual({ href: routes.album('tabor-2099'), outside: false });
    expect(links['tabor-2097']).toEqual({ href: routes.album('tabor-2097'), outside: false });
    expect(links['tabor-2098']).toEqual({ href: RAJCE, outside: true });
  });

  it('a shelf holds two albums on a phone and more as it grows, filled from the left', () => {
    const { albums, boards } = shelfLayout(SEVEN);
    expect(PER_SHELF).toEqual([2, 3, 4]);
    expect(boards.map((b) => b.row)).toEqual([1, 2, 3, 4]);
    for (const k of PER_SHELF) {
      const used = Math.ceil(albums.length / k);
      albums.forEach(({ at }, i) => {
        expect(at[k], `${k} on a shelf, album ${i}`).toEqual({
          shelf: Math.floor(i / k) + 1,
          place: (i % k) + 1,
        });
      });
      // a shelf nothing stands on is put away at that width
      for (const board of boards) {
        expect(board.spare.includes(k), `${k}: shelf ${board.row}`).toBe(board.row > used);
      }
    }
  });

  it('neighbours never share a cover or a lean', () => {
    const { albums } = shelfLayout(SEVEN);
    for (const { paper } of albums) expect(COVER_PAPERS).toContain(paper);
    for (let i = 1; i < albums.length; i++) {
      expect(albums[i]!.paper, `${i}`).not.toBe(albums[i - 1]!.paper);
      expect(albums[i]!.tiltSign, `${i}`).toBe(-albums[i - 1]!.tiltSign);
    }
  });

  it('an album keeps its cover when a newer one comes', () => {
    const before = shelfLayout([album('tabor', 2025), album('tabor', 2024), album('tabor', 2023)]);
    const after = shelfLayout([
      album('tabor', 2026),
      album('vikendovka', 2025),
      album('tabor', 2025),
      album('tabor', 2024),
      album('tabor', 2023),
    ]);
    const papers = (layout: typeof before) =>
      Object.fromEntries(layout.albums.map(({ album, paper }) => [album.id, paper]));
    expect(papers(after)).toMatchObject(papers(before));
  });
});
