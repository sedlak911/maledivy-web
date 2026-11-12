/**
 * What search engines are told about, read from the pages of the build, so a page nothing links to
 * is listed as well, and a page the build leaves out is not: an album with only Rajče has no page
 * of its own (`galerie/[album]/index.astro`), so it is never listed. A photo's own page
 * (/galerie/<album>/<id>/) is left out and carries noindex (`[foto].astro`): these are children,
 * and one address per photo helps nobody looking for a camp.
 */
const PHOTO_PAGE = /^\/galerie\/[^/]+\/[^/]+\/?$/;
const NOT_FOUND = /^\/404\/?$/;

export const indexable = (path: string) =>
  !path.startsWith('/lab/') && !NOT_FOUND.test(path) && !PHOTO_PAGE.test(path);

/** a page that asks search engines to leave it alone, such as a redirect, is not listed either */
export const indexablePage = (path: string, html: string) =>
  indexable(path) && !/<meta name="robots" content="noindex/.test(html);

const escaped = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export function sitemapXml(paths: string[], site: string): string {
  const urls = [...new Set(paths)]
    .filter(indexable)
    .map((path) => `  <url><loc>${escaped(new URL(path, site).href)}</loc></url>`);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}

export const sitemapPaths = (xml: string): string[] =>
  [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]!).pathname);
