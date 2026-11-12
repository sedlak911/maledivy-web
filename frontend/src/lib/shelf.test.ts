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
    // seven albums, newest first: [shelf, place] at two on a shelf, and at four on a desktop
    expect(albums.map(({ at }) => [at[2].shelf, at[2].place])).toEqual([
      [1, 1],
      [1, 2],
      [2, 1],
      [2, 2],
      [3, 1],
      [3, 2],
      [4, 1],
    ]);
    expect(albums.map(({ at }) => [at[4].shelf, at[4].place])).toEqual([
      [1, 1],
      [1, 2],
      [1, 3],
      [1, 4],
      [2, 1],
      [2, 2],
      [2, 3],
    ]);
    // four boards, as a phone needs; a shelf nothing stands on is put away at that count: the
    // fourth at three on a shelf (3 + 3 + 1), the third and the fourth at four (4 + 3)
    expect(boards).toEqual([
      { row: 1, spare: [] },
      { row: 2, spare: [] },
      { row: 3, spare: [4] },
      { row: 4, spare: [3, 4] },
    ]);
  });

  it('neighbours on a shelf never share a cover or a lean', () => {
    const { albums } = shelfLayout(SEVEN);
    // the papers that may carry words (DESIGN.md § Colors): cream ink on deep and wine
    expect(COVER_PAPERS).toEqual(['deep', 'wine']);
    for (let i = 1; i < albums.length; i++) {
      expect(albums[i]!.paper, `${i}`).not.toBe(albums[i - 1]!.paper);
      expect(albums[i]!.tiltSign, `${i}`).toBe(-albums[i - 1]!.tiltSign);
    }
  });

  it('a newer album may turn the covers of the older ones, never two alike side by side', () => {
    // with two papers, neighbours differing matters more than an album keeping its colour
    const older = [album('tabor', 2025), album('tabor', 2024), album('tabor', 2023)];
    const before = shelfLayout(older).albums.map(({ paper }) => paper);
    const after = shelfLayout([album('tabor', 2026), ...older]).albums.map(({ paper }) => paper);
    expect(before).toEqual(['deep', 'wine', 'deep']);
    expect(after).toEqual(['deep', 'wine', 'deep', 'wine']);
  });
});
