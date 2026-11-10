import { describe, expect, it } from 'vitest';
import { DESK_PAGES, deskFor, type DeskPage } from './desk';

/** What each page lays on its table (ADR 0012, research/predmety-na-stole.md § 4). */
describe('deskFor', () => {
  it('every page has two to four things on its table, at most two a side', () => {
    for (const page of DESK_PAGES) {
      const items = deskFor(page);
      expect(items.length, page).toBeGreaterThanOrEqual(2);
      expect(items.length, page).toBeLessThanOrEqual(4);
      for (const side of ['start', 'end'] as const) {
        expect(
          items.filter((item) => item.side === side).length,
          `${page} ${side}`,
        ).toBeLessThanOrEqual(2);
      }
      for (const item of items) {
        expect(item.at, page).toBeGreaterThanOrEqual(0);
        expect(item.at, page).toBeLessThan(1);
        expect(Math.abs(item.rotate), page).toBeLessThanOrEqual(25);
      }
    }
  });

  it('the same page lies the same way every build', () => {
    for (const page of DESK_PAGES) expect(deskFor(page)).toEqual(deskFor(page));
    // and two pages do not lie the same way
    expect(deskFor('home').map((item) => item.rotate)).not.toEqual(
      deskFor('notFound').map((item) => item.rotate),
    );
  });

  it('the table follows research/predmety-na-stole.md', () => {
    const kinds = (page: DeskPage) => deskFor(page).map((item) => item.kind);
    expect(kinds('home')).toEqual(['crayons', 'stamp', 'stamp-print', 'scissors']);
    expect(kinds('year')).toEqual(['crayons', 'stamp-print']);
    expect(kinds('news')).toEqual(['glue', 'stamp-print']);
    expect(kinds('gallery')).toEqual(['stamp', 'stamp-print']);
    expect(kinds('about')).toEqual(['glue', 'scissors']);
    expect(kinds('contacts')).toEqual(['pen', 'eraser']);
    expect(kinds('downloads')).toEqual(['scissors', 'glue']);
    expect(kinds('parents')).toEqual(['mess-tin', 'pen']);
    expect(kinds('registration')).toEqual(['pen', 'eraser']);
    expect(kinds('notFound')).toEqual(['stamp', 'stamp-print']);
  });

  it("on the page about us the first thing lies away from the palm leaf over the sheet's end edge", () => {
    // AboutCamp's frond reaches past the sheet's end edge near its top (DESIGN.md § Layout)
    expect(deskFor('about')[0].side).toBe('start');
  });

  it('the sides take turns down the table', () => {
    for (const page of DESK_PAGES) {
      deskFor(page).forEach((item, k, all) => {
        if (k > 0) expect(item.side, page).not.toBe(all[k - 1].side);
        if (k > 0) expect(item.at, page).toBeCloseTo(all[k - 1].at + 0.22, 5);
      });
      expect(deskFor(page)[0].at).toBeCloseTo(0.08, 5);
    }
  });
});
