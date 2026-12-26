import type { PackingData } from './schemas';

type Pile = PackingData['hromadky'][number];

/** the letters that fit on one line of a quarter of an A4 sheet, in the small type of the print */
const LINE = 24;
/** a heading and the air round a pile, in lines of its list */
const HEAD = 4;

const linesOf = ({ veci }: Pile): number =>
  veci.reduce(
    (sum, { co, kolik = '' }) => sum + Math.ceil(`${co} ${kolik}`.trim().length / LINE),
    HEAD,
  );

/**
 * The piles of the packing list in the columns of its printed sheet: in their order, the tallest
 * column as low as it goes. The build divides them because a stylesheet cannot: WebKit has no CSS
 * columns on paper and prints the list one pile under another on three sheets (ADR 0052). On the
 * screen the columns are not there (`display: contents`).
 */
export function paperColumns<T extends Pile>(piles: readonly T[], columns = 4): T[][] {
  const heightOf = (column: readonly T[]) => column.reduce((sum, pile) => sum + linesOf(pile), 0);
  const divide = (rest: readonly T[], left: number): T[][] => {
    if (rest.length === 0) return [];
    if (left === 1) return [[...rest]];
    const ways = rest.map((_, i) => [rest.slice(0, i + 1), ...divide(rest.slice(i + 1), left - 1)]);
    const tallest = ways.map((way) => Math.max(...way.map(heightOf)));
    return ways[tallest.indexOf(Math.min(...tallest))]!;
  };
  return divide(piles, columns);
}
