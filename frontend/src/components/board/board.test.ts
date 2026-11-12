import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import cs from '../../i18n/cs.json';
import type { BoardItem } from '../../lib/board';
import Board from './Board.astro';
import BoardNote from './BoardNote.astro';
import BoardPrints from './BoardPrints.astro';

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});

const item = (over: Partial<BoardItem> & { id: string }): BoardItem => ({
  titulek: `Title ${over.id}`,
  datum: '2026-05-01',
  stitek: 'clanek',
  kind: 'note',
  coming: false,
  size: 'sm',
  fastener: 'none',
  seed: 7,
  excerpt: 'Short.',
  photos: [],
  ...over,
});

const count = (html: string, needle: RegExp) => (html.match(needle) ?? []).length;

describe('Board', () => {
  it('an empty board says so and draws no cardboard', async () => {
    const html = await container.renderToString(Board, { props: { items: [] } });
    expect(cs.news.prazdna).toBe('Na nástěnce zatím nic nevisí.');
    expect(html).toContain(cs.news.prazdna);
    expect(html).toMatch(/<section[^>]*class="[^"]*\bboard\b/);
    expect(html).not.toContain('m-cardboard');
    expect(html).not.toContain('board__surface');
    expect(html).not.toContain('board__item');
  });

  it('a pinned note holds one pin and its title leads to the article', async () => {
    const html = await container.renderToString(BoardNote, {
      props: { item: item({ id: 'kokosy', fastener: 'pin' }), tilt: 'xs', tiltSign: 1 },
    });
    expect(count(html, /class="[^"]*\bhw-pin\b/g)).toBe(1);
    expect(html).not.toContain('m__fastener--paper');
    expect(html).toMatch(
      /<h2[^>]*class="[^"]*\bdisplay-sm\b[^>]*>\s*<a[^>]*class="[^"]*\btap-link\b[^"]*"[^>]*href="\/aktuality\/kokosy\/"/,
    );
    const taped = await container.renderToString(BoardNote, {
      props: { item: item({ id: 'b', fastener: 'tape' }), tilt: 'xs', tiltSign: 1 },
    });
    expect(count(taped, /class="[^"]*\bhw-pin\b/g)).toBe(0);
    expect(taped).toContain('m__fastener--paper');
  });

  it('a pile without photos draws, with photos shows them, never both', async () => {
    const pile = (photos: BoardItem['photos']) =>
      container.renderToString(BoardPrints, {
        props: {
          item: item({ id: 'fotogalerie', stitek: 'fotky', kind: 'prints', size: 'md', photos }),
          tilt: 'sm',
          tiltSign: -1,
        },
      });
    const drawn = await pile([]);
    expect(count(drawn, /class="drawing"/g)).toBe(3);
    expect(drawn).not.toContain('<img');
    expect(drawn).not.toContain('<picture');

    const shown = await pile([
      { soubor: 'sample-instax.jpg', alt: 'Ukázka: západ slunce' },
      { soubor: 'sample-drone.jpg', alt: 'Ukázka: tábořiště z výšky' },
      { soubor: 'sample-gopro.jpg', alt: 'Ukázka: akce ve vodě' },
    ]);
    expect(count(shown, /<img\b/g)).toBe(3);
    expect(shown).not.toContain('class="drawing"');
    expect(shown).toContain('alt="Ukázka: tábořiště z výšky"');
  });
});
