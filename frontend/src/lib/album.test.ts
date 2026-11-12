import { describe, expect, it } from 'vitest';
import { albumPages, MAX_TAPE_PER_PAGE, type AlbumInput, type Orientation } from './album';

const MIX: Orientation[] = [
  'landscape',
  'portrait',
  'square',
  'landscape',
  'landscape',
  'portrait',
  'square',
];
const photo = (n: number, over: Partial<AlbumInput> = {}): AlbumInput => ({
  id: `p${n}`,
  soubor: `p${n}.jpg`,
  alt: `Photo ${n}`,
  orientation: MIX[(n * 3 + (n >> 2)) % MIX.length]!,
  ...over,
});
const many = (n: number, over: Partial<AlbumInput> = {}) =>
  Array.from({ length: n }, (_, i) => photo(i, over));
const flat = (pages: ReturnType<typeof albumPages>) => pages.flatMap((p) => p.slots);

describe('albumPages', () => {
  it('every photo lands once, in order', () => {
    for (const n of [1, 7, 50]) {
      const input = many(n);
      expect(flat(albumPages('tabor-2026', input)).map((s) => s.photo.id)).toEqual(
        input.map((p) => p.id),
      );
    }
    expect(albumPages('tabor-2026', [])).toEqual([]);
  });

  it('a page holds one to four photos and a template that fits their orientation', () => {
    const count = { jedna: 1, 'dve-pod-sebou': 2, 'dve-vedle': 2, tri: 3, ctyri: 4 } as const;
    for (const page of albumPages('tabor-2026', many(120))) {
      const o = page.slots.map((s) => s.photo.orientation);
      expect(o.length).toBeGreaterThanOrEqual(1);
      expect(o.length).toBeLessThanOrEqual(4);
      expect(o.length).toBeLessThanOrEqual(count[page.template]);
      const landscapes = o.filter((x) => x === 'landscape').length;
      if (page.template === 'jedna') expect(o).toEqual(['landscape']);
      if (page.template === 'dve-pod-sebou') expect(landscapes).toBe(2);
      if (page.template === 'dve-vedle') expect(landscapes).toBe(0);
      if (page.template === 'tri') {
        expect(landscapes).toBe(1);
        expect(o.filter((x) => x === 'square')).toHaveLength(2);
      }
      if (page.template === 'ctyri') expect(landscapes).toBe(0);
      expect(new Set(page.slots.map((s) => s.area)).size).toBe(page.slots.length);
    }
  });

  it('uses every template on a long mixed album, and copes with three portraits left', () => {
    const templates = new Set(albumPages('tabor-2026', many(400)).map((p) => p.template));
    expect(templates.size).toBe(5);
    const portraits = Array.from({ length: 3 }, (_, i) =>
      photo(i, { orientation: 'portrait' as const }),
    );
    const pages = albumPages('x', portraits);
    expect(flat(pages)).toHaveLength(3);
    expect(pages.every((p) => p.template === 'dve-vedle')).toBe(true);
  });

  it('a landscape or portrait photo is never squared, unless four instax share a page', () => {
    for (const page of albumPages('tabor-2026', many(200))) {
      for (const s of page.slots) {
        if (s.photo.orientation === 'square') expect(s.frame).toBe('instax');
        else if (page.template === 'ctyri' && s.photo.orientation === 'portrait')
          expect(s.frame).toBe('instax');
        else expect(s.frame).toBe('classic');
      }
    }
  });

  it('a hand-picked frame and filter win', () => {
    const input = [
      photo(0, { orientation: 'landscape', ramecek: 'instax', filtr: 'cb' }),
      ...many(30).slice(1),
    ];
    const first = flat(albumPages('a', input))[0]!;
    expect(first.frame).toBe('instax');
    const input2 = many(40, { orientation: 'landscape', filtr: 'teply' });
    expect(flat(albumPages('a', input2)).every((s) => s.filtr === 'teply')).toBe(true);
    const input3 = many(40, { orientation: 'square', ramecek: 'classic' });
    expect(flat(albumPages('a', input3)).every((s) => s.frame === 'classic')).toBe(true);
  });

  it('filters only on classic prints, roughly in the given shares', () => {
    const slots = flat(albumPages('shares', many(400, { orientation: 'landscape' })));
    const share = (f: string) => (slots.filter((s) => s.filtr === f).length / slots.length) * 100;
    expect(Math.abs(share('zadny') - 50)).toBeLessThanOrEqual(8);
    expect(Math.abs(share('teply') - 20)).toBeLessThanOrEqual(8);
    expect(Math.abs(share('vybledly') - 20)).toBeLessThanOrEqual(8);
    expect(Math.abs(share('cb') - 10)).toBeLessThanOrEqual(8);
    for (const s of flat(albumPages('shares', many(200)))) {
      if (s.frame === 'instax' && !s.photo.filtr) expect(s.filtr).toBe('zadny');
    }
  });

  it('at most two strips of tape on a page, and some on most pages', () => {
    const pages = albumPages('tape', many(200));
    for (const page of pages) {
      expect(page.slots.filter((s) => s.tape).length).toBeLessThanOrEqual(MAX_TAPE_PER_PAGE);
    }
    expect(pages.some((p) => p.slots.some((s) => s.tape))).toBe(true);
    expect(pages.some((p) => p.slots.some((s) => !s.tape))).toBe(true);
  });

  it('neighbours lean opposite ways, and only the single photo page sits straight', () => {
    for (const page of albumPages('tilt', many(150))) {
      page.slots.forEach((s, i) => {
        expect(s.tilt === 'none').toBe(page.template === 'jedna');
        if (i > 0) expect(s.tiltSign).toBe(-page.slots[i - 1]!.tiltSign);
      });
    }
  });

  it('the same album lays out the same way every build', () => {
    const input = many(60);
    const first = albumPages('tabor-2026', input);
    albumPages('vikendovka-2025', many(33));
    expect(albumPages('tabor-2026', input)).toEqual(first);
    expect(albumPages('vikendovka-2025', input)).not.toEqual(first);
  });

  it('an instax never takes a filter, not even a hand-picked one', () => {
    const input = many(40, { orientation: 'square', filtr: 'cb' });
    const slots = flat(albumPages('a', input));
    expect(slots.every((s) => s.frame === 'instax' && s.filtr === 'zadny')).toBe(true);
    const hand = flat(
      albumPages('a', [photo(0, { orientation: 'landscape', ramecek: 'instax', filtr: 'teply' })]),
    );
    expect(hand[0]!.filtr).toBe('zadny');
  });

  it('page seeds do not collide across albums with digits in their names', () => {
    // without a separator, ('x', page 11 + k) and ('x1', page 1 + k) shared one seed
    const input = many(60, { orientation: 'landscape' });
    const view = (pages: ReturnType<typeof albumPages>) =>
      JSON.stringify(
        pages.map((p) => [p.template, p.slots.map((s) => [s.tilt, s.tiltSign, s.tape])]),
      );
    expect(view(albumPages('x', input).slice(11, 20))).not.toBe(
      view(albumPages('x1', input).slice(1, 10)),
    );
  });

  describe('degenerate runs', () => {
    const runs: Record<string, Orientation[]> = {
      '50 landscapes': Array(50).fill('landscape'),
      '50 portraits': Array(50).fill('portrait'),
      'alternating portrait and landscape': Array.from({ length: 50 }, (_, i) =>
        i % 2 ? 'landscape' : 'portrait',
      ),
      'a tail of three portraits': [...Array(6).fill('landscape'), ...Array(3).fill('portrait')],
    };
    for (const [name, orientations] of Object.entries(runs)) {
      it(name, () => {
        const input = orientations.map((orientation, i) => photo(i, { orientation }));
        const pages = albumPages('run', input);
        expect(pages.every((p) => p.slots.length >= 1 && p.slots.length <= 4)).toBe(true);
        expect(flat(pages).map((s) => s.photo.id)).toEqual(input.map((p) => p.id));
        for (const page of pages)
          for (const s of page.slots)
            if (s.photo.orientation !== 'square' && s.frame === 'instax')
              expect(page.template === 'ctyri' && s.photo.orientation === 'portrait').toBe(true);
      });
    }
  });

  it('adding a photo at the end changes no page but the last two', () => {
    for (const n of [5, 17, 50, 81]) {
      const input = many(n);
      const before = albumPages('append', input);
      const after = albumPages('append', [...input, photo(n)]);
      const keep = before.length - 2;
      expect(after.slice(0, keep)).toEqual(before.slice(0, keep));
    }
  });
});
