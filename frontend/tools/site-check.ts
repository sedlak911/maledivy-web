import type { YearTheme } from '../src/theme/types';

/**
 * What a production build must never hand to a visitor, read from the finished HTML: every test
 * in the suite runs against a build with the lab on, so this is what guards the build without it.
 */
export interface BuiltPage {
  /** as it is linked: `/`, `/kontakt/`, `/404` */
  path: string;
  html: string;
}

/** An image as it lies in the finished build. */
export interface BuiltImage {
  path: string;
  hash: string;
  /** Kinds of privacy-relevant metadata the file keeps, see metadataKinds. */
  metadata: string[];
}

/** The part of sharp's metadata() that can carry who, where and when; an ICC profile is colour only. */
export interface ImageMetadata {
  exif?: Buffer | undefined;
  xmp?: Buffer | undefined;
  iptc?: Buffer | undefined;
  tifftagPhotoshop?: Buffer | undefined;
}

export function metadataKinds(m: ImageMetadata): string[] {
  return [
    ...(m.exif ? ['EXIF'] : []),
    ...(m.xmp ? ['XMP'] : []),
    ...(m.iptc ? ['IPTC'] : []),
    ...(m.tifftagPhotoshop ? ['Photoshop'] : []),
  ];
}

/** The scene panel of the dev toolbar (integrations/dev-panel.ts) lives only on the dev server. */
const DEV_TRACE = /dev-scene|maledivy-scene/;

export function devTraces(files: { path: string; text: string }[]): string[] {
  return files
    .filter(({ text }) => DEV_TRACE.test(text))
    .map(({ path }) => `${path}: carries the dev panel`);
}

/**
 * Astro copies every registered font into the build, asked for or not; a hidden theme's font went
 * out like that. Holds for every build: a file no page names is never needed.
 */
export function unusedFonts(fonts: string[], files: { path: string; text: string }[]): string[] {
  return fonts
    .filter((font) => {
      const name = font.slice(font.lastIndexOf('/') + 1);
      return !files.some(({ text }) => text.includes(name));
    })
    .map((font) => `${font}: a font no page asks for`);
}

/** The year's theme is a secret for the children until it is revealed (theme/current.ts). */
export function themeTraces(files: { path: string; text: string }[], theme: YearTheme): string[] {
  const { draft, font } = theme;
  if (!draft || !font) return [];
  return files
    .filter(({ text }) => text.includes(font))
    .map(({ path }) => `${path}: names ${font}, the font of a theme still in draft`);
}

/**
 * Photos of children: EXIF, XMP and IPTC say where, when and by whom they were taken, and an original is far more than a
 * page needs. Holds for a lab build as well, drafts are shown on purpose there but this never is.
 */
export function checkBuiltImages(images: BuiltImage[], originals: Set<string>): string[] {
  return images.flatMap(({ path, hash, metadata }) => [
    ...metadata.map((kind) => `${path}: keeps its ${kind}`),
    ...(originals.has(hash) ? [`${path}: a copy of an original from media/`] : []),
  ]);
}

const attribute = (html: string, name: string) =>
  [...html.matchAll(new RegExp(`\\s${name}="([^"]*)"`, 'g'))].map((m) => m[1]!);

export function checkBuiltSite(
  pages: BuiltPage[],
  fileExists: (path: string) => boolean,
): string[] {
  const problems: string[] = [];
  const byPath = new Map(pages.map((page) => [page.path, page]));
  const idsOf = new Map(pages.map((page) => [page.path, new Set(attribute(page.html, 'id'))]));

  for (const { path, html } of pages) {
    // the mark of DraftNote, not its words: a reworded note must not switch this off
    if (/<[a-z][^>]*\sdata-draft[\s>=]/.test(html)) problems.push(`${path}: unconfirmed text`);
    if (/sample-(instax|drone|gopro|phone)/.test(html)) problems.push(`${path}: sample picture`);
    if (html.includes('data-theme-sample')) problems.push(`${path}: sample theme`);

    for (const href of new Set(attribute(html, 'href'))) {
      if (href.startsWith('/lab/')) {
        problems.push(`${path}: link into the lab`);
        continue;
      }
      if (href !== '' && !href.startsWith('/') && !href.startsWith('#')) continue;
      if (href.startsWith('//')) continue;
      const [target = '', hash] = href.split('#');
      const clean = target.split('?')[0]! || path;
      if (!byPath.has(clean) && !fileExists(clean)) {
        problems.push(`${path}: dead link ${clean}`);
      } else if (hash && !idsOf.get(clean)?.has(hash)) {
        problems.push(`${path}: dead anchor ${clean}#${hash}`);
      }
    }
  }
  return problems;
}

const NOT_FOUND = /^\/404\/?$/;

/**
 * What a shared link and a search engine read of each page. Nothing but noindex is asked of the 404,
 * which is no address of its own, and a redirect page only has to name its target as canonical.
 * `sitemap` lists the paths in sitemap.xml.
 */
export function checkPageHeads(pages: BuiltPage[], site: string, sitemap: string[]): string[] {
  const problems: string[] = [];
  const titles = new Map<string, string>();

  for (const { path, html } of pages) {
    const noindex = /<meta name="robots" content="noindex/.test(html);
    const listed = sitemap.includes(path);
    if (listed && noindex) problems.push(`${path}: in the sitemap with noindex`);
    if (!listed && !noindex) problems.push(`${path}: neither in the sitemap nor noindex`);
    if (NOT_FOUND.test(path)) continue;

    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    // a page that only sends the visitor on (/tabor/) names where it leads, and nothing else
    const target = html.match(/<meta http-equiv="refresh" content="0; ?url=([^"]+)"/)?.[1];
    if (target) {
      if (canonical !== new URL(target, site).href) {
        problems.push(`${path}: a redirect whose canonical address is not its target`);
      }
      continue;
    }
    if (!canonical) problems.push(`${path}: no canonical address`);
    else if (canonical !== new URL(path, site).href) {
      problems.push(`${path}: canonical address of another page`);
    }
    if (!/<meta name="description" content="[^"]+"/.test(html)) {
      problems.push(`${path}: no description`);
    }
    if (!/<meta property="og:image" content="https:\/\//.test(html)) {
      problems.push(`${path}: no absolute og:image`);
    }
    const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
    if (title) {
      const other = titles.get(title);
      if (other) problems.push(`${path}: the same title as ${other}`);
      else titles.set(title, path);
    }
  }
  return problems;
}

/** The targets of `ops/redirects.map` as links of a page, so checkBuiltSite follows them too. */
export function redirectsPage(map: string): BuiltPage {
  const targets = [...map.matchAll(/^"[^"]+"\s+"([^"]+)";/gm)].map((match) => match[1]!);
  return {
    path: 'ops/redirects.map',
    html: [...new Set(targets)].map((target) => `<a href="${target}"></a>`).join(''),
  };
}
