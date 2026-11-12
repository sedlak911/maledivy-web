import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import { albumPages, type AlbumInput, type Orientation } from '../../lib/album';
import { routes } from '../../lib/routes';
import Album from './Album.astro';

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
