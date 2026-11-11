/**
 * Every address of the site, written once (code review A1): a page that moves changes here and
 * nowhere else, and tools/routes.test.ts holds the rest of src/ to it. Addresses end in a slash
 * (astro.config.ts, trailingSlash: 'always').
 */
export const routes = {
  home: '/',
  year: (rok: number | string) => `/tabor/${rok}/`,
  /** an alias that always leads to the current year (pages/tabor/index.astro) */
  currentYear: '/tabor/',
  news: '/aktuality/',
  article: (id: string) => `/aktuality/${id}/`,
  gallery: '/galerie/',
  galleryYear: (rok: number | string) => `/galerie/${rok}/`,
  photo: (rok: number | string, n: number | string) => `/galerie/${rok}/${n}/`,
  about: '/o-nas/',
  team: '/o-nas/#tym',
  contacts: '/kontakty/',
  downloads: '/ke-stazeni/',
  parents: '/pro-rodice/',
  /** a block of Pro rodiče (ParentsInfo gives each an anchor pro-rodice-<id>) */
  parentsBlock: (id: 'platba' | 'storno') => `/pro-rodice/#pro-rodice-${id}`,
  registration: '/prihlaska/',
  rss: '/rss.xml',
} as const;
