import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import cs from '../src/i18n/cs.json';
import { mainEvent } from '../src/lib/content';
import { routes } from '../src/lib/routes';
import type { YearTheme } from '../src/theme/types';
import { HTML_BUDGET } from './lib/budget';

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

/**
 * The other way round, for every build too. Google Fonts not answering is only a warning to Astro:
 * the pages go on naming their fonts, no @font-face brings them and the whole site is in Arial (tried
 * with the network off, 2026-12-26). The night build stops instead and yesterday's site runs on.
 */
export function missingFonts(files: { path: string; text: string }[]): string[] {
  const plain = (name: string) => name.trim().replace(/^["']|["']$/g, '');
  const missing = new Map<string, number>();
  for (const { text } of files.filter(({ path }) => path.endsWith('.html'))) {
    const faces = text.matchAll(/@font-face\s*\{[^}]*?font-family:\s*("[^"]*"|[^;}]+)/g);
    const brought = new Set([...faces].map(([, name = '']) => plain(name)));
    for (const [, name = ''] of text.matchAll(/--font-face-[\w-]+:\s*("[^"]*"|[^,;}]+)/g)) {
      const font = plain(name);
      if (!brought.has(font)) missing.set(font, (missing.get(font) ?? 0) + 1);
    }
  }
  return [...missing].map(
    ([font, pages]) =>
      `${font}: ${pages} page(s) ask for this font and no @font-face brings it, Google Fonts did not answer`,
  );
}

/**
 * The classes of a year's film (theme/<year>/Film.astro, scripts/film.ts) name its pieces; those of
 * the frame that is a strip of film start with m- (materials/FilmStrip.astro).
 */
const FILM_TRACE = /(?<![\w-])film__/;

/** the page of a year whose theme is out: the film and nothing of the camp's facts (ADR 0054) */
const isFilm = ({ html }: BuiltPage) => FILM_TRACE.test(html);

/** The year's theme is a secret for the children until it is revealed (theme/current.ts). */
export function themeTraces(files: { path: string; text: string }[], theme: YearTheme): string[] {
  const { draft, font } = theme;
  if (!draft) return [];
  return files.flatMap(({ path, text }) => [
    ...(font && text.includes(font)
      ? [`${path}: names ${font}, the font of a theme still in draft`]
      : []),
    ...(FILM_TRACE.test(text) ? [`${path}: carries the film of a theme still in draft`] : []),
  ]);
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

/** a tag as it opens, a `>` inside a quoted value does not end it */
const START_TAG = /<[a-z][a-z0-9-]*(?:[^>"']|"[^"]*"|'[^']*')*>/gi;

/** one attribute of a tag: in double quotes, in single quotes or bare (`name=value` up to a space or `>`) */
const ATTRIBUTE = /([^\s"'<>/=]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g;

/**
 * The values of an attribute in source order. Read tag by tag and value by value: an `id` inside an
 * SVG that a `style` paints belongs to that picture, not to the page.
 */
const attribute = (html: string, name: string) =>
  [...html.matchAll(START_TAG)].flatMap(([tag]) =>
    [...tag.matchAll(ATTRIBUTE)]
      .filter(([, key]) => key === name)
      .map((m) => m[2] ?? m[3] ?? m[4]!),
  );

/** what a page says: no scripts, styles or drawings, a tag for a line's end */
export const textOf = (html: string) =>
  html.replace(/<(script|style|svg)\b[\s\S]*?<\/\1\s*>/gi, '').replace(START_TAG, '\n');

/** the inline scripts of a page, byte for byte: neither a file with `src` nor a block of data */
const inlineScripts = (html: string) =>
  [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter(([, attrs]) => !/\ssrc\s*=|type="application\/ld\+json"/i.test(attrs!))
    .map(([, , body]) => body!);

/**
 * The CSP lets one inline script through, the hashed one of the head (ADR 0005, 0008, 0020): any other
 * `<script>` without `src` (a data block apart), any `on…=` handler and any `javascript:` URL
 * would be blocked without a word in the browser.
 */
export function checkInlineScripts(pages: BuiltPage[], headScript: string): string[] {
  return pages.flatMap(({ path, html }) => [
    ...inlineScripts(html)
      .filter((body) => body.trim() !== headScript.trim())
      .map(() => `${path}: an inline script the CSP will block`),
    ...[...html.matchAll(START_TAG)].flatMap(([tag]) => [
      ...[...tag.matchAll(/\s(on[a-z]+)\s*=/gi)].map(
        (m) => `${path}: an inline handler the CSP will block (${m[1]!.toLowerCase()})`,
      ),
      ...[...tag.matchAll(/\s([a-z][a-z0-9-]*)\s*=\s*["']?\s*javascript:/gi)].map(
        (m) => `${path}: a javascript: URL the CSP will block (${m[1]!.toLowerCase()})`,
      ),
    ]),
  ]);
}

/** The headers nginx sends every page with; the Dockerfile copies the file into the build stage. */
const POLICY = 'ops/nginx/security-headers.conf';

/**
 * A browser runs that script only when `script-src` names the hash of exactly its bytes. With another
 * one the site goes out without its night, its season and its intro, and no server says a word
 * (code review S9). So every production build compares the finished pages with the policy they will
 * be sent with, and a build that cannot read the policy fails as well.
 */
export function checkScriptPolicy(pages: BuiltPage[], policy: string | undefined): string[] {
  if (policy === undefined) {
    return [
      `${POLICY}: not there, and the build cannot tell whether the head script will run (frontend/Dockerfile copies it)`,
    ];
  }
  const lines = policy.split('\n');
  const at = lines.findIndex((line) => /^\s*add_header\s+Content-Security-Policy\s/.test(line));
  const sources = /\bscript-src\s([^;"]*)/.exec(lines[at] ?? '')?.[1];
  if (sources === undefined) return [`${POLICY}: no script-src in a Content-Security-Policy`];

  const listed: string[] = sources.match(/'sha256-[^']+'/g) ?? [];
  const blocked = new Map<string, string[]>();
  for (const { path, html } of pages) {
    for (const script of new Set(inlineScripts(html))) {
      const hash = `'sha256-${createHash('sha256').update(script).digest('base64')}'`;
      if (!listed.includes(hash)) blocked.set(hash, [...(blocked.get(hash) ?? []), path]);
    }
  }
  return [...blocked].map(([hash, [first, ...more]]) => {
    const where = more.length > 0 ? `${first} and ${more.length} more` : first;
    return `${POLICY}:${at + 1}: script-src lists ${listed.join(' ') || 'no hash'}, the inline script of ${where} is ${hash}: run \`make head\``;
  });
}

/**
 * A file of the old WordPress. It goes with it: once the domain leads here, ops/redirects.map sends
 * a document of the old site to a page, so the link would bring a parent back to where they were.
 */
const OLD_SITE_FILE = /^(?:https?:)?\/\/(?:www\.)?dt-maledivy\.cz\/wp-|^\/wp-/i;

export function checkBuiltSite(
  pages: BuiltPage[],
  fileExists: (path: string) => boolean,
): string[] {
  const problems: string[] = [];
  const byPath = new Map(pages.map((page) => [page.path, page]));
  const idsOf = new Map(pages.map((page) => [page.path, new Set(attribute(page.html, 'id'))]));

  for (const { path, html } of pages) {
    const ids = attribute(html, 'id');
    for (const id of new Set(ids)) {
      if (ids.indexOf(id) !== ids.lastIndexOf(id)) problems.push(`${path}: id "${id}" twice`);
    }
    // the mark of DraftNote, not its words: a reworded note must not switch this off
    if (/<[a-z][^>]*\sdata-draft[\s>=]/.test(html)) problems.push(`${path}: unconfirmed text`);
    if (/<[a-z][^>]*\sdata-ukazka[\s>=]/.test(html)) problems.push(`${path}: made-up value`);
    if (/sample-(instax|drone|gopro|phone)/.test(html)) problems.push(`${path}: sample picture`);
    if (html.includes('data-theme-sample')) problems.push(`${path}: sample theme`);

    // a draft confirmed before its [places] were filled (docs/obsah-chybi.md § Ochrana osobních údajů)
    for (const place of new Set(textOf(html).match(/\[[^\]\n]+\]/g) ?? []))
      problems.push(`${path}: a place nobody filled in, ${place}`);

    for (const href of new Set(attribute(html, 'href'))) {
      if (href.startsWith('/lab/')) {
        problems.push(`${path}: link into the lab`);
        continue;
      }
      if (OLD_SITE_FILE.test(href)) {
        problems.push(`${path}: file of the old site ${href}, it belongs into public/dokumenty/`);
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

    // a picture the page names is in the build (the pruning of unused photos must not take it)
    const pictures = [
      ...attribute(html, 'src'),
      // the candidates of a preload and the urls of an inline style, as for `srcset`
      ...attribute(html, 'imagesrcset').flatMap((set) =>
        set.split(',').map((candidate) => candidate.trim().split(/\s+/)[0]!),
      ),
      // Astro writes a quote inside an attribute as an entity
      ...attribute(html, 'style').flatMap((style) =>
        [
          ...style
            .replace(/&quot;|&#0*3[49];/g, "'")
            .matchAll(/url\(\s*['"]?([^'")]+?)['"]?\s*\)/g),
        ].map((m) => m[1]!),
      ),
      ...attribute(html, 'srcset').flatMap((set) =>
        set.split(',').map((candidate) => candidate.trim().split(/\s+/)[0]!),
      ),
    ];
    for (const url of new Set(pictures)) {
      if (!url.startsWith('/') || url.startsWith('//')) continue;
      const clean = url.split(/[?#]/)[0]!;
      if (!fileExists(clean)) problems.push(`${path}: missing file ${url}`);
    }
  }
  return problems;
}

const NOT_FOUND = /^\/404\/?$/;
/** an article's head is its own title and the start of its text (pages/aktuality/[slug].astro) */
const ARTICLE = new RegExp(`^${routes.news}[^/]+/$`);
/** a year's page gives the organiser with its camp, so the camp's @id resolves (ADR 0027) */
const YEAR_PAGE = new RegExp(`^${routes.year('\\d+')}$`);
const SCHEMA = 'https://schema.org';

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: '\u00a0',
};

/**
 * A text of a page as a search engine shows it: the entities decoded once, so a text escaped twice
 * still shows one, and the no-break spaces of czech-typography as the spaces they are to a reader.
 */
const shown = (raw: string) =>
  raw
    .replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (whole, name: string) =>
      name.startsWith('#')
        ? String.fromCodePoint(Number(/^#x/i.test(name) ? `0${name.slice(1)}` : name.slice(1)))
        : (ENTITIES[name] ?? whole),
    )
    .replace(/\u00a0/g, ' ');

/** letter by letter, as a search engine counts */
const letters = (text: string) => [...text].length;

/** what a title or a description must never show (plan 6B) */
const LEFTOVERS: [RegExp, string][] = [
  [/undefined|NaN/, 'a missing value'],
  [/[{[]/, 'a placeholder'],
  [/ {2}/, 'a double space'],
  [/&#?\w+;/, 'an entity escaped twice'],
];

/** plan 6B, decision 3: the clauses of a description that hang on a part of their page */
export const PROMISES = [
  { path: routes.about, says: /jeden den/i, shows: /<section[^>]* id="?den"?/, what: 'one day' },
  { path: routes.about, says: /zdravotnic/i, shows: />Zdravotnice</, what: 'the nurse' },
  { path: routes.contacts, says: /dopis/i, shows: /class="letter[\s"]/, what: 'a letter' },
  {
    path: routes.downloads,
    says: /ke stažení/i,
    shows: /class="envelope[\s"]/,
    what: 'documents to download',
  },
];

type Item = Record<string, unknown> & { '@type'?: string; '@id'?: string };
interface Step {
  position?: number;
  name?: string;
  item?: string;
}

/** every data block of a page, so a second one shows */
const dataBlocks = (html: string) =>
  [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(
    (match) => match[1]!,
  );

/** the items of the data blocks that parse as a list, as a search engine reads them */
function itemsOf(html: string): Item[] {
  return dataBlocks(html).flatMap((block) => {
    try {
      const data: unknown = JSON.parse(block);
      return Array.isArray(data) ? (data as Item[]) : [];
    } catch {
      return [];
    }
  });
}

/** one data block at most (ADR 0027), a list of items, each for schema.org */
function dataProblems(blocks: string[]): string[] {
  if (blocks.length > 1) return [`${blocks.length} data blocks`];
  return blocks.flatMap((block) => {
    let data: unknown;
    try {
      data = JSON.parse(block);
    } catch (error) {
      return [`a data block that is no JSON: ${(error as Error).message}`];
    }
    if (!Array.isArray(data) || data.length === 0)
      return ['a data block that is not a list of items'];
    return (data as Item[])
      .filter((item) => item['@context'] !== SCHEMA)
      .map((item) => `${item['@type']} without its @context`);
  });
}

/** what a reader sees in the H1, the name the trail gives the page */
const heading = (html: string) =>
  shown((html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '').replace(/<[^>]+>/g, ''))
    .replace(/\s+/g, ' ')
    .trim();

/**
 * The way from Úvod to a subpage (lib/structured-data.ts, breadcrumbs): one trail, numbered from 1,
 * through pages a search engine can find, ending at the page's own address under its H1.
 */
function trailProblems(
  path: string,
  html: string,
  items: Item[],
  canonical: string | undefined,
  site: string,
  sitemap: string[],
): string[] {
  const trails = items.filter((item) => item['@type'] === 'BreadcrumbList');
  if (path === routes.home) return trails.length > 0 ? ['a breadcrumb trail on the landing'] : [];
  if (trails.length !== 1) return [`${trails.length} breadcrumb trails, not one`];
  const steps = (
    Array.isArray(trails[0]!.itemListElement) ? trails[0]!.itemListElement : []
  ) as Step[];
  const first = steps[0];
  const last = steps.at(-1);
  if (!first || !last) return ['a breadcrumb trail without steps'];
  const pathOf = (item = '') => new URL(item, site).pathname;
  const named = heading(html);
  return [
    ...(first.name === cs.drobky.uvod && first.item === new URL(routes.home, site).href
      ? []
      : [`the trail starts at ${first.name} ${first.item}, not at ${cs.drobky.uvod}`]),
    ...steps
      .filter(({ position }, i) => position !== i + 1)
      .map(({ name, position }) => `${name} at position ${position}`),
    // every step on the way is a page of its own, there to be found
    ...steps
      .slice(1, -1)
      .filter(({ item }) => !sitemap.includes(pathOf(item)))
      .map(({ item }) => `a step to ${item}, no page in the sitemap`),
    ...(!canonical || last.item === canonical
      ? []
      : [`the trail ends at ${last.item}, not at its canonical address ${canonical}`]),
    ...(last.name === named ? [] : [`the trail names the page ${last.name}, its H1 ${named}`]),
  ];
}

/**
 * The HTML of one page gzipped at level 6, as nginx sends it, against HTML_BUDGET: the landing
 * page has a budget of its own. Names the page and the size it came to.
 */
export function checkPageWeight(html: string, path: string): string[] {
  const budget = path === '/' ? HTML_BUDGET.landing : HTML_BUDGET.page;
  const size = gzipSync(html, { level: 6 }).length;
  return size > budget
    ? [`${path}: ${size} B of HTML gzipped, over its budget of ${budget} B`]
    : [];
}

/**
 * What a shared link and a search engine read of each page (plan 6B, ADR 0027), checked in every
 * production build. Of the 404, which is no address of its own, only noindex and a title naming the
 * site are asked, and a redirect page only has to name its target as canonical. A fixed page (any
 * page to index but an article) has a title of at most 60 characters and a description of 70 to
 * 160; no description is over 160. `sitemap` lists the paths in sitemap.xml.
 */
export function checkPageHeads(pages: BuiltPage[], site: string, sitemap: string[]): string[] {
  const problems: string[] = [];
  const titles = new Map<string, string>();
  const descriptions = new Map<string, string>();

  for (const { path, html } of pages) {
    const flag = (problem: string) => problems.push(`${path}: ${problem}`);
    const noindex = /<meta name="robots" content="noindex/.test(html);
    const listed = sitemap.includes(path);
    if (listed && noindex) flag('in the sitemap with noindex');
    if (!listed && !noindex) flag('neither in the sitemap nor noindex');

    // each page names itself, then the site (plan 6A, decision 5)
    const rawTitle = html.match(/<title>([^<]*)<\/title>/)?.[1];
    const title = rawTitle === undefined ? undefined : shown(rawTitle).trim();
    if (!title) flag('no title');
    else if (!title.endsWith(cs.nazevWebu) || title.split(cs.nazevWebu).length !== 2) {
      flag(`the title does not end with the site name once: ${title}`);
    }
    // the 404 and a page with noindex show their title too
    const shownTitle = rawTitle && shown(rawTitle);
    for (const [pattern, leftover] of LEFTOVERS) {
      if (shownTitle && pattern.test(shownTitle))
        flag(`the title shows ${leftover}: ${shownTitle}`);
    }

    const blocks = dataBlocks(html);
    dataProblems(blocks).forEach(flag);
    // a page search engines are asked to leave alone tells them nothing either
    if (blocks.length > 0 && noindex) flag('data on a page not to index');

    if (NOT_FOUND.test(path)) continue;
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    // a page that only sends the visitor on (/tabor/) names where it leads, and nothing else
    const target = html.match(/<meta http-equiv="refresh" content="0; ?url=([^"]+)"/)?.[1];
    if (target) {
      if (canonical !== new URL(target, site).href) {
        flag('a redirect whose canonical address is not its target');
      }
      continue;
    }
    if (!canonical) flag('no canonical address');
    else if (canonical !== new URL(path, site).href) flag('canonical address of another page');
    const rawDescription = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
    const description = rawDescription === undefined ? '' : shown(rawDescription).trim();
    if (!description) flag('no description');
    if (!/<meta property="og:image" content="https:\/\//.test(html)) {
      flag('no absolute og:image');
    }
    if (title) {
      const other = titles.get(title);
      if (other) flag(`the same title as ${other}`);
      else titles.set(title, path);
    }

    const indexed = listed && !noindex;
    const fixed = indexed && !ARTICLE.test(path);
    if (fixed && title && letters(title) > 60) {
      flag(`a title of ${letters(title)} characters, over 60: ${title}`);
    }
    if (fixed && description && (letters(description) < 70 || letters(description) > 160)) {
      flag(`a description of ${letters(description)} characters, not 70 to 160: ${description}`);
    } else if (letters(description) > 160) {
      flag(`a description of ${letters(description)} characters, over 160: ${description}`);
    }

    const items = itemsOf(html);
    const organisers = new Set(
      items.filter((item) => item['@type'] === 'Organization').map((item) => item['@id']),
    );
    if (indexed) {
      // untrimmed, as the page has them
      for (const [pattern, leftover] of LEFTOVERS) {
        const text = rawDescription && shown(rawDescription);
        if (text && pattern.test(text)) flag(`the description shows ${leftover}: ${text}`);
      }
      if (description) {
        const other = descriptions.get(description);
        if (other) flag(`the same description as ${other}`);
        else descriptions.set(description, path);
      }
      const camp = path === routes.home || (YEAR_PAGE.test(path) && !isFilm({ path, html }));
      if (camp && organisers.size === 0) {
        flag('the organiser is not on the page');
      }
      trailProblems(path, html, items, canonical, site, sitemap).forEach(flag);
      for (const { says, shows, what } of PROMISES.filter((promise) => promise.path === path)) {
        if (says.test(description) && !shows.test(html)) {
          flag(`the description promises ${what}, which the page does not show: ${description}`);
        }
      }
    }
    // an @id resolves on its own page only: the organiser goes with its camp, wherever that is
    items
      .filter((item) => item['@type'] === 'Event')
      .filter(
        (event) => !organisers.has((event.organizer as { '@id'?: string } | undefined)?.['@id']),
      )
      .forEach(() => flag('an Event whose organiser is not on the page'));
  }
  return problems;
}

/** every text of a data item, however deep */
const textsOf = (value: unknown): string[] =>
  typeof value === 'string'
    ? [value]
    : value && typeof value === 'object'
      ? Object.values(value).flatMap(textsOf)
      : [];

/**
 * What must not reach a link preview or a search engine (plan 6B): a draft's words and the theme of
 * a year still in draft, read from the title, the meta tags and the data blocks. The rest of the
 * page is checkBuiltSite's and themeTraces' business.
 */
export function headSecrets(pages: BuiltPage[], secrets: string[]): string[] {
  return pages.flatMap(({ path, html }) => {
    const read = [
      ...[...html.matchAll(/<title>[^<]*<\/title>|<meta\b[^>]*>/g)].map(([tag]) => tag),
      ...dataBlocks(html).flatMap((block) => {
        try {
          return textsOf(JSON.parse(block));
        } catch {
          return [block];
        }
      }),
    ]
      .map(shown)
      .join('\n');
    return secrets
      .filter((secret) => read.includes(secret))
      .map((secret) => `${path}: names ${secret} in its head or data`);
  });
}

/** A camp as its content file gives it (src/content/events/). */
export interface Camp {
  rok: number;
  od?: string | undefined;
  do?: string | undefined;
  draft?: boolean | undefined;
  typ?: 'tabor' | 'vikendovka' | undefined;
  stav?: 'pripravujeme' | 'prihlasky-otevreny' | 'plno' | 'probehlo' | undefined;
}

/**
 * A search result must not promise a camp that has no date yet (ADR 0027): an Event goes out only
 * for a camp whose dates are confirmed and that is no draft, on the landing and on its year's page;
 * such a camp's landing and year page both give it. A year's film shows no date, so it gives none.
 */
export function checkEvents(pages: BuiltPage[], camps: Camp[], today?: string): string[] {
  // the camp the landing shows (mainEvent); a content file without kind or state counts as a plan
  const main = mainEvent(
    camps
      .filter((camp) => !camp.draft)
      .map((camp) => ({ typ: 'tabor' as const, stav: 'pripravujeme' as const, ...camp })),
    today,
  );
  const confirmed = camps.filter((camp) => camp.od && camp.do && !camp.draft);
  const events = (html: string) => itemsOf(html).filter((item) => item['@type'] === 'Event');
  const problems = pages.flatMap(({ path, html }) =>
    events(html).flatMap((event) => {
      if (isFilm({ path, html })) {
        return [`${path}: an Event on the year's film, which shows none of its facts`];
      }
      const camp = confirmed.find(
        (camp) => camp.od === event.startDate && camp.do === event.endDate,
      );
      if (!camp) return [`${path}: an Event of a camp without confirmed dates`];
      if (path === routes.home && camp.rok !== main?.rok) {
        return [`${path}: an Event of a camp the landing does not show`];
      }
      return path === routes.home || path === routes.year(camp.rok)
        ? []
        : [`${path}: an Event away from the landing and its year's page`];
    }),
  );
  // the landing carries one Event, the one of its camp
  const landing = pages.find(({ path }) => path === routes.home);
  if (landing && events(landing.html).length > 1)
    problems.push(`${routes.home}: more than one Event`);
  // a confirmed camp is on its year's page, the one the landing shows on the landing too
  for (const camp of confirmed) {
    for (const shown of camp.rok === main?.rok
      ? [routes.home, routes.year(camp.rok)]
      : [routes.year(camp.rok)]) {
      const page = pages.find(({ path }) => path === shown);
      if (page && !isFilm(page) && events(page.html).length === 0) {
        problems.push(`${page.path}: its camp has confirmed dates, but the page gives no Event`);
      }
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
