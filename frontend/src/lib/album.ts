import { mulberry32 } from '../../tools/lib/noise';
import { hash32 } from '../components/materials/types';
import { photoId } from './photo-id';
import type { PhotoData } from './schemas';

/**
 * Lays an album out at build time (plan 5A): which photos share a page, which page template, which
 * frame, filter and tape, and how the prints lean. Pure; the components only draw the result.
 * Every choice is seeded by the album's key and the page or photo, never by another album.
 */

export type Orientation = 'portrait' | 'landscape' | 'square';
/** one source of truth: the schema's union (lib/schemas.ts) */
export type Filtr = NonNullable<PhotoData['filtr']>;
export type Frame = 'instax' | 'classic';
export type AlbumTemplate = 'jedna' | 'dve-pod-sebou' | 'dve-vedle' | 'tri' | 'ctyri';

export interface AlbumInput {
  id: string;
  soubor: string;
  alt: string;
  popisek?: string;
  draft?: boolean;
  ramecek?: Frame;
  filtr?: Filtr;
  orientation: Orientation;
}

export interface AlbumSlot {
  photo: AlbumInput;
  frame: Frame;
  filtr: Filtr;
  tape: boolean;
  tilt: 'none' | 'xs' | 'sm';
  tiltSign: 1 | -1;
  /** the grid-area name this slot takes in its page template */
  area: string;
}

export interface AlbumPage {
  template: AlbumTemplate;
  slots: AlbumSlot[];
}

export const MAX_TAPE_PER_PAGE = 2;
/**
 * An open album shows two pages, and a screen as tall as a tablet's sees up to three spreads, so
 * two strips a spread keep a screen to six pieces of hardware (DESIGN.md § Hardware).
 */
export const MAX_TAPE_PER_SPREAD = 2;

/** a picture this close to square is square: its print is an instax */
const SQUARE_WITHIN = 0.1;

/** the orientation of a picture by its size, as the caller hands it to albumPages */
export function orientationOf(width: number, height: number): Orientation {
  const ratio = width / height;
  // 1100 / 1000 is 10 % off square, not 10.000000000000009 %
  if (Math.abs(ratio - 1) <= SQUARE_WITHIN + 1e-9) return 'square';
  return ratio > 1 ? 'landscape' : 'portrait';
}

/** a photo of gallery.json as albumPages takes it: by its id, with the shape of its picture */
export function albumInput(
  foto: PhotoData,
  picture: { width: number; height: number },
): AlbumInput {
  return { ...foto, id: photoId(foto), orientation: orientationOf(picture.width, picture.height) };
}

/** the shares of the filters on a classic print: 50 % none, 20 % warm, 20 % faded, 10 % b/w */
const FILTERS: [Filtr, number][] = [
  ['zadny', 0.5],
  ['teply', 0.2],
  ['vybledly', 0.2],
  ['cb', 0.1],
];

const SIZE: Record<AlbumTemplate, number> = {
  jedna: 1,
  'dve-pod-sebou': 2,
  'dve-vedle': 2,
  tri: 3,
  ctyri: 4,
};

/**
 * The templates that fit the first photos left, exactly (their full count). `tri` takes one
 * landscape and two squares in any order, so its slots are named by what they hold, not by place.
 */
function fitting(next: Orientation[]): AlbumTemplate[] {
  const [a, b, c, d] = next;
  const out: AlbumTemplate[] = [];
  if (a === 'landscape') out.push('jedna');
  if (a === 'landscape' && b === 'landscape') out.push('dve-pod-sebou');
  if (a && b && a !== 'landscape' && b !== 'landscape') out.push('dve-vedle');
  const three = [a, b, c];
  if (
    three.every(Boolean) &&
    three.filter((o) => o === 'landscape').length === 1 &&
    three.filter((o) => o === 'square').length === 2
  )
    out.push('tri');
  if ([a, b, c, d].every((o) => o && o !== 'landscape')) out.push('ctyri');
  return out;
}

/** each photo's own filter: a seeded draw over FILTERS */
function drawFilter(album: string, id: string): Filtr {
  const r = mulberry32(hash32(`${album}/${id}/filtr`))();
  let sum = 0;
  for (const [name, share] of FILTERS) {
    sum += share;
    if (r < sum) return name;
  }
  return 'zadny';
}

export function albumPages(album: string, photos: AlbumInput[]): AlbumPage[] {
  const pages: AlbumPage[] = [];
  let at = 0;
  while (at < photos.length) {
    const seed = hash32(`${album}/${pages.length}`);
    const rand = mulberry32(seed);
    const rest = photos.slice(at, at + 4);
    const options = fitting(rest.map((p) => p.orientation));
    // nothing fits exactly (a portrait before a landscape, a lone square): the closest page with fewer
    // photos is `dve-vedle` holding that one photo
    const template: AlbumTemplate = options.length
      ? options[Math.floor(rand() * options.length)]!
      : 'dve-vedle';
    const taken = rest.slice(0, options.length ? SIZE[template] : 1);
    at += taken.length;

    const tapeCount =
      1 + Math.floor(rand() * Math.min(MAX_TAPE_PER_PAGE, Math.ceil(taken.length / 2)));
    const order = taken.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [order[i], order[j]] = [order[j]!, order[i]!];
    }
    const taped = new Set(order.slice(0, tapeCount));
    const firstSign: 1 | -1 = rand() < 0.5 ? 1 : -1;
    const spare = ['a', 'b'];

    const slots = taken.map((photo, i): AlbumSlot => {
      const o = photo.orientation;
      const frame: Frame =
        photo.ramecek ??
        (o === 'square' || (template === 'ctyri' && o === 'portrait') ? 'instax' : 'classic');
      const filtr: Filtr =
        frame === 'classic' ? (photo.filtr ?? drawFilter(album, photo.id)) : 'zadny';
      const area =
        template === 'tri' && o === 'landscape'
          ? 'wide'
          : template === 'tri'
            ? spare.shift()!
            : String.fromCharCode(97 + i);
      return {
        photo,
        frame,
        filtr,
        tape: taped.has(i),
        tilt: template === 'jedna' ? 'none' : rand() < 0.5 ? 'xs' : 'sm',
        tiltSign: i % 2 ? (-firstSign as 1 | -1) : firstSign,
        area,
      };
    });
    pages.push({ template, slots });
  }
  return pages;
}

/**
 * The album as it opens: its pages two by two, a left one and a right one, the last perhaps alone.
 * A spread keeps two strips of tape at most (MAX_TAPE_PER_SPREAD): each page its first, and a page
 * that has none leaves its share to the other. A print that loses its tape stays glued; nothing
 * else changes, and the pages given are not touched.
 */
export function albumSpreads(pages: AlbumPage[]): AlbumPage[][] {
  const spreads: AlbumPage[][] = [];
  for (let at = 0; at < pages.length; at += 2) {
    const spread = pages.slice(at, at + 2);
    const taped = spread.map((page) => page.slots.flatMap((s, i) => (s.tape ? [i] : [])));
    // first the first strip of every page, then the rest in order, while the spread has room
    const keep = spread.map(() => new Set<number>());
    const queue = [
      ...taped.flatMap((on, p) => on.slice(0, 1).map((i) => [p, i] as const)),
      ...taped.flatMap((on, p) => on.slice(1).map((i) => [p, i] as const)),
    ].slice(0, MAX_TAPE_PER_SPREAD);
    for (const [p, i] of queue) keep[p]!.add(i);
    spreads.push(
      spread.map((page, p) => ({
        ...page,
        slots: page.slots.map((s, i) => ({ ...s, tape: keep[p]!.has(i) })),
      })),
    );
  }
  return spreads;
}

/** every photo's print as its album lays it out, by the photo's id: its own page shows the same */
export function albumPrints(album: string, photos: AlbumInput[]): Map<string, AlbumSlot> {
  return new Map(
    albumPages(album, photos)
      .flatMap((page) => page.slots)
      .map((slot) => [slot.photo.id, slot]),
  );
}
