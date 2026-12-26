import { describe, expect, it } from 'vitest';
import { routes } from './routes';
import type { GalleryData } from './schemas';
import { COVER_DRAWINGS, COVER_PAPERS, PER_SHELF, shelfLayout } from './shelf';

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
      room: {},
    });
  });

  it('knows the first free place of its last shelf, where the camera stands', () => {
    const three = SEVEN.slice(2, 5);
    // two on a shelf: the third stands alone; three fill one; of four the last place is free
    expect(shelfLayout(three).room).toEqual({
      2: { shelf: 2, place: 2 },
      4: { shelf: 1, place: 4 },
    });
    expect(shelfLayout(SEVEN).room).toEqual({
      2: { shelf: 4, place: 2 },
      3: { shelf: 3, place: 2 },
      4: { shelf: 2, place: 4 },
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

  it('a cover shows the first photo of its album', () => {
    const { albums } = shelfLayout(SEVEN);
    const withPhotos = albums.filter(({ album }) => album.fotky.length > 0);
    expect(withPhotos.map(({ album }) => album.id)).toEqual([
      'tabor-2099',
      'vikendovka-2099',
      'tabor-2097',
      'tabor-2095',
    ]);
    for (const { album, cover } of withPhotos) {
      expect(cover.kind, album.id).toBe('photo');
      // the album's own photo, not a copy of it: its id, alt and draft go with it
      if (cover.kind === 'photo') expect(cover.foto, album.id).toBe(album.fotky[0]);
    }
  });

  it('an album with only Rajče gets a drawing, the same one on every build', () => {
    /** the cover an album gets standing alone, so no neighbour has a say in it */
    const alone = (rok: number) =>
      shelfLayout([album('tabor', rok, { fotky: 0, externi: RAJCE })]).albums[0]!.cover;
    const covers = Object.fromEntries(
      shelfLayout(SEVEN).albums.map(({ album, cover }) => [album.id, cover]),
    );
    for (const rok of [2098, 2096, 2094]) {
      const cover = covers[`tabor-${rok}`]!;
      expect(cover.kind, `${rok}`).toBe('drawing');
      // its key alone picks it: among albums with photos it is the one it gets alone
      expect(cover, `${rok}`).toEqual(alone(rok));
    }
    // two builds, in whatever order the albums come, draw the same
    const drawn = (albums: typeof SEVEN) => shelfLayout(albums).albums.map(({ cover }) => cover);
    expect(drawn(SEVEN.toReversed())).toEqual(drawn(SEVEN));
    expect(drawn(SEVEN)).toEqual(drawn(SEVEN));
    // and the keys differ in it: each drawing is some album's
    expect(COVER_DRAWINGS).toEqual(['beach', 'tent', 'campfire']);
    const many = Array.from({ length: 12 }, (_, i) => alone(2070 + i));
    expect(new Set(many.map((c) => (c.kind === 'drawing' ? c.drawing : c.kind)))).toEqual(
      new Set(COVER_DRAWINGS),
    );
  });

  it('two neighbours on a shelf do not get the same drawing', () => {
    // nine years with only Rajče, side by side on every count of albums on a shelf
    const years = Array.from({ length: 9 }, (_, i) => 2080 + i);
    const drawingOf = (cover: ReturnType<typeof shelfLayout>['albums'][number]['cover']) =>
      cover.kind === 'drawing' ? cover.drawing : undefined;
    const alone = (rok: number) =>
      drawingOf(shelfLayout([album('tabor', rok, { fotky: 0, externi: RAJCE })]).albums[0]!.cover);
    const { albums } = shelfLayout(
      years.map((rok) => album('tabor', rok, { fotky: 0, externi: RAJCE })),
    );
    const drawings = albums.map(({ cover }) => drawingOf(cover));
    // their keys alone would put two alike side by side, so the rule has something to do here
    const wanted = albums.map(({ album }) => alone(album.rok));
    expect(wanted.some((d, i) => i > 0 && d === wanted[i - 1])).toBe(true);
    for (let i = 1; i < drawings.length; i++) {
      expect(drawings[i], `${albums[i]!.album.id}`).toBeDefined();
      expect(drawings[i], `${albums[i]!.album.id}`).not.toBe(drawings[i - 1]);
    }
    // an album whose neighbour did not take its drawing keeps its own
    expect(drawings[0]).toBe(wanted[0]);
  });
});
