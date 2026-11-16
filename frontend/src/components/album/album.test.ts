import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import { cssDeclarations, parseCss } from '../../../tools/lib/css-walk';
import { labAlbums, type LabPhoto } from '../../lab/album-samples';
import { albumPages, type AlbumInput, type Orientation } from '../../lib/album';
import { SPEED, SPEEDS } from '../../lib/kino';
import { photoFor } from '../../lib/photos';
import { routes } from '../../lib/routes';
import type { GalleryData } from '../../lib/schemas';
import Board from '../board/Board.astro';
import Album from './Album.astro';
import PhotoFrame from '../PhotoFrame.astro';
import Cinema from './Cinema.astro';
import ModeTabs from './ModeTabs.astro';
import Shelf from './Shelf.astro';

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});

const SAMPLE: Record<Orientation, string> = {
  square: 'sample-instax.jpg',
  landscape: 'sample-classic.jpg',
  portrait: 'sample-portrait.jpg',
};
const photo = (id: string, orientation: Orientation, over: Partial<AlbumInput> = {}) => ({
  id,
  soubor: SAMPLE[orientation],
  alt: `Ukázka ${id}`,
  popisek: 'Ukázka',
  orientation,
  ...over,
});
const KEY = 'tabor-2099';
const FIVE: AlbumInput[] = [
  photo('a', 'square'),
  photo('b', 'square'),
  photo('c', 'square'),
  photo('d', 'square'),
  photo('e', 'landscape'),
];

const count = (html: string, needle: RegExp) => (html.match(needle) ?? []).length;
const render = (photos: AlbumInput[]) =>
  container.renderToString(Album, { props: { album: KEY, photos } });

describe('Album', () => {
  it('five photos make two pages and five prints, each leading to its own page', async () => {
    expect(albumPages(KEY, FIVE), 'the album lays these five on two pages').toHaveLength(2);
    const html = await render(FIVE);
    expect(html).toMatch(/<section[^>]*class="[^"]*\balbum\b/);
    expect(count(html, /class="(?![^"]*album-page--blank)[^"]*\balbum-page\b/g)).toBe(2);
    expect(count(html, /<img\b/g)).toBe(5);
    const links = [...html.matchAll(/<a class="m__link" href="([^"]+)"/g)].map((m) => m[1]);
    expect(links).toEqual(FIVE.map((p) => routes.photo(KEY, p.id)));
    expect(html).not.toContain('data-draft');
  });

  it('an album with a draft photo says it waits for confirmation, once, above its pages', async () => {
    // on the big sheet, where its red reads; the photo's own page names the draft
    const html = await render(FIVE.map((p, i) => (i > 2 ? { ...p, draft: true } : p)));
    expect(count(html, /\bdata-draft\b/g)).toBe(1);
    expect(html.indexOf('data-draft')).toBeLessThan(html.indexOf('album-page'));
  });

  it('the pages lie on the big sheet, the prints are glued on them and lift like links', async () => {
    const html = await render(FIVE);
    const pages = [
      ...html.matchAll(/<div [^>]*class="(?![^"]*album-page--blank)[^"]*\balbum-page\b[^>]*>/g),
    ].map(([tag]) => [tag.match(/class="([^"]*)"/)![1]!, tag.match(/style="([^"]*)"/)![1]!]);
    expect(pages).toHaveLength(2);
    for (const [page, style] of pages) {
      expect(page).toMatch(/\bm-paper\b/);
      expect(page).toMatch(/\blift-1\b/);
      expect(page).toMatch(/\bcast-1\b/);
      // a tone of its own, so a page stands apart from the cream sheet (album.spec.ts)
      expect(style).toContain('--paper-color: var(--paper-sand)');
    }
    const prints = [...html.matchAll(/<figure class="([^"]*\bm-instax\b[^"]*)"/g)].map(
      (m) => m[1]!,
    );
    expect(prints).toHaveLength(5);
    for (const print of prints) {
      expect(print).toMatch(/\blift-2\b/);
      expect(print, 'on a page at lift 1 a print casts the difference').toMatch(/\bcast-1\b/);
      expect(print).toMatch(/\bis-link\b/);
      expect(print).toMatch(/\bfastener-(tape|none)\b/);
    }
  });

  it('tape only where the album lays it, and the names the prints lift by', async () => {
    const photos = Array.from({ length: 24 }, (_, i) =>
      photo(`p${i}`, (['square', 'landscape', 'portrait'] as const)[i % 3]!),
    );
    const html = await render(photos);
    const kept = albumPages(KEY, photos)
      .flatMap((p) => p.slots)
      .filter((s) => s.tape).length;
    expect(count(html, /\bfastener-tape\b/g)).toBe(kept);
    expect(count(html, /\bfastener-(?!tape|none)/g), 'one kind of hardware').toBe(0);
    for (const p of photos) expect(html).toContain(`view-transition-name: foto-${KEY}-${p.id}`);
  });

  it('an album without photos draws nothing', async () => {
    const html = await render([]);
    expect(html).not.toContain('album-page');
    expect(html).not.toContain('<section');
  });
});

const RAJCE = 'https://www.rajce.idnes.cz/ukazka';
const shelved = (rok: number, fotky: number, externi?: string): GalleryData & { id: string } => ({
  id: `tabor-${rok}`,
  nazev: `Ukázka ${rok}`,
  typ: 'tabor',
  rok,
  ...(externi ? { externi } : {}),
  // the first photo is printed on the cover, so it must be a picture there is (src/assets/lab)
  fotky: Array.from({ length: fotky }, (_, i) => ({
    soubor: SAMPLE.square,
    id: `ukazka-${i}`,
    alt: `Ukázka ${i}`,
  })),
});
const tagsOf = (html: string, tag: string, cls: string) =>
  [...html.matchAll(new RegExp(`<${tag} [^>]*class="[^"]*\\b${cls}\\b[^"]*"[^>]*>`, 'g'))].map(
    ([open]) => open,
  );

describe('Shelf', () => {
  const render = (albums: (GalleryData & { id: string })[]) =>
    container.renderToString(Shelf, { props: { albums } });

  it('the title of an album is its link: to its page, or out to Rajče saying so', async () => {
    const html = await render([shelved(2099, 3, RAJCE), shelved(2098, 0, RAJCE), shelved(2097, 1)]);
    const links = [...html.matchAll(/<a class="tap-link" href="([^"]+)"([^>]*)>([\s\S]*?)<\/a>/g)];
    expect(links.map(([, href]) => href)).toEqual([
      routes.album('tabor-2099'),
      RAJCE,
      routes.album('tabor-2097'),
    ]);
    // every link sits in the album's heading
    expect(html.match(/<h2[^>]*>\s*<a class="tap-link"/g)).toHaveLength(3);
    const [, rajce] = links;
    expect(rajce![2]).toMatch(/\brel="noopener"/);
    expect(rajce![3]!.replace(/<[^>]+>/g, '')).toMatch(/^Ukázka 2098.*na Rajčeti$/);
    expect(links[0]![2]).not.toMatch(/rel=/);
    expect(html).toContain('3 fotky');
    expect(html).toContain('1 fotka');
    expect(html).toContain('Album na Rajčeti');
  });

  it('an album with nothing at all is not on the shelf', async () => {
    const html = await render([shelved(2099, 1), shelved(2098, 0)]);
    expect(html).toContain('Ukázka 2099');
    expect(html).not.toContain('Ukázka 2098');
    expect(await render([shelved(2098, 0)])).not.toMatch(/\bshelf\b/);
  });

  it('albums stand as covers of paper on bought boards, never moving', async () => {
    const html = await render([1, 2, 3, 4, 5].map((n) => shelved(2100 - n, n)));
    const boards = tagsOf(html, 'div', 'shelf__board');
    // two on a shelf on a phone: three boards for five albums, put away where fewer will do
    expect(boards).toHaveLength(3);
    for (const board of boards) {
      expect(board).toMatch(/\bm-cardboard\b/);
      expect(board).toMatch(/\bedge-straight\b/);
      expect(board).toMatch(/\blift-3\b/);
      expect(board).toMatch(/\bstatic\b/);
    }
    const covers = tagsOf(html, 'div', 'shelf__cover');
    expect(covers).toHaveLength(5);
    for (const cover of covers) {
      expect(cover).toMatch(/\bm-paper\b/);
      expect(cover).toMatch(/\blift-4\b/);
      expect(cover).toMatch(/\bstatic\b/);
      expect(cover, 'on the board at lift 3 a cover casts one step').toMatch(/\bcast-1\b/);
    }
    // no word lies on a board: the covers stand beside it in the grid, over it
    const bare = html.match(
      /\bshelf__board\b[^>]*>\s*<div class="m__lift">(?:\s*<div class="m__edge-(?:left|bottom)"[^>]*><\/div>){2}\s*<div class="m__paper">\s*<\/div>/g,
    );
    expect(bare).toHaveLength(3);
  });

  it('a print on every cover: its first photo or a drawing, glued, leading nowhere', async () => {
    const html = await render([shelved(2099, 3, RAJCE), shelved(2098, 0, RAJCE), shelved(2097, 1)]);
    const prints = tagsOf(html, 'figure', 'm-instax');
    expect(prints).toHaveLength(3);
    for (const print of prints) {
      // lift 5 on the cover's 4, never moving, no tape or pin, no link
      expect(print).toMatch(/\blift-5\b/);
      expect(print).toMatch(/\bcast-1\b/);
      expect(print).toMatch(/\bstatic\b/);
      expect(print).toMatch(/\bfastener-none\b/);
      expect(print).not.toMatch(/\bis-link\b/);
    }
    expect(html).not.toContain('m__fastener');
    expect(html).not.toContain('m__link');
    expect(html).not.toContain('<figcaption');
    // two photos (small pictures for a small print) and one drawing, for the album with only Rajče
    expect(count(html, /<img\b/g)).toBe(2);
    expect(count(html, /<svg[^>]*class="drawing"/g)).toBe(1);
    expect(html).toMatch(/<img[^>]*\bsrcset="[^"]*\b160w\b[^"]*\b320w\b[^"]*\b480w"/);
    expect(html).not.toContain('data-draft');
  });

  it('a draft on a cover is said once, over the shelf', async () => {
    const drafted = shelved(2099, 2);
    drafted.fotky[0] = { ...drafted.fotky[0]!, draft: true };
    const html = await render([drafted, shelved(2098, 1)]);
    expect(count(html, /\bdata-draft\b/g)).toBe(1);
    expect(html.indexOf('data-draft')).toBeLessThan(html.indexOf('shelf__grid'));
    // a draft further in the album is not on its cover
    const later = shelved(2099, 2);
    later.fotky[1] = { ...later.fotky[1]!, draft: true };
    expect(await render([later])).not.toContain('data-draft');
  });
});

describe('ModeTabs', () => {
  const render = (
    props: { album: string; externi?: string },
    active: 'album' | 'prohlizec' | 'kino' = 'album',
  ) => container.renderToString(ModeTabs, { props: { ...props, active } });
  const anchors = (html: string) =>
    [...html.matchAll(/<a ([^>]*)>([\s\S]*?)<\/a>/g)].map(([, attrs, text]) => ({
      attrs: attrs!,
      text: text!.replace(/<[^>]+>/g, '').trim(),
    }));

  it('Album is the current one, Stáhnout leaves for Rajče', async () => {
    const tabs = anchors(await render({ album: KEY, externi: RAJCE }));
    expect(tabs).toHaveLength(4);
    expect(tabs[0]!.text).toBe('Album');
    expect(tabs[0]!.attrs).toContain(`href="${routes.album(KEY)}"`);
    expect(tabs[0]!.attrs).toContain('aria-current="page"');
    expect(tabs[1]!.text).toBe('Rychlý prohlížeč');
    expect(tabs[1]!.attrs).toContain(`href="${routes.mode(KEY, 'prohlizec')}"`);
    expect(tabs[1]!.attrs).not.toContain('aria-current');
    expect(tabs[3]!.text).toMatch(/^Stáhnout/);
    expect(tabs[3]!.attrs).toContain(`href="${RAJCE}"`);
    expect(tabs[3]!.attrs).toContain('rel="noopener"');
    expect(tabs[3]!.attrs).not.toContain('aria-current');
  });

  it('over the quick viewer, Rychlý prohlížeč is the current one', async () => {
    const tabs = anchors(await render({ album: KEY, externi: RAJCE }, 'prohlizec'));
    expect(tabs.map((t) => t.text)).toEqual([
      'Album',
      'Rychlý prohlížeč',
      'Kino',
      'Stáhnout z Rajčete',
    ]);
    expect(tabs.map((t) => t.attrs.includes('aria-current="page"'))).toEqual([
      false,
      true,
      false,
      false,
    ]);
  });

  it("the tabs are the paper tags of the board's filter, built in one place", async () => {
    const tabs = await render({ album: KEY, externi: RAJCE });
    const board = await container.renderToString(Board, {
      props: {
        items: [
          {
            id: 'a',
            titulek: 'Ukázka',
            datum: '2026-05-01',
            stitek: 'clanek',
            kind: 'note',
            coming: false,
            size: 'sm',
            fastener: 'none',
            seed: 7,
            excerpt: 'Ukázka.',
            photos: [],
          },
        ],
      },
    });
    for (const [name, html, tag, many] of [
      ['tabs', tabs, 'a', 4],
      ['board', board, 'label', 4],
    ] as const) {
      expect(count(html, new RegExp(`<${tag} class="[^"]*\\bpaper-tag\\b`, 'g')), name).toBe(many);
      for (const part of ['lift', 'paper', 'text'])
        expect(count(html, new RegExp(`\\bpaper-tag__${part}\\b`, 'g')), name).toBe(many);
      // each tag its own scissor cut, handed to the shared build
      expect(count(html, /--paper-tag-cut: polygon\(/g), name).toBe(many);
    }
    // the build of a tag (paper, cut, shadow, the chosen one, the night) is paper-tag.css's alone
    for (const file of ['src/components/board/board.css', 'src/components/album/ModeTabs.astro']) {
      const css = readFileSync(file, 'utf8');
      expect(css, file).not.toMatch(/clip-path|filter: var\(--lift|text-decoration-color/);
    }
  });

  it('an album without Rajče has nothing to download', async () => {
    const tabs = anchors(await render({ album: KEY }));
    expect(tabs.map((t) => t.text)).toEqual(['Album', 'Rychlý prohlížeč', 'Kino']);
  });

  it('the tabs carry Kino between the quick viewer and Stáhnout', async () => {
    // plan 5C: every album with a page has a cinema, so the tag is always there
    const tabs = anchors(await render({ album: KEY, externi: RAJCE }, 'kino'));
    expect(tabs.map((t) => t.text)).toEqual([
      'Album',
      'Rychlý prohlížeč',
      'Kino',
      'Stáhnout z Rajčete',
    ]);
    expect(tabs[2]!.attrs).toContain(`href="${routes.mode(KEY, 'kino')}"`);
    expect(tabs[2]!.attrs).not.toContain('rel=');
    expect(tabs.map((t) => t.attrs.includes('aria-current="page"'))).toEqual([
      false,
      false,
      true,
      false,
    ]);
    // over the album the cinema is one way of three, none of them current
    const over = anchors(await render({ album: KEY, externi: RAJCE }));
    expect(over[2]!.text).toBe('Kino');
    expect(over[2]!.attrs).not.toContain('aria-current');
  });
});

describe('Cinema', () => {
  /** the long album of the lab: 48 photos of every shape (lab/album-samples.ts) */
  const LONG = labAlbums[0];
  const photosOf = (list: readonly LabPhoto[]) =>
    list.map((foto) => ({ foto, image: photoFor(foto.soubor) }));
  const render = (list: readonly LabPhoto[]) =>
    container.renderToString(Cinema, { props: { album: LONG.key, photos: photosOf(list) } });

  it("the big sheet's paper is written once, as a token", () => {
    const uses = cssDeclarations().filter((d) => d.value.includes('var(--tex-page)'));
    expect(uses.map((d) => `${d.file} ${d.prop}`)).toEqual(['src/styles/tokens.css --sheet-paper']);
  });

  it('the cinema lists every photo once, in album order', async () => {
    const html = await render(LONG.photos);
    const reel = html.match(/<ol [^>]*class="cinema__reel"[^>]*>([\s\S]*?)<\/ol>/);
    expect(reel, 'one row of photos on the screen').not.toBeNull();
    const ids = [...reel![1]!.matchAll(/<li [^>]*data-photo-id="([^"]+)"/g)].map((m) => m[1]);
    expect(ids).toEqual(LONG.photos.map((p) => p.id));
    // one picture each, bare on the screen: no print, no caption, no link
    expect(count(reel![1]!, /<img\b/g)).toBe(LONG.photos.length);
    const alts = [...reel![1]!.matchAll(/<img [^>]*alt="([^"]*)"/g)].map((m) => m[1]);
    expect(alts).toEqual(LONG.photos.map((p) => p.alt));
    expect(html).not.toContain('m-instax');
    expect(html).not.toContain('<figcaption');
    expect(html).not.toMatch(/<a\b/);
    // the keyboard can scroll the row, and the row says what it is
    const open = reel![0].match(/^<ol [^>]*>/)![0];
    expect(open).toContain('tabindex="0"');
    expect(open).toMatch(/aria-label="[^"]+"/);
    // no draft here, so no note
    expect(html).not.toContain('data-draft');
  });

  it('a draft among the photos is said once, over the hall', async () => {
    const three = labAlbums[1].photos;
    expect(three.some((p) => 'draft' in p && p.draft)).toBe(true);
    const html = await render(three);
    expect(count(html, /\bdata-draft\b/g)).toBe(1);
    expect(html.indexOf('data-draft')).toBeLessThan(html.indexOf('cinema__screen'));
  });

  it('the hall is paper alone: a cream screen, two wine curtains and deep seats', async () => {
    const html = await render(LONG.photos);
    const piece = (cls: string) => tagsOf(html, 'div', cls);
    const [screen, ...noOther] = piece('cinema__screen-paper');
    expect(noOther).toEqual([]);
    expect(screen).toMatch(/\bm-paper\b/);
    expect(screen).toContain('--paper-color: var(--paper-cream)');
    for (const side of ['left', 'right']) {
      const curtains = piece(`cinema__curtain--${side}`);
      expect(curtains, side).toHaveLength(1);
      expect(curtains[0], side).toMatch(/\bm-paper\b/);
      expect(curtains[0], side).toContain('--paper-color: var(--paper-wine)');
    }
    const seats = piece('cinema__seat');
    expect(seats.length).toBeGreaterThan(3);
    for (const seat of seats) {
      expect(seat).toMatch(/\bm-paper\b/);
      expect(seat).toContain('--paper-color: var(--paper-deep)');
    }
    // every piece lies at lift 1 to 3; nothing but paper, and no hardware
    for (const tag of [screen!, ...piece('cinema__curtain'), ...seats]) {
      expect(tag).toMatch(/\blift-[123]\b/);
    }
    for (const kind of ['m-cardboard', 'm-instax', 'm-film', 'm-drone', 'm-gopro', 'm-dslr']) {
      expect(html, kind).not.toContain(kind);
    }
    expect(html).not.toMatch(/\bfastener-(?!none)|class="hw\b/);
  });

  it('the play button and the controls wait hidden for the script', async () => {
    const html = await render(LONG.photos);
    const play = html.match(
      /<button [^>]*class="[^"]*\bcinema__play\b[^"]*"[^>]*>([\s\S]*?)<\/button>/,
    );
    expect(play, 'a Play button').not.toBeNull();
    expect(play![0].match(/^<button [^>]*>/)![0]).toMatch(/\shidden\b/);
    expect(play![1]!.replace(/<[^>]+>/g, '').trim()).toBe('Přehrát');
    // the controls are an empty box, hidden, that the script fills from the template
    const controls = html.match(/<div [^>]*class="cinema__controls"[^>]*>([\s\S]*?)<\/div>/);
    expect(controls, 'a box for the controls').not.toBeNull();
    expect(controls![0].match(/^<div [^>]*>/)![0]).toMatch(/\shidden\b/);
    expect(controls![1]!.trim()).toBe('');
    const template = html.match(
      /<template [^>]*class="cinema__controls-template"[^>]*>([\s\S]*?)<\/template>/,
    );
    expect(template, 'the controls as a template').not.toBeNull();
    const words = template![1]!.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    for (const word of [
      'Pozastavit',
      'Pokračovat',
      'Předchozí',
      'Další',
      'Odejít',
      'Pult',
      'Rychlost',
      '3 s',
      '5 s',
      '8 s',
      '12 s',
    ]) {
      expect(words, word).toContain(word);
    }
    // all of it inside the hall, which the script will take to the whole screen
    const hall = html.indexOf('class="cinema"');
    expect(hall).toBeGreaterThanOrEqual(0);
    for (const part of ['cinema__play', 'cinema__controls"', 'cinema__controls-template']) {
      expect(html.indexOf(part), part).toBeGreaterThan(hall);
    }
  });

  it('the desk offers the speeds of the show, its own first one chosen', async () => {
    const html = await render(LONG.photos);
    const radios = [...html.matchAll(/<input [^>]*name="cinema-speed"[^>]*>/g)].map(([tag]) => tag);
    expect(radios.map((tag) => Number(tag.match(/value="(\d+)"/)![1]))).toEqual([...SPEEDS]);
    const checked = radios.filter((tag) => /\schecked\b/.test(tag));
    expect(checked).toHaveLength(1);
    expect(checked[0]).toContain(`value="${SPEED}"`);
  });

  it('without the Popover API the desk and its button are not there', () => {
    const css = readFileSync(resolve(__dirname, 'cinema.css'), 'utf8');
    const hidden = parseCss(css, 'cinema.css')
      .declarations.filter(
        (d) =>
          d.atRules.some((a) => a.includes('@supports not selector(:popover-open)')) &&
          d.prop === 'display' &&
          d.value === 'none',
      )
      .map((d) => d.selector)
      .join(', ');
    expect(hidden).toContain('.cinema__desk');
    expect(hidden).toContain('.cinema__control[popovertarget]');
  });

  it('an album without photos draws no hall', async () => {
    const html = await render([]);
    expect(html).not.toContain('cinema');
  });
});

describe('PhotoFrame', () => {
  const frame = (ramecek: string) => ({
    soubor: 'sample-instax.jpg',
    alt: 'a',
    ramecek: ramecek as never,
  });
  it.each([
    ['instax', 'm-instax'],
    ['classic', 'm-instax--classic'],
    ['drone', 'm-drone'],
    ['gopro', 'm-gopro'],
    ['dslr', 'm-dslr'],
    ['film', 'm-film'],
  ])('a %s frame draws %s', async (ramecek, cls) => {
    const html = await container.renderToString(PhotoFrame, { props: { foto: frame(ramecek) } });
    expect(html).toContain(cls);
  });

  it('a frame it does not know stops the build with its name', async () => {
    await expect(
      container.renderToString(PhotoFrame, { props: { foto: frame('polaroid') } }),
    ).rejects.toThrow('PhotoFrame: no frame "polaroid"');
  });
});
