import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import cs from '../src/i18n/cs.json';
import { HTML_BUDGET } from './lib/budget';
import { fill } from '../src/lib/format';
import { pageTitle } from '../src/lib/title';
import {
  checkBuiltImages,
  checkBuiltSite,
  checkEvents,
  checkInlineScripts,
  checkPageHeads,
  checkPageWeight,
  checkScriptPolicy,
  devTraces,
  headSecrets,
  metadataKinds,
  redirectsPage,
  missingFonts,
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
    expect(checkBuiltSite([page('/', '<span data-ukazka>x</span>')], nothingElse)).toEqual([
      '/: made-up value',
    ]);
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

  // the applications of the past years lie in WordPress, and it goes with the switch of the domain
  it('finds a link to a file of the old site', () => {
    const old = 'https://dt-maledivy.cz/wp-content/uploads/2027/01/prihlaska.pdf';
    const found = (href: string) =>
      checkBuiltSite([page('/', `<a href="${href}">x</a>`)], nothingElse);
    expect(found(old)).toEqual([
      `/: file of the old site ${old}, it belongs into public/dokumenty/`,
    ]);
    for (const href of [
      old.replace('https:', 'http:'),
      old.replace('https:', ''),
      old.replace('//', '//www.'),
      '/wp-content/uploads/2027/01/prihlaska.pdf',
    ])
      expect(found(href), href).toEqual([expect.stringContaining('file of the old site')]);
    // the site's own address and another site that runs on WordPress are no business of this check
    for (const href of ['https://dt-maledivy.cz/', 'https://example.com/wp-content/x.pdf'])
      expect(found(href), href).toEqual([]);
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
  const NOINDEX = '<meta name="robots" content="noindex, nofollow">';
  const ORGANISER = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE}/#spolek`,
  };
  const trail = (...steps: [name: string, path: string][]) => ({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [['Úvod', '/'], ...steps].map(([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: `${SITE}${path}`,
    })),
  });
  const block = (data: unknown) =>
    `<script type="application/ld+json">${JSON.stringify(data)}</script>`;
  const YEAR = /^\/tabor\/\d+\/$/;
  interface Head {
    name?: string;
    title?: string;
    description?: string;
    blocks?: string[];
    body?: string;
    extra?: string;
  }
  /**
   * A page as the build gives it, clean: its name in the title, the H1 and the last step of its
   * trail; the landing and a year's page give the organiser.
   */
  const head = (
    path: string,
    {
      name = `Stránka ${path}`,
      title = `${name} — DT Maledivy`,
      description = `${name}: co na ní rodiče najdou o dětském táboře Maledivy v Borači u Doubravníku.`,
      blocks = [
        block(
          path === '/'
            ? [ORGANISER]
            : YEAR.test(path)
              ? [ORGANISER, trail([name, path])]
              : [trail([name, path])],
        ),
      ],
      body = `<h1>${name}</h1>`,
      extra = '',
    }: Head = {},
  ) => ({
    path,
    html: `<title>${title}</title><meta name="description" content="${description}">
      <link rel="canonical" href="${SITE}${path}">
      <meta property="og:image" content="${SITE}/brand/og.jpg">${extra}${blocks.join('')}${body}`,
  });

  it('passes a clean page', () => {
    expect(checkPageHeads([head('/kontakt/')], SITE, ['/kontakt/'])).toEqual([]);
    expect(checkPageHeads([head('/')], SITE, ['/'])).toEqual([]);
    expect(checkPageHeads([head('/tabor/2027/')], SITE, ['/tabor/2027/'])).toEqual([]);
  });

  it('a redirect page asks for noindex and a canonical address of its target', () => {
    const redirect = (canonical: string, robots = '<meta name="robots" content="noindex">') => ({
      path: '/tabor/',
      html: `<meta http-equiv="refresh" content="0; url=/tabor/2027/">${robots}<link rel="canonical" href="${canonical}"><title>Tábor 2027 — DT Maledivy</title>`,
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
    const page = { path: '/a/', html: head('/b/').html };
    expect(checkPageHeads([page], SITE, ['/a/'])).toEqual([
      '/a/: canonical address of another page',
    ]);
  });

  it('flags a page without an absolute og:image', () => {
    const page = { path: '/a/', html: head('/a/').html.replace(`${SITE}/brand`, '/brand') };
    expect(checkPageHeads([page], SITE, ['/a/'])).toEqual(['/a/: no absolute og:image']);
  });

  it('flags two pages with one title', () => {
    const same = { title: 'Stejný — DT Maledivy' };
    const pages = [head('/a/', same), head('/b/', same)];
    expect(checkPageHeads(pages, SITE, ['/a/', '/b/'])).toEqual(['/b/: the same title as /a/']);
  });

  it('flags a page without a description', () => {
    const page = {
      path: '/a/',
      html: head('/a/').html.replace(/<meta name="description"[^>]*>/, ''),
    };
    expect(checkPageHeads([page], SITE, ['/a/'])).toEqual(['/a/: no description']);
    expect(checkPageHeads([head('/a/', { description: ' ' })], SITE, ['/a/'])).toEqual([
      '/a/: no description',
    ]);
  });

  it('flags a page in the sitemap with noindex', () => {
    expect(checkPageHeads([head('/a/', { extra: NOINDEX, blocks: [] })], SITE, ['/a/'])).toEqual([
      '/a/: in the sitemap with noindex',
    ]);
  });

  it('flags a page neither in the sitemap nor noindex', () => {
    expect(checkPageHeads([head('/a/')], SITE, [])).toEqual([
      '/a/: neither in the sitemap nor noindex',
    ]);
  });

  it('asks nothing of the 404 but noindex and a title that names the site', () => {
    const notFound = '<title>Tady ostrov není — DT Maledivy</title>';
    expect(checkPageHeads([{ path: '/404', html: NOINDEX + notFound }], SITE, [])).toEqual([]);
    expect(checkPageHeads([{ path: '/404/', html: notFound }], SITE, [])).toEqual([
      '/404/: neither in the sitemap nor noindex',
    ]);
    expect(checkPageHeads([{ path: '/404/', html: NOINDEX }], SITE, [])).toEqual([
      '/404/: no title',
    ]);
  });

  it('every title ends with the site name, once (plan 6A, decision 5)', () => {
    const titled = (title: string) => checkPageHeads([head('/a/', { title })], SITE, ['/a/']);
    expect(titled('Kontakty')).toEqual([
      '/a/: the title does not end with the site name once: Kontakty',
    ]);
    expect(titled('DT Maledivy — Kontakty — DT Maledivy')).toEqual([
      '/a/: the title does not end with the site name once: DT Maledivy — Kontakty — DT Maledivy',
    ]);
    const page = { path: '/a/', html: head('/a/').html.replace(/<title>[^<]*<\/title>/, '') };
    expect(checkPageHeads([page], SITE, ['/a/'])).toEqual(['/a/: no title']);
  });

  it('a fixed page has a title of at most 60 characters, the site name included', () => {
    const named = (letters: number) =>
      checkPageHeads([head('/a/', { name: 'x'.repeat(letters - 14) })], SITE, ['/a/']);
    expect(named(60)).toEqual([]);
    expect(named(61)).toEqual([
      `/a/: a title of 61 characters, over 60: ${'x'.repeat(47)} — DT Maledivy`,
    ]);
  });

  it('the year title stays within 60 characters (code review Z66)', () => {
    // the year's page names its camp in the title (pages/tabor/[rok].astro): a longer name of the
    // camp must stop the build, not go out
    const year = (nazev: string) =>
      head('/tabor/2028/', {
        name: nazev,
        title: pageTitle(fill(cs.pages.tabor.nazev, { nazev, od: 6, do: 16 })),
      });
    expect(checkPageHeads([year('Letní tábor 2028')], SITE, ['/tabor/2028/'])).toEqual([]);
    expect(
      checkPageHeads([year('Letní tábor 2028 na ostrově v Borači')], SITE, ['/tabor/2028/']),
    ).toEqual([
      '/tabor/2028/: a title of 68 characters, over 60: Letní tábor 2028 na ostrově v Borači pro děti 6–16 let — DT Maledivy',
    ]);
  });

  it('a fixed page has a description of 70 to 160 characters, an entity counted as its letter', () => {
    const described = (description: string) =>
      checkPageHeads([head('/a/', { description })], SITE, ['/a/']);
    expect(described('x'.repeat(70))).toEqual([]);
    expect(described(`&quot;${'x'.repeat(158)}&quot;`)).toEqual([]);
    expect(described('x'.repeat(69))).toEqual([
      `/a/: a description of 69 characters, not 70 to 160: ${'x'.repeat(69)}`,
    ]);
    expect(described('x'.repeat(161))).toEqual([
      `/a/: a description of 161 characters, not 70 to 160: ${'x'.repeat(161)}`,
    ]);
  });

  it('an article keeps its own words, but no description is over 160', () => {
    // an article's head is its title and the start of its text (pages/aktuality/[slug].astro)
    const article = (description: string) =>
      checkPageHeads(
        [
          head('/aktuality/kokosy/', {
            name: 'Kokosy, tábornické zkoušky správného zálesáka a jak je trénujeme',
            description,
          }),
        ],
        SITE,
        ['/aktuality/kokosy/'],
      );
    expect(article('Co jsou to kokosy?')).toEqual([]);
    expect(article('x'.repeat(161))).toEqual([
      `/aktuality/kokosy/: a description of 161 characters, over 160: ${'x'.repeat(161)}`,
    ]);
  });

  it('the leftovers are looked for on the 404 and on a page with noindex too (Z76)', () => {
    const notFound = (title: string) => ({
      path: '/404/',
      html: `${NOINDEX}<title>${title}</title>`,
    });
    expect(checkPageHeads([notFound('Nic tu není — DT Maledivy')], SITE, [])).toEqual([]);
    expect(checkPageHeads([notFound('undefined — DT Maledivy')], SITE, [])).toEqual([
      '/404/: the title shows a missing value: undefined — DT Maledivy',
    ]);
    const hidden = head('/skryta/', {
      title: 'Skrytá  stránka — DT Maledivy',
      extra: NOINDEX,
      blocks: [],
    });
    expect(checkPageHeads([hidden], SITE, [])).toEqual([
      '/skryta/: the title shows a double space: Skrytá  stránka — DT Maledivy',
    ]);
  });

  it('no title or description shows a placeholder or a missing value', () => {
    const found = (text: Head) => checkPageHeads([head('/a/', text)], SITE, ['/a/']);
    const long =
      'na táboře v Borači u Doubravníku, kde děti spí ve stanech a hrají celotáborovou hru';
    expect(found({ title: 'Tábor undefined — DT Maledivy' })).toEqual([
      '/a/: the title shows a missing value: Tábor undefined — DT Maledivy',
    ]);
    expect(found({ description: `Cena NaN Kč ${long}` })).toEqual([
      `/a/: the description shows a missing value: Cena NaN Kč ${long}`,
    ]);
    expect(found({ description: `Tábor {rok} ${long}` })).toEqual([
      `/a/: the description shows a placeholder: Tábor {rok} ${long}`,
    ]);
    expect(found({ title: 'Tábor [rok] — DT Maledivy' })).toEqual([
      '/a/: the title shows a placeholder: Tábor [rok] — DT Maledivy',
    ]);
    expect(found({ description: `Tábor  ${long}` })).toEqual([
      `/a/: the description shows a double space: Tábor  ${long}`,
    ]);
    // escaped twice: after one decoding an entity is left
    expect(found({ description: `Tábor &amp;amp; spol. ${long}` })).toEqual([
      `/a/: the description shows an entity escaped twice: Tábor &amp; spol. ${long}`,
    ]);
    // a no-break space of czech-typography is a space to a reader, not a double one
    expect(found({ title: 'O\u00a0nás — DT Maledivy', name: 'O nás' })).toEqual([]);
  });

  it('titles and descriptions differ from page to page', () => {
    const description = 'x'.repeat(80);
    const pages = [head('/a/', { description }), head('/b/', { description })];
    expect(checkPageHeads(pages, SITE, ['/a/', '/b/'])).toEqual([
      '/b/: the same description as /a/',
    ]);
  });

  it('a page has at most one data block, and it is JSON for schema.org', () => {
    const blocks = (...blocks: string[]) => checkPageHeads([head('/', { blocks })], SITE, ['/']);
    expect(blocks(block([ORGANISER]), block([ORGANISER]))).toEqual(['/: 2 data blocks']);
    expect(blocks('<script type="application/ld+json">[{"@type":</script>')).toContainEqual(
      expect.stringMatching(/^\/: a data block that is no JSON: /),
    );
    expect(blocks(block(ORGANISER))).toContain('/: a data block that is not a list of items');
    expect(blocks(block([]))).toContain('/: a data block that is not a list of items');
    const bare = { '@type': 'Organization', '@id': ORGANISER['@id'] };
    expect(blocks(block([bare]))).toEqual(['/: Organization without its @context']);
  });

  it('a page search engines leave alone carries no data', () => {
    expect(checkPageHeads([head('/a/', { extra: NOINDEX })], SITE, [])).toEqual([
      '/a/: data on a page not to index',
    ]);
  });

  it('the landing and a year page give the organiser, an Event points to the one on its page', () => {
    const EVENT = {
      '@context': 'https://schema.org',
      '@type': 'Event',
      organizer: { '@id': `${SITE}/#spolek` },
    };
    const landing = (...items: object[]) =>
      checkPageHeads([head('/', { blocks: [block(items)] })], SITE, ['/']);
    expect(landing(ORGANISER, EVENT)).toEqual([]);
    expect(landing(EVENT)).toEqual([
      '/: the organiser is not on the page',
      '/: an Event whose organiser is not on the page',
    ]);
    expect(landing(ORGANISER, { ...EVENT, organizer: { '@id': `${SITE}/#jiny` } })).toEqual([
      '/: an Event whose organiser is not on the page',
    ]);
    const year = head('/tabor/2027/', {
      blocks: [block([trail(['Stránka /tabor/2027/', '/tabor/2027/'])])],
    });
    expect(checkPageHeads([year], SITE, ['/tabor/2027/'])).toEqual([
      '/tabor/2027/: the organiser is not on the page',
    ]);
    // the year's film shows no address, no phone and no camp, so its page names none (ADR 0054)
    const film = { ...year, html: `${year.html}<p class="film__title">x</p>` };
    expect(checkPageHeads([film], SITE, ['/tabor/2027/'])).toEqual([]);
  });

  it('every indexed subpage has one breadcrumb trail, the landing none', () => {
    const trails = (path: string, items: object[]) =>
      checkPageHeads([head(path, { blocks: [block(items)] })], SITE, [path]);
    expect(trails('/a/', [])).toContain('/a/: 0 breadcrumb trails, not one');
    expect(trails('/a/', [trail(['Stránka /a/', '/a/']), trail(['Stránka /a/', '/a/'])])).toEqual([
      '/a/: 2 breadcrumb trails, not one',
    ]);
    expect(trails('/', [ORGANISER, trail()])).toEqual(['/: a breadcrumb trail on the landing']);
  });

  it('the trail starts at Úvod, numbers its steps and leads through pages to be found', () => {
    const at = (path: string, items: object[], sitemap = [path]) =>
      checkPageHeads([head(path, { name: 'Kokosy', blocks: [block(items)] })], SITE, sitemap);
    const own = trail(['Kokosy', '/a/']);
    const steps = own.itemListElement;
    expect(
      at('/a/', [{ ...own, itemListElement: [{ ...steps[0]!, name: 'Domů' }, steps[1]] }]),
    ).toEqual(['/a/: the trail starts at Domů https://dt-maledivy.cz/, not at Úvod']);
    expect(
      at('/a/', [{ ...own, itemListElement: [steps[0], { ...steps[1]!, position: 3 }] }]),
    ).toEqual(['/a/: Kokosy at position 3']);
    const article = trail(['Aktuality', '/aktuality/'], ['Kokosy', '/aktuality/kokosy/']);
    expect(at('/aktuality/kokosy/', [article])).toEqual([
      '/aktuality/kokosy/: a step to https://dt-maledivy.cz/aktuality/, no page in the sitemap',
    ]);
    expect(at('/aktuality/kokosy/', [article], ['/aktuality/kokosy/', '/aktuality/'])).toEqual([]);
  });

  it('the trail ends at the canonical address and names the page as its H1 does', () => {
    const page = (name: string, path: string, body?: string) =>
      checkPageHeads(
        [
          head('/a/', {
            name: 'O nás',
            blocks: [block([trail([name, path])])],
            ...(body && { body }),
          }),
        ],
        SITE,
        ['/a/'],
      );
    expect(page('O nás', '/b/')).toEqual([
      '/a/: the trail ends at https://dt-maledivy.cz/b/, not at its canonical address https://dt-maledivy.cz/a/',
    ]);
    expect(page('Tým', '/a/')).toEqual(['/a/: the trail names the page Tým, its H1 O nás']);
    // the H1 as a reader sees it: no tags, no-break spaces as spaces, entities decoded
    expect(
      page('O nás & tým', '/a/', '<h1 class="t">O&nbsp;<span>nás</span>\n &amp; tým</h1>'),
    ).toEqual([]);
  });

  it('a description promises a day, a nurse, a letter or downloads only where its page shows one', () => {
    // plan 6B, decision 3: the clauses that hang on a part of their page
    const promise = (path: string, description: string, body: string) =>
      checkPageHeads([head(path, { description, body: `<h1>Stránka ${path}</h1>${body}` })], SITE, [
        path,
      ]);
    const about =
      'Kdo tábor Maledivy pořádá a vede: spolek, hlavní vedoucí, zdravotnice a tým vedoucích.';
    expect(promise('/o-nas/', about, '<h3>Zdravotnice</h3>')).toEqual([]);
    expect(promise('/o-nas/', about, '')).toEqual([
      `/o-nas/: the description promises the nurse, which the page does not show: ${about}`,
    ]);
    const day = `${about} A jak vypadá jeden den.`;
    expect(
      promise('/o-nas/', day, '<h3>Zdravotnice</h3><section class="day" id="den"></section>'),
    ).toEqual([]);
    expect(promise('/o-nas/', day, '<h3>Zdravotnice</h3>')).toEqual([
      `/o-nas/: the description promises one day, which the page does not show: ${day}`,
    ]);
    const letter =
      'Zavolejte nebo napište: Marek, telefon a e-mail, nebo pošlete dítěti na tábor dopis.';
    expect(promise('/kontakty/', letter, '<div class="letter"></div>')).toEqual([]);
    expect(promise('/kontakty/', letter, '')).toEqual([
      `/kontakty/: the description promises a letter, which the page does not show: ${letter}`,
    ]);
    const downloads =
      'Dokumenty k táboru 2027 ke stažení. Pro média logo, barvy a obrázky pro sociální sítě.';
    for (const papers of ['envelope', 'envelope envelope--wide']) {
      expect(promise('/ke-stazeni/', downloads, `<div class="${papers}"></div>`)).toEqual([]);
    }
    expect(promise('/ke-stazeni/', downloads, '')).toEqual([
      `/ke-stazeni/: the description promises documents to download, which the page does not show: ${downloads}`,
    ]);
  });
});

describe('headSecrets: drafts and the hidden theme reach no meta or data block', () => {
  it('a secret in the title, a meta tag or a data block fails the build', () => {
    const pages = [
      page('/', '<title>Piráti — DT Maledivy</title>'),
      page('/a/', '<meta property="og:description" content="Co když bude pršet?">'),
      page('/b/', '<script type="application/ld+json">[{"name":"Pirata One"}]</script>'),
    ];
    expect(headSecrets(pages, ['Piráti', 'Pirata One', 'Co když bude pršet?'])).toEqual([
      '/: names Piráti in its head or data',
      '/a/: names Co když bude pršet? in its head or data',
      '/b/: names Pirata One in its head or data',
    ]);
  });

  it('as a reader gets it: entities decoded, no-break spaces as spaces', () => {
    const pages = [
      page('/', '<meta name="description" content="Co&nbsp;když bude &quot;pršet&quot;?">'),
    ];
    expect(headSecrets(pages, ['Co když bude "pršet"?'])).toEqual([
      '/: names Co když bude "pršet"? in its head or data',
    ]);
  });

  it('the body is the business of checkBuiltSite', () => {
    expect(headSecrets([page('/', '<p>Piráti</p>')], ['Piráti'])).toEqual([]);
  });
});

describe('checkEvents: an Event only for a camp with confirmed dates', () => {
  const EVENT = { '@type': 'Event', startDate: '2027-07-04', endDate: '2027-07-17' };
  const withEvent = (path: string) =>
    page(path, `<script type="application/ld+json">${JSON.stringify([EVENT])}</script>`);
  const dated = { rok: 2027, od: '2027-07-04', do: '2027-07-17' };

  it('production gives no Event while the camp has no date', () => {
    expect(checkEvents([withEvent('/')], [{ rok: 2027 }])).toEqual([
      '/: an Event of a camp without confirmed dates',
    ]);
    expect(checkEvents([page('/', ''), page('/tabor/2027/', '')], [{ rok: 2027 }])).toEqual([]);
  });

  it('nor while the camp is a draft', () => {
    expect(checkEvents([withEvent('/')], [{ ...dated, draft: true }])).toEqual([
      '/: an Event of a camp without confirmed dates',
    ]);
  });

  it('with its dates the camp is on the landing and on its year page, nowhere else', () => {
    const pages = [withEvent('/'), withEvent('/tabor/2027/'), withEvent('/kontakty/')];
    expect(checkEvents(pages, [dated])).toEqual([
      "/kontakty/: an Event away from the landing and its year's page",
    ]);
    expect(checkEvents([withEvent('/'), page('/tabor/2027/', '')], [dated])).toEqual([
      '/tabor/2027/: its camp has confirmed dates, but the page gives no Event',
    ]);
    expect(checkEvents([page('/', ''), withEvent('/tabor/2027/')], [dated])).toEqual([
      '/: its camp has confirmed dates, but the page gives no Event',
    ]);
  });

  it("the year's film shows none of the camp's facts, so it gives no Event (ADR 0054)", () => {
    const film = page('/tabor/2027/', '<div class="film__stage">x</div>');
    expect(checkEvents([withEvent('/'), film], [dated])).toEqual([]);
    const told = { ...film, html: film.html + withEvent('/').html };
    expect(checkEvents([withEvent('/'), told], [dated])).toEqual([
      "/tabor/2027/: an Event on the year's film, which shows none of its facts",
    ]);
  });
});

describe('checkEvents: the landing carries the Event of the camp it shows (Z74)', () => {
  const eventOf = (od: string, do_: string) => ({
    '@type': 'Event',
    startDate: od,
    endDate: do_,
  });
  const withEvents = (path: string, ...events: object[]) =>
    page(path, `<script type="application/ld+json">${JSON.stringify(events)}</script>`);
  const sooner = { rok: 2027, od: '2027-07-04', do: '2027-07-17' };
  const later = { rok: 2028, od: '2028-07-02', do: '2028-07-15' };

  it('with two dated camps the landing carries the Event of the camp it shows, and only it', () => {
    const pages = (landing: object) => [
      withEvents('/', landing),
      withEvents('/tabor/2027/', eventOf(sooner.od, sooner.do)),
      withEvents('/tabor/2028/', eventOf(later.od, later.do)),
    ];
    expect(
      checkEvents(pages(eventOf(sooner.od, sooner.do)), [later, sooner], '2027-01-01'),
    ).toEqual([]);
    expect(checkEvents(pages(eventOf(later.od, later.do)), [later, sooner], '2027-01-01')).toEqual([
      '/: an Event of a camp the landing does not show',
    ]);
  });

  it('the camp the landing shows moves on when the nearer one is over', () => {
    const pages = [
      withEvents('/', eventOf(later.od, later.do)),
      withEvents('/tabor/2028/', eventOf(later.od, later.do)),
    ];
    expect(checkEvents(pages, [sooner, later], '2027-08-01')).toEqual([]);
  });

  it('a landing with two Events is refused', () => {
    const both = withEvents('/', eventOf(sooner.od, sooner.do), eventOf(sooner.od, sooner.do));
    expect(
      checkEvents(
        [both, withEvents('/tabor/2027/', eventOf(sooner.od, sooner.do))],
        [sooner],
        '2027-01-01',
      ),
    ).toEqual(['/: more than one Event']);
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

describe('missingFonts: no page goes out without the fonts it asks for', () => {
  const asks =
    '<style>:root{--font-face-display:"Caveat Brush-1a2b",cursive;}</style>' +
    '<style>:root{--font-face-body:Nunito-3c4d,"Nunito fallback: Arial",sans-serif;}</style>' +
    '<text style="font-family:var(--font-face-display,var(--font-display)), cursive">x</text>';
  const face = (name: string) => `<style>@font-face{font-family:${name};src:url(/a.woff2)}</style>`;

  // Google Fonts did not answer (tried with the network off): the build only warned and passed
  it('a font without its @font-face fails the build, once for all the pages', () => {
    const files = [
      { path: 'index.html', text: asks + face('Nunito-3c4d') },
      { path: 'kontakty/index.html', text: asks + face('Nunito-3c4d') },
    ];
    expect(missingFonts(files)).toEqual([
      'Caveat Brush-1a2b: 2 page(s) ask for this font and no @font-face brings it, Google Fonts did not answer',
    ]);
  });

  it('a page with all its fonts, one that asks for none and a stylesheet are left alone', () => {
    const files = [
      { path: 'index.html', text: asks + face('"Caveat Brush-1a2b"') + face('Nunito-3c4d') },
      { path: 'tabor/index.html', text: '<meta http-equiv="refresh" content="0;url=/">' },
      { path: '_astro/Layout.css', text: '.a{--font-face-display:none}' },
    ];
    expect(missingFonts(files)).toEqual([]);
  });
});

describe('themeTraces: a theme in draft stays hidden', () => {
  const files = [{ path: '_astro/Layout.css', text: '--font-theme:"Pirata One"' }];

  it("the name of a draft theme's font in the build fails it", () => {
    expect(themeTraces(files, { rok: 2027, draft: true, font: 'Pirata One' })).toEqual([
      '_astro/Layout.css: names Pirata One, the font of a theme still in draft',
    ]);
  });

  // the classes of the film say what it is made of: a child who opens the stylesheet reads the story
  it('the film of a draft theme in a stylesheet or a script of the build fails it', () => {
    const film = [
      { path: '_astro/_rok_.css', text: '.film__wreck{opacity:0}' },
      { path: '_astro/Film.js', text: 'q(".film__stage")' },
      // a strip of film is a frame of the site's own (materials/FilmStrip.astro)
      { path: '_astro/materials.css', text: '.m-film__rim{fill:none}' },
    ];
    expect(themeTraces(film, { rok: 2027, draft: true })).toEqual([
      '_astro/_rok_.css: carries the film of a theme still in draft',
      '_astro/Film.js: carries the film of a theme still in draft',
    ]);
    expect(themeTraces(film, { rok: 2027, draft: false })).toEqual([]);
  });

  it('a confirmed theme or one without a font has nothing to hide', () => {
    expect(themeTraces(files, { rok: 2027, draft: false, font: 'Pirata One' })).toEqual([]);
    expect(themeTraces(files, { rok: 2027, draft: true })).toEqual([]);
  });
});

describe('checkPageWeight: the HTML of a page within its budget (plan 7B, decision 3)', () => {
  // noise gzip cannot squeeze: the size over the wire is about the size of the text
  const noise = (bytes: number) => {
    let x = 12345;
    let out = '';
    while (out.length < bytes) {
      x = (x * 1103515245 + 12345) & 0x7fffffff;
      out += (x >>> 8).toString(36);
    }
    return out.slice(0, bytes);
  };

  it('a page over its HTML budget is named with its gzip size', () => {
    const html = `<p>${noise(HTML_BUDGET.page * 2)}</p>`;
    const size = gzipSync(html, { level: 6 }).length;
    expect(size).toBeGreaterThan(HTML_BUDGET.page);
    expect(checkPageWeight(html, '/o-nas/')).toEqual([
      `/o-nas/: ${size} B of HTML gzipped, over its budget of ${HTML_BUDGET.page} B`,
    ]);
  });

  it('a page within its budget is left alone', () => {
    expect(checkPageWeight('<p>Ahoj</p>', '/o-nas/')).toEqual([]);
  });

  it('the landing has a budget of its own', () => {
    expect(HTML_BUDGET).toEqual({ landing: 62_000, page: 40_000 });
    const html = `<p>${noise(HTML_BUDGET.page * 2)}</p>`;
    expect(checkPageWeight(html, '/')).toEqual([]);
    expect(checkPageWeight(`<p>${noise(HTML_BUDGET.landing * 2)}</p>`, '/')).toHaveLength(1);
  });
});

describe('checkInlineScripts: what the CSP would block', () => {
  const head = 'document.documentElement.dataset.x=1';
  it('the head script, a data block and a module with src are all a page may carry', () => {
    expect(
      checkInlineScripts(
        [
          page(
            '/',
            `<script>${head}</script><script type="application/ld+json">{"a":1}</script><script type="module" src="/_astro/a.js"></script>`,
          ),
        ],
        head,
      ),
    ).toEqual([]);
    expect(
      checkInlineScripts(
        [page('/tabor/', '<meta http-equiv="refresh" content="0;url=/tabor/2027/">')],
        head,
      ),
    ).toEqual([]);
    expect(checkInlineScripts([page('/', '<p>onclick="x" is only words here</p>')], head)).toEqual(
      [],
    );
  });

  it('a second inline script, a handler and a javascript: link are refused', () => {
    expect(
      checkInlineScripts([page('/', `<script>${head}</script><script>a()</script>`)], head),
    ).toEqual(['/: an inline script the CSP will block']);
    expect(checkInlineScripts([page('/', '<button type="button" onclick="x()">')], head)).toEqual([
      '/: an inline handler the CSP will block (onclick)',
    ]);
    expect(checkInlineScripts([page('/', '<a href="javascript:x()">')], head)).toEqual([
      '/: a javascript: URL the CSP will block (href)',
    ]);
  });

  it('a javascript: URL in any attribute is refused', () => {
    expect(
      checkInlineScripts(
        [
          page(
            '/',
            `<a href="javascript:x()"><iframe src='javascript:y'><form action=javascript:z>`,
          ),
        ],
        head,
      ),
    ).toEqual([
      '/: a javascript: URL the CSP will block (href)',
      '/: a javascript: URL the CSP will block (src)',
      '/: a javascript: URL the CSP will block (action)',
    ]);
  });
});

describe('checkScriptPolicy: the browser runs the head script only by its hash (code review S9)', () => {
  const head = '!function(){document.documentElement.dataset.lighting="night"}();';
  const hashOf = (script: string) =>
    `'sha256-${createHash('sha256').update(script).digest('base64')}'`;
  const policy = (sources: string, rest = '') =>
    `# script-src: see add_header Content-Security-Policy\nadd_header X-Frame-Options "DENY" always;\nadd_header Content-Security-Policy "default-src 'self'; script-src ${sources}; font-src 'self'${rest}" always;\n`;
  const built = [
    page('/', `<script>${head}</script><script type="application/ld+json">{}</script>`),
    page(
      '/kontakty/',
      `<script>${head}</script><script type="module" src="/_astro/a.js"></script>`,
    ),
  ];
  const LINE = 'ops/nginx/security-headers.conf:3';

  it('passes when the policy lists the script the pages carry', () => {
    expect(checkScriptPolicy(built, policy(`'self' ${hashOf(head)}`))).toEqual([]);
  });

  it('a hash of another script fails the build, with the line and both hashes', () => {
    const stale = hashOf('the head script of last week');
    expect(checkScriptPolicy(built, policy(`'self' ${stale}`))).toEqual([
      `${LINE}: script-src lists ${stale}, the inline script of / and 1 more is ${hashOf(head)}: run \`make head\``,
    ]);
    expect(checkScriptPolicy(built.slice(1), policy("'self'"))).toEqual([
      `${LINE}: script-src lists no hash, the inline script of /kontakty/ is ${hashOf(head)}: run \`make head\``,
    ]);
  });

  it('counts every byte, as the browser does: one space more is another script', () => {
    const spaced = [page('/', `<script>${head} </script>`)];
    expect(checkScriptPolicy(spaced, policy(`'self' ${hashOf(head)}`))).toHaveLength(1);
  });

  it('a hash outside script-src lets no script run', () => {
    const elsewhere = policy("'self'", `; style-src ${hashOf(head)}`);
    expect(checkScriptPolicy(built, elsewhere)).toHaveLength(1);
  });

  it('a policy that is not there or says nothing of scripts fails too, or Docker would never ask', () => {
    expect(checkScriptPolicy(built, undefined)).toEqual([
      'ops/nginx/security-headers.conf: not there, and the build cannot tell whether the head script will run (frontend/Dockerfile copies it)',
    ]);
    expect(
      checkScriptPolicy(built, '# add_header Content-Security-Policy "script-src \'self\'";\n'),
    ).toEqual(['ops/nginx/security-headers.conf: no script-src in a Content-Security-Policy']);
  });
});

describe('checkBuiltSite: pictures', () => {
  it('an id twice on a page is refused, once for each id', () => {
    expect(
      checkBuiltSite(
        [
          page(
            '/',
            '<nav id="site-menu"></nav><li id="site-menu"></li><p id=a></p><p id="a"><b id="a">',
          ),
        ],
        nothingElse,
      ),
    ).toEqual(['/: id "site-menu" twice', '/: id "a" twice']);
  });

  it('finds a text confirmed before its places were filled in', () => {
    const text = '<p>Web běží u [hosting], záznamy držíme [doba uchování logů].</p>';
    expect(checkBuiltSite([page('/', text)], nothingElse)).toEqual([
      '/: a place nobody filled in, [hosting]',
      '/: a place nobody filled in, [doba uchování logů]',
    ]);
    // brackets of code and of an attribute are none of a reader's business
    const code = '<script>a[0]=[1]</script><style>i[x]{}</style><p data-x="[y]">Text</p>';
    expect(checkBuiltSite([page('/', code)], nothingElse)).toEqual([]);
  });

  it('what lies inside a value is no attribute of the page', () => {
    // the film of the year paints its pictures in styles: every SVG in one is a document of its own
    const art = (n: number) =>
      `<i id="p${n}" style="background-image: url(&quot;data:image/svg+xml,%3Csvg xmlns='x'%3E%3Cg id='g' href='/none/'/%3E%3C/svg%3E&quot;)"></i>`;
    expect(checkBuiltSite([page('/', art(1) + art(2))], nothingElse)).toEqual([]);
    expect(checkBuiltSite([page('/', art(1) + art(1))], nothingElse)).toEqual(['/: id "p1" twice']);
  });

  it('reads attributes in single quotes and without quotes', () => {
    expect(
      checkBuiltSite([page('/', "<img src='/a.webp'><img src=/b.webp>")], nothingElse),
    ).toEqual(['/: missing file /a.webp', '/: missing file /b.webp']);
  });

  it('a preload and an inline style name pictures too', () => {
    expect(
      checkBuiltSite(
        [
          page(
            '/',
            `<link rel="preload" as="image" imagesrcset="/p1.webp 1x, /p2.webp 2x"><div style="background-image: url('/c.webp')">`,
          ),
        ],
        nothingElse,
      ),
    ).toEqual(['/: missing file /p1.webp', '/: missing file /p2.webp', '/: missing file /c.webp']);
  });

  it('an inline style names its mask in quotes written as an entity', () => {
    const mask = (url: string) =>
      checkBuiltSite(
        [page('/', `<div style="--mask: url(&quot;${url}&quot;); --tilt-sign: 1">`)],
        nothingElse,
      );
    expect(mask('/edges/falling-snow-near.svg')).toEqual([
      '/: missing file /edges/falling-snow-near.svg',
    ]);
    expect(mask("data:image/svg+xml,%3Csvg viewBox='0 0 1 1'%3E%3C/svg%3E")).toEqual([]);
  });

  it('a picture the page names must be in the build', () => {
    expect(
      checkBuiltSite(
        [
          page(
            '/',
            '<img src="/_astro/a.webp" srcset="/_astro/a_Z1.webp 320w, /_astro/a_Z2.webp 640w">',
          ),
        ],
        nothingElse,
      ),
    ).toEqual([
      '/: missing file /_astro/a.webp',
      '/: missing file /_astro/a_Z1.webp',
      '/: missing file /_astro/a_Z2.webp',
    ]);
    expect(
      checkBuiltSite(
        [page('/', '<img src="data:image/png;base64,AA" srcset="https://x.cz/a.jpg 1x">')],
        nothingElse,
      ),
    ).toEqual([]);
  });
});
