import { describe, expect, it } from 'vitest';
import { boardItems, boardWindows, MAX_PIECES, MAX_PINS, wideItems } from './board';
import type { ArticleData } from './schemas';

type Article = ArticleData & { id: string; body: string };

const TODAY = '2026-11-12';
const article = (over: Partial<Article> & { id: string }): Article => ({
  titulek: `Title ${over.id}`,
  datum: '2026-05-01',
  stitek: 'clanek',
  body: 'Short.',
  ...over,
});
const photo = (n: number) => ({ soubor: `p${n}.jpg`, alt: `Photo ${n}` });

/** n articles of one label, one day apart, newest first by id order */
const many = (stitek: ArticleData['stitek'], n: number, prefix = stitek): Article[] =>
  Array.from({ length: n }, (_, i) =>
    article({ id: `${prefix}-${i}`, stitek, datum: `2026-03-${String(30 - i).padStart(2, '0')}` }),
  );

describe('wideItems', () => {
  const piece = (id: string, datum: string, coming = false) => ({ id, datum, coming });

  it('the newest piece of a year takes the row when the year has an odd number of them', () => {
    const items = [
      piece('soon', '2026-12-01', true),
      piece('a', '2026-09-01'),
      piece('b', '2025-10-01'),
      piece('c', '2025-03-01'),
      piece('d', '2022-10-01'),
      piece('e', '2022-04-01'),
      piece('f', '2022-01-01'),
    ];
    // the coming one is a group of its own, although it is written in the same year
    expect([...wideItems(items, true)]).toEqual(['soon', 'a', 'd']);
  });

  it('without the strips of the years the board is one group', () => {
    const items = [piece('a', '2026-09-01'), piece('b', '2025-10-01'), piece('c', '2024-03-01')];
    expect([...wideItems(items, false)]).toEqual(['a']);
    expect([...wideItems(items.slice(1), false)]).toEqual([]);
    expect([...wideItems([], true)]).toEqual([]);
  });
});

describe('boardItems', () => {
  it('the fasteners give way in order: pins, then tape, then nothing', () => {
    const order = (stitek: 'akce' | 'fotky') =>
      boardItems(many(stitek, 30), [], TODAY)
        .map((i) => i.fastener[0])
        .join('');
    expect(order('akce')).toBe('ppppttnn'.repeat(4).slice(0, 30));
    expect(order('fotky')).toBe('ttttttnn'.repeat(4).slice(0, 30));
  });

  it('orders the board like the news: a coming event first, then newest first', () => {
    const items = boardItems(
      [
        article({ id: 'old', datum: '2026-01-01' }),
        article({ id: 'new', datum: '2026-06-01' }),
        article({ id: 'event', stitek: 'akce', datum: '2026-02-01', konani: '2026-12-24' }),
      ],
      [],
      TODAY,
    );
    expect(items.map((i) => i.id)).toEqual(['event', 'new', 'old']);
    expect(items.map((i) => i.coming)).toEqual([true, false, false]);
  });

  it('each label has its own piece', () => {
    const long = 'word '.repeat(40);
    const items = boardItems(
      [
        article({ id: 'a', datum: '2026-04-04', stitek: 'clanek', body: 'Tiny.' }),
        article({ id: 'b', datum: '2026-04-03', stitek: 'clanek', body: long }),
        article({ id: 'c', datum: '2026-04-02', stitek: 'akce' }),
        article({ id: 'd', datum: '2026-04-01', stitek: 'fotky' }),
      ],
      [],
      TODAY,
    );
    const by = Object.fromEntries(items.map((i) => [i.id, i]));
    expect(by.a).toMatchObject({ kind: 'note', size: 'sm' });
    expect(by.b).toMatchObject({ kind: 'note', size: 'md' });
    expect(by.c).toMatchObject({ kind: 'poster', size: 'lg' });
    expect(by.d).toMatchObject({ kind: 'prints', size: 'md' });
    expect(by.b!.excerpt.length).toBeGreaterThan(80);
  });

  it('a pile that shows a photo in draft is in draft itself (Z29)', () => {
    const albums = [
      { id: 'tabor-2026', fotky: [photo(1), { ...photo(2), draft: true }] },
      { id: 'tabor-2025', fotky: [photo(1), photo(2), photo(3), { ...photo(4), draft: true }] },
    ];
    const by = Object.fromEntries(
      boardItems(
        [
          article({ id: 'y26', stitek: 'fotky', datum: '2026-08-01' }),
          article({ id: 'y25', stitek: 'fotky', datum: '2025-08-01' }),
        ],
        albums,
        TODAY,
      ).map((i) => [i.id, i]),
    );
    expect(by.y26!.draft).toBe(true);
    // the fourth photo is not on the pile
    expect(by.y25!.draft).toBeUndefined();
  });

  it('a pile without an album takes up to three photos of the camp of its year', () => {
    const albums = [
      {
        id: 'tabor-2026',
        fotky: [1, 2, 3, 4].map(photo).map((p) => ({ ...p, ramecek: 'instax' as const })),
      },
      { id: 'tabor-2025', fotky: [] },
      { id: 'vikendovka-2023', fotky: [photo(5)] },
    ];
    const items = boardItems(
      [
        article({ id: 'y26', stitek: 'fotky', datum: '2026-08-01' }),
        article({ id: 'y25', stitek: 'fotky', datum: '2025-08-01' }),
        article({ id: 'y23', stitek: 'fotky', datum: '2023-08-01' }),
      ],
      albums,
      TODAY,
    );
    const by = Object.fromEntries(items.map((i) => [i.id, i]));
    expect(by.y26!.photos).toEqual([photo(1), photo(2), photo(3)]);
    expect(by.y25!.photos).toEqual([]);
    expect(by.y23!.photos).toEqual([]);
    expect(by.y26!.excerpt).toBe('');
  });

  it('a pile takes the photos of its own album', () => {
    const albums = [
      { id: 'tabor-2025', fotky: [photo(1)] },
      { id: 'vikendovka-2025', fotky: [photo(2), photo(3)] },
    ];
    const items = boardItems(
      [
        article({ id: 'weekend', stitek: 'fotky', datum: '2025-10-01', album: 'vikendovka-2025' }),
        article({ id: 'camp', stitek: 'fotky', datum: '2025-09-01' }),
      ],
      albums,
      TODAY,
    );
    const by = Object.fromEntries(items.map((i) => [i.id, i]));
    expect(by.weekend!.photos).toEqual([photo(2), photo(3)]);
    expect(by.camp!.photos).toEqual([photo(1)]);
  });

  it('fasteners follow the kind until the budget says otherwise', () => {
    const items = boardItems(
      [
        article({ id: 'a', datum: '2026-04-03', stitek: 'clanek' }),
        article({ id: 'b', datum: '2026-04-02', stitek: 'akce' }),
        article({ id: 'c', datum: '2026-04-01', stitek: 'fotky' }),
      ],
      [],
      TODAY,
    );
    expect(items.map((i) => i.fastener)).toEqual(['pin', 'pin', 'tape']);
  });

  it('no window of eight neighbours holds more than six pieces or four pins, in any view', () => {
    const mixed = Array.from({ length: 30 }, (_, i) =>
      article({
        id: `m-${i}`,
        stitek: (['akce', 'fotky', 'clanek'] as const)[i % 3]!,
        datum: `2026-02-${String(30 - i).padStart(2, '0')}`,
      }),
    );
    for (const articles of [many('akce', 30), many('clanek', 30), mixed]) {
      const rows = boardWindows(boardItems(articles, [], TODAY));
      expect(rows.length).toBeGreaterThan(0);
      for (const row of rows) {
        expect(row.pieces, row.view).toBeLessThanOrEqual(MAX_PIECES);
        expect(row.pins, row.view).toBeLessThanOrEqual(MAX_PINS);
      }
    }
    const views = new Set(boardWindows(boardItems(mixed, [], TODAY)).map((r) => r.view));
    expect(views).toEqual(new Set(['all', 'akce', 'fotky', 'clanek']));
  });

  it("the seed is the article's own, whatever the order", () => {
    const a = article({ id: 'one', datum: '2026-01-01' });
    const b = article({ id: 'two', datum: '2026-02-01' });
    const seedOf = (items: ReturnType<typeof boardItems>, id: string) =>
      items.find((i) => i.id === id)!.seed;
    const x = boardItems([a, b], [], TODAY);
    const y = boardItems([b, a], [], TODAY);
    expect(seedOf(x, 'one')).toBe(seedOf(y, 'one'));
    expect(seedOf(x, 'one')).not.toBe(seedOf(x, 'two'));
  });
});
