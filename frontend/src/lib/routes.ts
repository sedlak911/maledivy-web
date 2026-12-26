import { SHOW_ANCHOR, type AlbumMode } from './photo-id';

/**
 * Every address of the site, written once (code review A1): a page that moves changes here and
 * nowhere else, and tools/routes.test.ts holds the rest of src/ to it. Addresses end in a slash
 * (astro.config.ts, trailingSlash: 'always').
 */
/** The origin of the site from astro.config.ts, with its slash; without a `site` the build stops. */
export function siteOrigin(site: URL | undefined): string {
  if (!site)
    throw new Error('astro.config.ts sets no site: canonical addresses and data blocks need it');
  return site.href;
}

export const routes = {
  home: '/',
  year: (rok: number | string) => `/tabor/${rok}/`,
  /** an alias that always leads to the current year (pages/tabor/index.astro) */
  currentYear: '/tabor/',
  news: '/aktuality/',
  article: (id: string) => `/aktuality/${id}/`,
  gallery: '/galerie/',
  /** an album is a key of gallery.json (tabor-2026) */
  album: (album: string) => `/galerie/${album}/`,
  /** a photo by its id, never by its place in the album (lib/photo-id.ts) */
  photo: (album: string, id: string) => `/galerie/${album}/${id}/`,
  /** a way to view an album, next to its photos; Stáhnout leads to Rajče and has no page */
  mode: (album: string, mode: Exclude<AlbumMode, 'stahnout'>) => `/galerie/${album}/${mode}/`,
  /** the whole album in one file (pages/galerie/[album]/stahnout.zip.ts) */
  albumZip: (album: string) => `/galerie/${album}/stahnout.zip`,
  /** the cinema with its show starting at once: where the tab Kino leads */
  show: (album: string) => `/galerie/${album}/kino/#${SHOW_ANCHOR}`,
  /** the card of the camp on the landing page: its dates, price and place (EventCard) */
  camp: '/#termin',
  about: '/o-nas/',
  team: '/o-nas/#tym',
  contacts: '/kontakty/',
  downloads: '/ke-stazeni/',
  /** a drawing for children to print (lib/printables.ts) */
  printable: (list: 'omalovanka' | 'stan') => `/ke-stazeni/${list}.pdf`,
  parents: '/pro-rodice/',
  /** a block of Pro rodiče (ParentsInfo gives each an anchor pro-rodice-<id>) */
  parentsBlock: (id: 'platba' | 'storno') => `/pro-rodice/#pro-rodice-${id}`,
  /** a draft until the owner confirms the list: production builds it and links to it only then */
  packing: '/pro-rodice/co-sbalit/',
  /** the camp's ten tests and their training at home */
  coconuts: '/kokosy/',
  registration: '/prihlaska/',
  /** a draft until the owner confirms it: production builds it and links to it only then */
  privacy: '/ochrana-osobnich-udaju/',
  rss: '/rss.xml',
} as const;
