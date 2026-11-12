/**
 * The lab's albums (plan 5A, Task 5): the sample pictures of tools/generate-lab-samples.ts, each
 * shown many times under an id written by hand, so an album is as long as a real one. Never
 * content. Plain data, so the Playwright tests read the same lists the lab page draws; the
 * orientation comes from the picture itself, in the page.
 */

/** what each sample picture shows, and its shape */
const SAMPLES = {
  // 1 : 1
  zapad: { soubor: 'sample-instax.jpg', alt: 'Ukázka: západ slunce nad mořem' },
  // 16 : 9, from the air
  taboriste: { soubor: 'sample-drone.jpg', alt: 'Ukázka: tábořiště z výšky' },
  // 4 : 3
  voda: { soubor: 'sample-gopro.jpg', alt: 'Ukázka: akce ve vodě' },
  // 3 : 2
  molo: { soubor: 'sample-classic.jpg', alt: 'Ukázka: molo a kánoe na jezeře' },
  // 2 : 3
  stan: { soubor: 'sample-portrait.jpg', alt: 'Ukázka: stan mezi smrky večer' },
  // 3 : 4, a phone's picture stored on its side and turned by its tag
  telefon: { soubor: 'sample-phone.JPG', alt: 'Ukázka: fotka z telefonu na výšku' },
} as const;

type Sample = keyof typeof SAMPLES;

export interface LabPhoto {
  id: string;
  soubor: string;
  alt: string;
  popisek?: string;
  draft?: boolean;
}

/** captions of three lengths, so one runs to a second line under a narrow print */
const CAPTIONS = ['Ukázka', 'Ukázka popisku', 'Ukázka delšího popisku pod fotkou'];

const photo = (id: string, sample: Sample, n: number, draft = false): LabPhoto => ({
  id,
  ...SAMPLES[sample],
  ...(n % 3 === 0 ? {} : { popisek: CAPTIONS[n % CAPTIONS.length] }),
  ...(draft ? { draft } : {}),
});

const LONG: [id: string, sample: Sample][] = [
  ['molo-01', 'molo'],
  ['zapad-02', 'zapad'],
  ['zapad-03', 'zapad'],
  ['stan-04', 'stan'],
  ['telefon-05', 'telefon'],
  ['taboriste-06', 'taboriste'],
  ['voda-07', 'voda'],
  ['zapad-08', 'zapad'],
  ['molo-09', 'molo'],
  ['zapad-10', 'zapad'],
  ['stan-11', 'stan'],
  ['zapad-12', 'zapad'],
  ['telefon-13', 'telefon'],
  ['zapad-14', 'zapad'],
  ['taboriste-15', 'taboriste'],
  ['molo-16', 'molo'],
  ['voda-17', 'voda'],
  ['stan-18', 'stan'],
  ['stan-19', 'stan'],
  ['zapad-20', 'zapad'],
  ['molo-21', 'molo'],
  ['zapad-22', 'zapad'],
  ['zapad-23', 'zapad'],
  ['telefon-24', 'telefon'],
  ['voda-25', 'voda'],
  ['taboriste-26', 'taboriste'],
  ['zapad-27', 'zapad'],
  ['stan-28', 'stan'],
  ['zapad-29', 'zapad'],
  ['telefon-30', 'telefon'],
  ['molo-31', 'molo'],
  ['zapad-32', 'zapad'],
  ['voda-33', 'voda'],
  ['zapad-34', 'zapad'],
  ['stan-35', 'stan'],
  ['telefon-36', 'telefon'],
  ['zapad-37', 'zapad'],
  ['stan-38', 'stan'],
  ['taboriste-39', 'taboriste'],
  ['molo-40', 'molo'],
  ['zapad-41', 'zapad'],
  ['zapad-42', 'zapad'],
  ['voda-43', 'voda'],
  ['stan-44', 'stan'],
  ['zapad-45', 'zapad'],
  ['molo-46', 'molo'],
  ['telefon-47', 'telefon'],
  ['taboriste-48', 'taboriste'],
];

/** three albums under keys no real one has, so no name a print lifts by is on the page twice */
export const labAlbums = [
  {
    key: 'tabor-2098',
    id: 'album-dlouhe',
    nazev: 'Album se 48 fotkami',
    externi: 'https://www.rajce.idnes.cz/ukazka',
    photos: LONG.map(([id, sample], n) => photo(id, sample, n)),
  },
  {
    key: 'vikendovka-2098',
    id: 'album-tri',
    nazev: 'Album se třemi fotkami, jedna je návrh',
    externi: undefined,
    photos: [
      photo('molo', 'molo', 1),
      photo('zapad', 'zapad', 2, true),
      photo('zapad-2', 'zapad', 3),
    ],
  },
  {
    key: 'tabor-2097',
    id: 'album-jedna',
    nazev: 'Album s jednou fotkou',
    externi: undefined,
    photos: [photo('molo', 'molo', 1)],
  },
] as const satisfies readonly {
  key: string;
  id: string;
  nazev: string;
  /** the whole album on Rajče: the tab Stáhnout over it */
  externi: string | undefined;
  photos: LabPhoto[];
}[];

/** the photo page of a standing classic print, the tallest print there is (lab/fotka) */
export const labPhotoPage = {
  album: { id: 'tabor-2098', nazev: 'Ukázkové album' },
  foto: { ...SAMPLES.stan, id: 'stan-04', popisek: CAPTIONS[2] },
  frame: 'classic',
  filtr: 'teply',
} as const;
