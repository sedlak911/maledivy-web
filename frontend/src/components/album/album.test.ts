import { readFileSync } from 'node:fs';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import { albumPages, type AlbumInput, type Orientation } from '../../lib/album';
import { routes } from '../../lib/routes';
import type { GalleryData } from '../../lib/schemas';
import Board from '../board/Board.astro';
import Album from './Album.astro';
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
    active: 'album' | 'prohlizec' = 'album',
  ) => container.renderToString(ModeTabs, { props: { ...props, active } });
  const anchors = (html: string) =>
    [...html.matchAll(/<a ([^>]*)>([\s\S]*?)<\/a>/g)].map(([, attrs, text]) => ({
      attrs: attrs!,
      text: text!.replace(/<[^>]+>/g, '').trim(),
    }));

  it('Album is the current one, Stáhnout leaves for Rajče', async () => {
    const tabs = anchors(await render({ album: KEY, externi: RAJCE }));
    expect(tabs).toHaveLength(3);
    expect(tabs[0]!.text).toBe('Album');
    expect(tabs[0]!.attrs).toContain(`href="${routes.album(KEY)}"`);
    expect(tabs[0]!.attrs).toContain('aria-current="page"');
    expect(tabs[1]!.text).toBe('Rychlý prohlížeč');
    expect(tabs[1]!.attrs).toContain(`href="${routes.mode(KEY, 'prohlizec')}"`);
    expect(tabs[1]!.attrs).not.toContain('aria-current');
    expect(tabs[2]!.text).toMatch(/^Stáhnout/);
    expect(tabs[2]!.attrs).toContain(`href="${RAJCE}"`);
    expect(tabs[2]!.attrs).toContain('rel="noopener"');
    expect(tabs[2]!.attrs).not.toContain('aria-current');
  });

  it('over the quick viewer, Rychlý prohlížeč is the current one', async () => {
    const tabs = anchors(await render({ album: KEY, externi: RAJCE }, 'prohlizec'));
    expect(tabs.map((t) => t.text)).toEqual(['Album', 'Rychlý prohlížeč', 'Stáhnout z Rajčete']);
    expect(tabs.map((t) => t.attrs.includes('aria-current="page"'))).toEqual([false, true, false]);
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
      ['tabs', tabs, 'a', 3],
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
    expect(tabs.map((t) => t.text)).toEqual(['Album', 'Rychlý prohlížeč']);
  });
});
