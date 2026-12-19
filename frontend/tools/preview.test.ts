import { describe, expect, it } from 'vitest';
import {
  PREVIEW_ROBOTS,
  leftovers,
  previewCss,
  previewHtml,
  previewOf,
  previewXml,
} from './preview';

const PRODUCTION = 'https://dt-maledivy.cz';
const preview = previewOf('https://sedlak911.github.io/maledivy-web')!;
const HEAD = '<!DOCTYPE html><html lang="cs"><head><meta charset="utf-8"><title>T</title></head>';

/** a page around a body, rewritten for the preview */
const page = (body: string) =>
  previewHtml(`${HEAD}<body>${body}</body></html>`, preview, PRODUCTION);

describe('previewOf', () => {
  it('no PREVIEW_SITE, no preview: the build is the site itself', () => {
    expect(previewOf(undefined)).toBeUndefined();
    expect(previewOf('')).toBeUndefined();
  });

  it('the path of the preview without its last slash, the address with it', () => {
    expect(previewOf('https://sedlak911.github.io/maledivy-web')).toEqual({
      base: '/maledivy-web',
      site: 'https://sedlak911.github.io/maledivy-web/',
    });
    expect(previewOf('https://sedlak911.github.io/maledivy-web/')).toEqual(preview);
    // at the root of a domain of its own nothing moves but the absolute addresses
    expect(previewOf('https://nahled.example/')).toEqual({
      base: '',
      site: 'https://nahled.example/',
    });
  });

  it('refuses what is no http(s) address of a folder', () => {
    expect(() => previewOf('/maledivy-web')).toThrow();
    expect(() => previewOf('ftp://example.com/x/')).toThrow(/PREVIEW_SITE/);
    expect(() => previewOf('https://example.com/x/?a=1')).toThrow(/PREVIEW_SITE/);
  });
});

describe('previewHtml', () => {
  it('moves the addresses written from the root under the preview', () => {
    const html = page(
      '<a href="/">Úvod</a><a href="/#termin">Termín</a><a href="/galerie/tabor-2026/">Album</a>' +
        '<img src="/brand/logo-nav-240.webp" alt=""><form action="/prihlaska/"></form>' +
        '<div class="hero" data-weather-source="/weather.json"></div>' +
        '<div data-album="/galerie/tabor-2026/"></div>',
    );
    expect(html).toContain('<a href="/maledivy-web/">Úvod</a>');
    expect(html).toContain('href="/maledivy-web/#termin"');
    expect(html).toContain('href="/maledivy-web/galerie/tabor-2026/"');
    expect(html).toContain('src="/maledivy-web/brand/logo-nav-240.webp"');
    expect(html).toContain('action="/maledivy-web/prihlaska/"');
    expect(html).toContain('data-weather-source="/maledivy-web/weather.json"');
    expect(html).toContain('data-album="/maledivy-web/galerie/tabor-2026/"');
  });

  it('leaves alone what Vite has moved already, other sites, anchors and relative addresses', () => {
    const body =
      '<script type="module" src="/maledivy-web/_astro/kino.js"></script>' +
      '<a href="https://www.rajce.net/">Rajče</a><a href="//cdn.example/x.js">x</a>' +
      '<a href="#tym">Tým</a><a href="mailto:dtmaledivy@gmail.com">e-mail</a>' +
      '<a href="tel:+420736210687">tel</a><a href="kino/">Kino</a><a href="?a=1">a</a>';
    expect(page(body)).toContain(body);
  });

  it('moves every candidate of a srcset', () => {
    const html = page(
      '<img srcset="/brand/logo-hero-600.avif 600w, /brand/logo-hero-1200.avif 1200w,' +
        '/maledivy-web/_astro/a.webp 2x" alt="">' +
        '<link rel="preload" as="image" imagesrcset="/brand/a.avif 1x, /brand/b.avif 2x">',
    );
    expect(html).toContain(
      'srcset="/maledivy-web/brand/logo-hero-600.avif 600w, /maledivy-web/brand/logo-hero-1200.avif 1200w,/maledivy-web/_astro/a.webp 2x"',
    );
    expect(html).toContain(
      'imagesrcset="/maledivy-web/brand/a.avif 1x, /maledivy-web/brand/b.avif 2x"',
    );
  });

  it('a redirect page sends the visitor to the preview, not to the root', () => {
    // RedirectPage.astro: /tabor/ → the year of the coming camp
    const html = previewHtml(
      '<!doctype html><html lang="cs"><head><meta charset="utf-8">' +
        '<meta http-equiv="refresh" content="0; url=/tabor/2027/"><meta name="robots" content="noindex">' +
        '<link rel="canonical" href="https://dt-maledivy.cz/tabor/2027/"></head>' +
        '<body><a href="/tabor/2027/">Tábor</a></body></html>',
      preview,
      PRODUCTION,
    );
    expect(html).toContain('content="0; url=/maledivy-web/tabor/2027/"');
    expect(html).toContain('href="https://sedlak911.github.io/maledivy-web/tabor/2027/"');
    expect(html).toContain('<a href="/maledivy-web/tabor/2027/">');
  });

  it('points the absolute addresses of production at the preview, in meta tags and data blocks', () => {
    const html = previewHtml(
      `${HEAD.replace('</head>', '')}<meta property="og:image" content="https://dt-maledivy.cz/brand/og.jpg">` +
        '<meta name="description" content="Tábor na Borači / léto">' +
        '<script type="application/ld+json">{"url":"https://dt-maledivy.cz/","item":"https://dt-maledivy.cz/galerie/"}</script>' +
        '</head><body></body></html>',
      preview,
      PRODUCTION,
    );
    expect(html).toContain('content="https://sedlak911.github.io/maledivy-web/brand/og.jpg"');
    expect(html).toContain(
      '{"url":"https://sedlak911.github.io/maledivy-web/","item":"https://sedlak911.github.io/maledivy-web/galerie/"}',
    );
    expect(html).toContain('content="Tábor na Borači / léto"');
    expect(html).not.toContain('dt-maledivy.cz');
  });

  it('never touches a script, so the hash of the head script still holds', () => {
    const head = '(()=>{const a="/",b=`/galerie/`;l.referrer.startsWith(location.origin+"/")})();';
    const html = page(`<script>${head}</script>`);
    expect(html).toContain(`<script>${head}</script>`);
  });

  it('moves url() in a style element and in a style attribute', () => {
    const html = page(
      '<style>.a{background:url(/textures/grain-1024.webp)}.b{mask:url("/edges/torn-top-1.svg")}</style>' +
        '<div style="background-image:url(&quot;/edges/tape-1.svg&quot;)"></div>' +
        '<div style="mask:url(&quot;data:image/svg+xml,%3Csvg/%3E&quot;)"></div>',
    );
    expect(html).toContain('url(/maledivy-web/textures/grain-1024.webp)');
    expect(html).toContain('url("/maledivy-web/edges/torn-top-1.svg")');
    expect(html).toContain('url(&quot;/maledivy-web/edges/tape-1.svg&quot;)');
    expect(html).toContain('url(&quot;data:image/svg+xml,%3Csvg/%3E&quot;)');
  });

  it('every page asks search engines to leave it alone, once', () => {
    const fresh = page('');
    expect(fresh).toContain(
      '<meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><title>',
    );
    const redirect = previewHtml(
      '<html><head><meta charset="utf-8"><meta name="robots" content="noindex"></head></html>',
      preview,
      PRODUCTION,
    );
    expect(redirect.match(/name="robots"/g)).toHaveLength(1);
    expect(redirect).toContain('<meta name="robots" content="noindex, nofollow">');
    // a page with no charset still gets it, first thing in its head
    expect(
      previewHtml('<html><head><title>x</title></head></html>', preview, PRODUCTION),
    ).toContain('<head><meta name="robots" content="noindex, nofollow"><title>');
  });

  it('a page without a head is no page to publish', () => {
    expect(() => previewHtml('<p>x</p>', preview, PRODUCTION)).toThrow(/head/);
  });

  it('at the root of a domain only the absolute addresses move', () => {
    const root = previewOf('https://nahled.example/')!;
    const html = previewHtml(
      `${HEAD}<body><a href="/galerie/">G</a><link rel="canonical" href="https://dt-maledivy.cz/galerie/"></body></html>`,
      root,
      PRODUCTION,
    );
    expect(html).toContain('<a href="/galerie/">');
    expect(html).toContain('href="https://nahled.example/galerie/"');
  });
});

describe('previewCss', () => {
  it('moves the files of public/ and leaves the rest', () => {
    const css =
      '.a{background:url(/edges/flute.svg)}.b{background:url( "/textures/cardboard-1024.avif" )}' +
      ".c{mask:url('/brand/logo-flat.svg')}" +
      '@font-face{src:url(/maledivy-web/_astro/fonts/a.woff2)}.d{background:url(data:image/png;base64,/9j/4A)}' +
      '.e{background:url(//cdn.example/x.png)}.f{background:url(paper.png)}';
    expect(previewCss(css, preview, PRODUCTION)).toBe(
      '.a{background:url(/maledivy-web/edges/flute.svg)}.b{background:url( "/maledivy-web/textures/cardboard-1024.avif" )}' +
        ".c{mask:url('/maledivy-web/brand/logo-flat.svg')}" +
        '@font-face{src:url(/maledivy-web/_astro/fonts/a.woff2)}.d{background:url(data:image/png;base64,/9j/4A)}' +
        '.e{background:url(//cdn.example/x.png)}.f{background:url(paper.png)}',
    );
  });
});

describe('previewXml', () => {
  it('the sitemap and the feed name the preview', () => {
    const xml =
      '<rss><channel><link>https://dt-maledivy.cz/aktuality/</link>' +
      '<item><guid>https://dt-maledivy.cz/aktuality/kokosy/</guid></item></channel></rss>';
    expect(previewXml(xml, preview, PRODUCTION)).toBe(
      '<rss><channel><link>https://sedlak911.github.io/maledivy-web/aktuality/</link>' +
        '<item><guid>https://sedlak911.github.io/maledivy-web/aktuality/kokosy/</guid></item></channel></rss>',
    );
  });
});

describe('PREVIEW_ROBOTS', () => {
  it('lets no crawler in and names no sitemap of production', () => {
    expect(PREVIEW_ROBOTS).toMatch(/^User-agent: \*$/m);
    expect(PREVIEW_ROBOTS).toMatch(/^Disallow: \/$/m);
    expect(PREVIEW_ROBOTS).not.toContain('dt-maledivy.cz');
  });
});

describe('leftovers', () => {
  const top = ['_astro', 'brand', 'edges', 'favicon.svg', 'galerie', 'index.html', 'weather.json'];
  const check = (path: string, text: string) =>
    leftovers([{ path, text }], top, preview, PRODUCTION);

  it('names the file, the line and the address that would lead out of the preview', () => {
    expect(check('_astro/kino.js', 'let a=1;\nlocation.replace(`/galerie/tabor-2026/`)')).toEqual([
      '_astro/kino.js:2: /galerie/tabor-2026/',
    ]);
    expect(check('_astro/a.css', '.a{mask:url(/edges/tape-1.svg)}')).toEqual([
      '_astro/a.css:1: /edges/tape-1.svg',
    ]);
    expect(check('index.html', '<link rel="icon" href="/favicon.svg">')).toEqual([
      'index.html:1: /favicon.svg',
    ]);
    expect(check('_astro/d.js', 'var o=`/_astro/debug.css`')).toEqual([
      '_astro/d.js:1: /_astro/debug.css',
    ]);
  });

  it('a link home left at the root', () => {
    expect(check('404.html', '<a href="/">Domů</a><a href="/#termin">T</a>')).toEqual([
      '404.html:1: href="/"',
      '404.html:1: href="/#',
    ]);
  });

  it('an absolute address of production left in a page', () => {
    expect(
      check('o-nas/index.html', '<link rel="canonical" href="https://dt-maledivy.cz/o-nas/">'),
    ).toEqual(['o-nas/index.html:1: https://dt-maledivy.cz/o-nas/']);
  });

  it('what only looks like a path is no leftover', () => {
    const text =
      'a="/><path d=\'M0 0\'/>";b=c.replace(/"/g,"");d=location.origin+"/";' +
      'e=`/galeriex/`;f="/maledivy-web/galerie/";g="data:image/jpeg;base64,/9j/4A";' +
      '<a href="https://sedlak911.github.io/maledivy-web/galerie/">';
    expect(check('_astro/film.js', text)).toEqual([]);
  });

  it('at the root of a domain every path is where it belongs', () => {
    const root = previewOf('https://nahled.example/')!;
    expect(
      leftovers([{ path: 'index.html', text: '<a href="/galerie/">' }], top, root, PRODUCTION),
    ).toEqual([]);
  });
});
