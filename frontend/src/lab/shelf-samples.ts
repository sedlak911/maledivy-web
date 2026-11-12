/**
 * The lab's shelf (plan 5A, Task 6): albums under keys no real one has, in no order, each kind the
 * shelf knows: with photos and Rajče, with photos only, with only Rajče, and one with nothing at all,
 * which the shelf leaves out. Never content. Plain data, so the Playwright tests read the same list
 * lab/police draws.
 */
import type { GalleryData } from '../lib/schemas';

export const LAB_RAJCE = 'https://www.rajce.idnes.cz/ukazka';

/** n photos of one sample picture, each under an id of its own (lib/photo-id.ts) */
const photos = (n: number): GalleryData['fotky'] =>
  Array.from({ length: n }, (_, i) => ({
    soubor: 'sample-instax.jpg',
    id: `ukazka-${i + 1}`,
    alt: `Ukázka číslo ${i + 1}`,
  }));

/** the album with nothing at all: no photos, no Rajče */
export const LAB_EMPTY = 'vikendovka-2098';

export const labShelf: (GalleryData & { id: string })[] = [
  {
    id: 'vikendovka-2095',
    // the longest word a real title has, which must fit a phone's cover on one line
    nazev: 'Ukázka: Víkendovka 2095',
    typ: 'vikendovka',
    rok: 2095,
    fotky: photos(12),
  },
  {
    id: LAB_EMPTY,
    nazev: 'Ukázka: víkendovka bez fotek',
    typ: 'vikendovka',
    rok: 2098,
    fotky: [],
  },
  {
    id: 'tabor-2099',
    nazev: 'Ukázka: tábor 2099',
    typ: 'tabor',
    rok: 2099,
    externi: LAB_RAJCE,
    fotky: photos(48),
  },
  {
    id: 'tabor-2096',
    nazev: 'Ukázka: tábor 2096',
    typ: 'tabor',
    rok: 2096,
    externi: LAB_RAJCE,
    fotky: [],
  },
  {
    id: 'vikendovka-2099',
    nazev: 'Ukázka: podzimní víkendovka s dlouhým názvem',
    typ: 'vikendovka',
    rok: 2099,
    fotky: photos(1),
  },
  {
    id: 'tabor-2097',
    nazev: 'Ukázka: tábor 2097',
    typ: 'tabor',
    rok: 2097,
    externi: LAB_RAJCE,
    fotky: photos(3),
  },
  {
    id: 'tabor-2098',
    nazev: 'Ukázka: tábor 2098',
    typ: 'tabor',
    rok: 2098,
    externi: LAB_RAJCE,
    fotky: [],
  },
  {
    id: 'tabor-2094',
    nazev: 'Ukázka: tábor 2094',
    typ: 'tabor',
    rok: 2094,
    externi: LAB_RAJCE,
    fotky: [],
  },
];
