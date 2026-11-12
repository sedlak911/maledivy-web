import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import {
  checkBuiltImages,
  checkBuiltSite,
  checkPageHeads,
  devTraces,
  metadataKinds,
  redirectsPage,
  themeTraces,
  unusedFonts,
} from './site-check';

const page = (path: string, html: string) => ({ path, html });
const nothingElse = () => false;

describe('checkBuiltSite: what must never reach a visitor', () => {
  it('finds an unconfirmed text by its mark, whatever its note says (code review S4)', () => {
    const found = checkBuiltSite(
      [page('/', '<p class="note draft-note" data-draft>Cokoli</p>')],
      nothingElse,
    );
    expect(found).toEqual(['/: unconfirmed text']);
  });

  it('a text that only talks about the mark is no draft', () => {
    expect(checkBuiltSite([page('/', '<p>data-draft is an attribute</p>')], nothingElse)).toEqual(
      [],
    );
  });

  it('finds a sample picture', () => {
    const found = checkBuiltSite(
      [page('/', '<img src="/_astro/sample-drone.abc.jpg" alt="x">')],
      () => true,
    );
    expect(found).toEqual(['/: sample picture']);
  });

  it('finds the sample theme', () => {
    const found = checkBuiltSite([page('/', '<div data-theme-sample>x</div>')], nothingElse);
    expect(found).toEqual(['/: sample theme']);
  });

  it('finds a link into the lab', () => {
    const found = checkBuiltSite([page('/', '<a href="/lab/paper/">x</a>')], nothingElse);
    expect(found).toContain('/: link into the lab');
  });

  it('finds a link to a page that was not built', () => {
    const pages = [
      page('/', '<a href="/kontakt/">x</a><a href="/clanky/">y</a>'),
      page('/clanky/', ''),
    ];
    expect(checkBuiltSite(pages, nothingElse)).toEqual(['/: dead link /kontakt/']);
  });

  it('finds an anchor to nothing, on the same page and on another', () => {
    const pages = [
      page(
        '/',
        '<a href="#den">x</a><a href="/kontakt/#mapa">y</a><section id="o-tabore"></section>',
      ),
      page('/kontakt/', '<a href="/#o-tabore">z</a>'),
    ];
    expect(checkBuiltSite(pages, nothingElse)).toEqual([
      '/: dead anchor /#den',
      '/: dead anchor /kontakt/#mapa',
    ]);
  });

  it('a file on disk is a target, and the outside world is none of its business', () => {
    const html =
      '<a href="/rss.xml">x</a><a href="https://example.org/a">y</a>' +
      '<a href="tel:+420">z</a><a href="mailto:a@b.cz">e</a><link href="/_astro/a.css">';
    const onDisk = (path: string) => path === '/rss.xml' || path === '/_astro/a.css';
    expect(checkBuiltSite([page('/', html)], onDisk)).toEqual([]);
  });

  it('a file that is not there is reported too', () => {
    expect(checkBuiltSite([page('/', '<a href="/rss.xml">x</a>')], nothingElse)).toEqual([
      '/: dead link /rss.xml',
    ]);
  });

  it('a clean site passes', () => {
    const pages = [page('/', '<a href="/#a">x</a><i id="a"></i>')];
    expect(checkBuiltSite(pages, nothingElse)).toEqual([]);
  });
});

describe('checkBuiltImages: what a photo must not carry to a visitor', () => {
  const image = (path: string, hash: string, metadata: string[] = []) => ({
    path,
    hash,
    metadata,
  });

  it('passes a clean image', () => {
    expect(checkBuiltImages([image('/_astro/a.webp', 'small')], new Set(['big']))).toEqual([]);
  });

  it('flags an image that keeps its EXIF: a phone writes where the child was', () => {
    expect(checkBuiltImages([image('/_astro/a.jpg', 'small', ['EXIF'])], new Set())).toEqual([
      '/_astro/a.jpg: keeps its EXIF',
    ]);
  });

  it('names every kind of metadata an image keeps', () => {
    expect(checkBuiltImages([image('/_astro/a.jpg', 'small', ['XMP', 'IPTC'])], new Set())).toEqual(
      ['/_astro/a.jpg: keeps its XMP', '/_astro/a.jpg: keeps its IPTC'],
    );
  });

  it('an image that keeps XMP or IPTC stops the build, an ICC profile does not', async () => {
    const base = () => sharp({ create: { width: 8, height: 8, channels: 3, background: '#fff' } });
    const xmp = await base()
      .withXmp('<x:xmpmeta xmlns:x="adobe:ns:meta/"><creator>Jana Nováková</creator></x:xmpmeta>')
      .jpeg()
      .toBuffer();
    const icc = await base().withIccProfile('srgb').jpeg().toBuffer();
    const plain = await base().jpeg().toBuffer();
    const kinds = async (buffer: Buffer) => metadataKinds(await sharp(buffer).metadata());
    expect(await kinds(xmp)).toEqual(['XMP']);
    expect((await sharp(icc).metadata()).icc).toBeDefined();
    expect(await kinds(icc)).toEqual([]);
    expect(await kinds(plain)).toEqual([]);
    expect(metadataKinds({ exif: Buffer.from('x'), iptc: Buffer.from('x') } as never)).toEqual([
      'EXIF',
      'IPTC',
    ]);
    expect(metadataKinds({ tifftagPhotoshop: Buffer.from('x') } as never)).toEqual(['Photoshop']);
  });

  it('flags a copy of an original', () => {
    expect(checkBuiltImages([image('/_astro/a.jpg', 'big')], new Set(['big']))).toEqual([
      '/_astro/a.jpg: a copy of an original from media/',
    ]);
  });
});

describe('checkPageHeads: what a shared link and a search engine read', () => {
  const SITE = 'https://dt-maledivy.cz';
  const head = (path: string, title = path, extra = '') => ({
    path,
    html: `<title>${title}</title><meta name="description" content="x">
      <link rel="canonical" href="${SITE}${path}">
      <meta property="og:image" content="${SITE}/brand/og.jpg">${extra}`,
  });
  const NOINDEX = '<meta name="robots" content="noindex, nofollow">';

  it('passes a clean page', () => {
    expect(checkPageHeads([head('/kontakt/')], SITE, ['/kontakt/'])).toEqual([]);
  });

  it('a redirect page asks for noindex and a canonical address of its target', () => {
    const redirect = (canonical: string, robots = '<meta name="robots" content="noindex">') => ({
      path: '/tabor/',
      html: `<meta http-equiv="refresh" content="0; url=/tabor/2027/">${robots}<link rel="canonical" href="${canonical}"><title>Tábor 2027</title>`,
    });
    expect(checkPageHeads([redirect(`${SITE}/tabor/2027/`)], SITE, [])).toEqual([]);
    expect(checkPageHeads([redirect(`${SITE}/tabor/`)], SITE, [])).toEqual([
      '/tabor/: a redirect whose canonical address is not its target',
    ]);
    expect(checkPageHeads([redirect(`${SITE}/tabor/2027/`, '')], SITE, [])).toEqual([
      '/tabor/: neither in the sitemap nor noindex',
    ]);
  });

  it('flags a page without a canonical address', () => {
    const page = { path: '/a/', html: head('/a/').html.replace(/<link[^>]*>/, '') };
    expect(checkPageHeads([page], SITE, ['/a/'])).toEqual(['/a/: no canonical address']);
  });

  it('flags a canonical address of another page', () => {
    const page = { path: '/a/', html: head('/b/', '/a/').html };
    expect(checkPageHeads([page], SITE, ['/a/'])).toEqual([
      '/a/: canonical address of another page',
    ]);
  });

  it('flags a page without an absolute og:image', () => {
    const page = { path: '/a/', html: head('/a/').html.replace(`${SITE}/brand`, '/brand') };
    expect(checkPageHeads([page], SITE, ['/a/'])).toEqual(['/a/: no absolute og:image']);
  });

  it('flags two pages with one title', () => {
    const pages = [head('/a/', 'Stejný'), head('/b/', 'Stejný')];
    expect(checkPageHeads(pages, SITE, ['/a/', '/b/'])).toEqual(['/b/: the same title as /a/']);
  });

  it('flags a page without a description', () => {
    const page = {
      path: '/a/',
      html: head('/a/').html.replace(/<meta name="description"[^>]*>/, ''),
    };
    expect(checkPageHeads([page], SITE, ['/a/'])).toEqual(['/a/: no description']);
  });

  it('flags a page in the sitemap with noindex', () => {
    expect(checkPageHeads([head('/a/', '/a/', NOINDEX)], SITE, ['/a/'])).toEqual([
      '/a/: in the sitemap with noindex',
    ]);
  });

  it('flags a page neither in the sitemap nor noindex', () => {
    expect(checkPageHeads([head('/a/')], SITE, [])).toEqual([
      '/a/: neither in the sitemap nor noindex',
    ]);
  });

  it('asks nothing of the 404 but noindex', () => {
    expect(checkPageHeads([{ path: '/404', html: NOINDEX }], SITE, [])).toEqual([]);
    expect(checkPageHeads([{ path: '/404/', html: '<title>x</title>' }], SITE, [])).toEqual([
      '/404/: neither in the sitemap nor noindex',
    ]);
  });
});

describe('redirectsPage', () => {
  const map = '# comment\n"/o-nas/"   "/#o-tabore";\n"/old/"   "/nikde/";\n';

  it('flags a redirect to a page or anchor that is not there', () => {
    const found = checkBuiltSite([page('/', ''), redirectsPage(map)], nothingElse);
    expect(found).toEqual([
      'ops/redirects.map: dead anchor /#o-tabore',
      'ops/redirects.map: dead link /nikde/',
    ]);
  });

  it('passes a redirect to what is there', () => {
    const pages = [page('/', '<i id="o-tabore"></i>'), page('/nikde/', '')];
    expect(checkBuiltSite([...pages, redirectsPage(map)], nothingElse)).toEqual([]);
  });
});

describe('devTraces: the dev panel stays on the dev server', () => {
  it('a build that carries the dev panel fails', () => {
    expect(devTraces([{ path: '_astro/a.js', text: 'x="dev-scene";' }])).toEqual([
      '_astro/a.js: carries the dev panel',
    ]);
    expect(devTraces([{ path: 'index.html', text: '<p>maledivy</p>' }])).toEqual([]);
  });
});

describe('unusedFonts: no font goes out that no page asks for', () => {
  it('a font file nothing names fails the build', () => {
    const files = [{ path: '_astro/Layout.css', text: 'src:url(/_astro/fonts/a1.woff2)' }];
    expect(unusedFonts(['_astro/fonts/a1.woff2', '_astro/fonts/b2.woff2'], files)).toEqual([
      '_astro/fonts/b2.woff2: a font no page asks for',
    ]);
    expect(unusedFonts(['_astro/fonts/a1.woff2'], files)).toEqual([]);
  });
});

describe('themeTraces: a theme in draft stays hidden', () => {
  const files = [{ path: '_astro/Layout.css', text: '--font-theme:"Pirata One"' }];

  it("the name of a draft theme's font in the build fails it", () => {
    expect(themeTraces(files, { rok: 2027, draft: true, font: 'Pirata One' })).toEqual([
      '_astro/Layout.css: names Pirata One, the font of a theme still in draft',
    ]);
  });

  it('a confirmed theme or one without a font has nothing to hide', () => {
    expect(themeTraces(files, { rok: 2027, draft: false, font: 'Pirata One' })).toEqual([]);
    expect(themeTraces(files, { rok: 2027, draft: true })).toEqual([]);
  });
});
