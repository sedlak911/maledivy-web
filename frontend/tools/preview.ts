/**
 * The preview of the site (docs/ops/preview.md, ADR 0036): the lab build served under a path of
 * its own, https://sedlak911.github.io/maledivy-web/, instead of at the root of a domain. Astro
 * builds every page exactly as for the domain. Vite puts what it bundles under the preview's path
 * itself (`build.assetsPrefix` in astro.config.ts: `/_astro/`, fonts, images, the preload helper);
 * these functions move the rest once the build is done: the addresses written from the root by hand
 * (lib/routes.ts, `/edges/`, `/textures/`, `/brand/`, `/weather.json`), the absolute addresses of
 * the production domain, which now name the preview, and a noindex on every page. Scripts are never
 * rewritten: the head script keeps its hash, and `leftovers` fails the build on any address a
 * script or a file would still take out of the preview. Without PREVIEW_SITE none of this runs.
 */

export interface Preview {
  /** the path the preview is served under, without its last slash: '/maledivy-web', '' at a root */
  base: string;
  /** the address of the preview, with its last slash */
  site: string;
}

/** The preview PREVIEW_SITE names, or none: unset or empty, the build is the site itself. */
export function previewOf(value: string | undefined): Preview | undefined {
  if (!value) return undefined;
  const url = new URL(value);
  if (!/^https?:$/.test(url.protocol) || url.search || url.hash) {
    throw new Error(`PREVIEW_SITE: ${value} is no http(s) address of a folder`);
  }
  const site = url.href.endsWith('/') ? url.href : `${url.href}/`;
  return { base: new URL(site).pathname.slice(0, -1), site };
}

/** the production origin with its slash, from astro.config.ts `site` */
const originOf = (production: string) => new URL('/', production).href;

type Move = (value: string) => string;

/** an address at the root moves under the preview's path, one of production to the preview */
function mover({ base, site }: Preview, production: string): { url: Move; absolute: Move } {
  const origin = originOf(production);
  const absolute: Move = (value) =>
    value.startsWith(origin) ? site + value.slice(origin.length) : value;
  const moved = (path: string) => base !== '' && (path === base || path.startsWith(`${base}/`));
  const url: Move = (value) =>
    /^\/(?!\/)/.test(value) && !moved(value) ? base + value : absolute(value);
  return { url, absolute };
}

/** attributes that hold one address; any other keeps its value, but an address of production */
const URL_ATTRIBUTE =
  /^(?:href|src|action|formaction|poster|cite|data|xlink:href|background|content|data-[\w-]+)$/i;
const ATTRIBUTE = /(\s)([^\s"'<>/=]+)=(?:"([^"]*)"|'([^']*)')/g;
/** `<meta http-equiv="refresh" content="0; url=/tabor/2027/">` (RedirectPage.astro) */
const REFRESH = /^(\s*\d+\s*;\s*url=)(.*)$/is;
/** url( with or without a quote, as CSS or as an attribute writes it (&quot;) */
const CSS_URL = /(url\(\s*(?:["']|&quot;|&#0*3[49];|&#x0*2[27];)?)(\/[^"')\s&]*)/gi;
const SRCSET_URL = /(^|,)(\s*)([^\s,]+)/g;

const moveCss = (css: string, move: Move) =>
  css.replace(CSS_URL, (_, open: string, path: string) => open + move(path));

function attribute(name: string, value: string, move: { url: Move; absolute: Move }): string {
  const lower = name.toLowerCase();
  if (lower === 'srcset' || lower === 'imagesrcset') {
    // a data URI has commas of its own; leftovers catches what this leaves at the root
    if (value.includes('data:')) return value;
    return value.replace(
      SRCSET_URL,
      (_, comma: string, space: string, url: string) => comma + space + move.url(url),
    );
  }
  if (lower === 'style') return moveCss(value, move.url);
  const refresh = lower === 'content' ? REFRESH.exec(value) : null;
  if (refresh) return refresh[1]! + move.url(refresh[2]!);
  return URL_ATTRIBUTE.test(lower) ? move.url(value) : move.absolute(value);
}

const NOINDEX = '<meta name="robots" content="noindex, nofollow">';
const ROBOTS = /<meta\b[^>]*\bname=["']?robots["']?[^>]*>/gi;

/** a page asks search engines to leave it alone, once, as early in its head as it can */
function noindex(html: string): string {
  if (html.match(ROBOTS)) return html.replace(ROBOTS, NOINDEX);
  const after = /<meta\s+charset=[^>]*>/i.exec(html) ?? /<head\b[^>]*>/i.exec(html);
  if (!after) throw new Error('a page without <head> gets no noindex');
  const at = after.index + after[0].length;
  return html.slice(0, at) + NOINDEX + html.slice(at);
}

const BLOCK = /(<(script|style)\b[^>]*>)([\s\S]*?)(<\/\2\s*>)/gi;

/** A page of the build as the preview serves it. */
export function previewHtml(html: string, preview: Preview, production: string): string {
  const move = mover(preview, production);
  const origin = originOf(production);
  const tags = (text: string) =>
    text.replace(
      ATTRIBUTE,
      (_, space: string, name: string, double: string | undefined, single: string | undefined) => {
        const quote = double === undefined ? "'" : '"';
        return `${space}${name}=${quote}${attribute(name, double ?? single ?? '', move)}${quote}`;
      },
    );
  let out = '';
  let last = 0;
  for (const block of html.matchAll(BLOCK)) {
    const [whole, open = '', kind = '', body = '', close = ''] = block;
    out += tags(html.slice(last, block.index));
    const inside =
      kind.toLowerCase() === 'style'
        ? moveCss(body, move.url)
        : // a data block is no script: the addresses of production in it name the preview
          /type=["']?application\/ld\+json/i.test(open)
          ? body.replaceAll(origin, preview.site)
          : body;
    out += tags(open) + inside + close;
    last = block.index + whole.length;
  }
  return noindex(out + tags(html.slice(last)));
}

/** A stylesheet of the build as the preview serves it. */
export const previewCss = (css: string, preview: Preview, production: string): string =>
  moveCss(css, mover(preview, production).url);

/** The sitemap and the feed: absolute addresses only. */
export const previewXml = (xml: string, preview: Preview, production: string): string =>
  xml.replaceAll(originOf(production), preview.site);

/**
 * Crawlers read robots.txt only at the root of a host, so on GitHub Pages this one says what the
 * preview wants without anyone asking; the noindex of every page is what keeps it out of search.
 */
export const PREVIEW_ROBOTS = 'User-agent: *\nDisallow: /\n';

const escaped = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Every address the preview would still send out of itself: a path from the root to something the
 * build has at its top (`top`), in any text file, scripts included, a link home left at `/`, and an
 * absolute address of production. As `file:line: address`.
 */
export function leftovers(
  files: { path: string; text: string }[],
  top: string[],
  { base }: Preview,
  production: string,
): string[] {
  const origin = originOf(production).slice(0, -1);
  const checks = [new RegExp(`${escaped(origin)}[^\\s"'<>)\\\\]*`, 'g')];
  if (base !== '' && top.length > 0) {
    const names = top.map(escaped).join('|');
    checks.push(
      new RegExp(`(?<![^\\s"'(,=\`])/(?:${names})(?=[/"'?#)\\s,\`]|$)[^"'()\\s,\`<>]*`, 'g'),
      /(?:href|src|action)=["']\/["'#?]/g,
    );
  }
  return files.flatMap(({ path, text }) =>
    text.split('\n').flatMap((line, index) =>
      checks
        .flatMap((check) => [...line.matchAll(check)])
        .sort((a, b) => a.index - b.index)
        .map(([found]) => `${path}:${index + 1}: ${found}`),
    ),
  );
}
