import { describe, expect, it } from 'vitest';
import baleni from '../content/baleni.json' with { type: 'json' };
import { paperColumns } from './packing';

const pile = (id: string, things: number, co = 'pyžamo') => ({
  id,
  nadpis: id,
  veci: Array.from({ length: things }, () => ({ co })),
});
const ids = (columns: { id: string }[][]) => columns.map((column) => column.map(({ id }) => id));

describe('paperColumns (ADR 0052)', () => {
  it('no pile is lost and they keep their order, down the columns', () => {
    const { hromadky } = baleni.main;
    const columns = paperColumns(hromadky);
    expect(columns).toHaveLength(4);
    expect(columns.flat()).toEqual(hromadky);
  });

  it('the tallest column is as low as it goes', () => {
    const piles = [pile('a', 2), pile('b', 2), pile('c', 9), pile('d', 2), pile('e', 2)];
    expect(ids(paperColumns(piles, 3))).toEqual([['a', 'b'], ['c'], ['d', 'e']]);
  });

  it('a thing with many words takes more lines than one with few', () => {
    const long = 'pláštěnka do půli lýtek, nepromokavá bunda nestačí';
    const piles = [pile('a', 3), pile('b', 3, long), pile('c', 3)];
    expect(ids(paperColumns(piles, 2))).toEqual([['a'], ['b', 'c']]);
    expect(ids(paperColumns([pile('a', 3), pile('b', 3), pile('c', 3, long)], 2))).toEqual([
      ['a', 'b'],
      ['c'],
    ]);
  });

  it('fewer piles than columns leave no empty column', () => {
    expect(ids(paperColumns([pile('a', 1), pile('b', 1)], 4))).toEqual([['a'], ['b']]);
    expect(paperColumns([], 4)).toEqual([]);
  });
});
