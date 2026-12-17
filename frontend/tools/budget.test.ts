import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BUDGET, type BudgetKey, checkExceptions, HTML_BUDGET, OVER_BUDGET } from './lib/budget';

/** the rows of the table Rozpočet (mobil, p75) in DESIGN.md § Accessibility & Performance */
const design = readFileSync(new URL('../../DESIGN.md', import.meta.url), 'utf8');
const table = design.split('**Rozpočet (mobil, p75)**')[1]!.trim().split('\n\n')[0]!;
const rows = new Map(
  table
    .split('\n')
    .filter((line) => line.startsWith('|'))
    .map((line) => line.split('|').map((cell) => cell.trim()))
    .map(([, item, goal]) => [item!, goal!]),
);
const row = (item: string) => {
  const goal = rows.get(item);
  if (!goal) throw new Error(`DESIGN.md: no row "${item}" in the table Rozpočet`);
  return goal;
};
/** a number as the table writes it: decimal comma, kB = 1 000 B */
const read = (goal: string, pattern: RegExp) => {
  const found = goal.match(pattern);
  if (!found) throw new Error(`DESIGN.md: "${goal}" does not match ${pattern}`);
  return Number(found[1]!.replace(',', '.'));
};
const KB = 1000;

describe('the performance budget', () => {
  it('the budget is the table in DESIGN.md', () => {
    expect(read(row('LCP'), /≤ ([\d,]+) s/) * 1000).toBe(BUDGET.lcpMs);
    expect(read(row('INP'), /≤ (\d+) ms/)).toBe(BUDGET.inpMs);
    expect(read(row('CLS'), /≤ ([\d,]+)/)).toBe(BUDGET.cls);
    expect(read(row('JS (gzip)'), /≤ (\d+) kB na stránce s pohybem/) * KB).toBe(
      BUDGET.jsMotionBytes,
    );
    expect(read(row('JS (gzip)'), /(\d+) kB na ostatních stránkách/) * KB).toBe(
      BUDGET.jsOtherBytes,
    );
    expect(read(row('CSS (gzip)'), /≤ (\d+) kB na hlavní stránce/) * KB).toBe(
      BUDGET.cssLandingBytes,
    );
    expect(read(row('Fonty'), /≤ (\d+) rodiny/)).toBe(BUDGET.fontFamilies);
    expect(read(row('Fonty'), /≤ (\d+) kB/) * KB).toBe(BUDGET.fontBytes);
    expect(read(row('Fonty'), /(\d+) preload/)).toBe(BUDGET.fontPreloads);
    expect(read(row('Obrázky nad ohybem'), /≤ (\d+) kB/) * KB).toBe(BUDGET.imageFirstViewBytes);
  });

  it('the HTML budget is the table in DESIGN.md', () => {
    expect(read(row('HTML (gzip)'), /≤ (\d+) kB na hlavní stránce/) * KB).toBe(HTML_BUDGET.landing);
    expect(read(row('HTML (gzip)'), /≤ (\d+) kB na ostatních stránkách/) * KB).toBe(
      HTML_BUDGET.page,
    );
  });

  it('the exceptions in DESIGN.md are the ceilings of OVER_BUDGET (Z87)', () => {
    const rowOf: Partial<Record<BudgetKey, string>> = {
      fontBytes: 'Fonty',
      imageFirstViewBytes: 'Obrázky nad ohybem',
    };
    for (const [key, { ceiling }] of Object.entries(OVER_BUDGET)) {
      const item = rowOf[key as BudgetKey];
      expect(item, `${key}: add its row of the table to this test`).toBeDefined();
      expect(read(row(item!), /dnes výjimka do (\d+) kB/) * KB, key).toBe(ceiling);
    }
  });

  it('a table that disagrees with a ceiling is caught', () => {
    expect(
      () => read('Fonty: dnes výjimka do 220 kB', /dnes výjimka do (\d+) kB/) * KB,
    ).not.toThrow();
    expect(read('Fonty: dnes výjimka do 220 kB', /dnes výjimka do (\d+) kB/) * KB).not.toBe(
      OVER_BUDGET.fontBytes!.ceiling,
    );
    expect(() => read('Fonty: bez výjimky', /dnes výjimka do (\d+) kB/)).toThrow(/does not match/);
  });

  it('an exception says why and what lifts it', () => {
    expect(Object.keys(OVER_BUDGET).length).toBeGreaterThan(0);
    for (const [key, exception] of Object.entries(OVER_BUDGET)) {
      expect(exception.why.trim(), `${key}: why`).not.toBe('');
      expect(exception.lifts.trim(), `${key}: what lifts it`).not.toBe('');
      expect(exception.ceiling, `${key}: a ceiling above the budget`).toBeGreaterThan(
        BUDGET[key as BudgetKey],
      );
    }
  });
});

describe('checkExceptions', () => {
  const exceptions = {
    fontBytes: { ceiling: 217_000, why: 'two subsets', lifts: 'the Czech subset' },
  };

  it('a value over its ceiling fails', () => {
    const found = checkExceptions({ fontBytes: 217_001 }, exceptions);
    expect(found).toHaveLength(1);
    expect(found[0]).toMatch(/fontBytes/);
    expect(found[0]).toMatch(/217001/);
    expect(found[0]).toMatch(/217000/);
  });

  it('an exception within the budget must go', () => {
    for (const value of [BUDGET.fontBytes, 90_000]) {
      const found = checkExceptions({ fontBytes: value }, exceptions);
      expect(found).toHaveLength(1);
      expect(found[0]).toMatch(/fontBytes/);
      expect(found[0]).toMatch(/delete the exception/);
      expect(found[0]).toMatch(/the Czech subset/);
    }
  });

  it('a ceiling looser than 1.05 × the measured maximum must be tightened', () => {
    // 217 000 > 1.05 × 206 000 = 216 300
    const found = checkExceptions({ fontBytes: 206_000 }, exceptions);
    expect(found).toHaveLength(1);
    expect(found[0]).toMatch(/fontBytes/);
    expect(found[0]).toMatch(/tighten/);
    // the new ceiling is the maximum rounded up to 1 000 B
    expect(checkExceptions({ fontBytes: 150_001 }, exceptions)[0]).toMatch(/151000/);
  });

  it('a tight exception passes', () => {
    // 217 000 ≤ 1.05 × 206 700 = 217 035, and the value is within the ceiling
    expect(checkExceptions({ fontBytes: 206_700 }, exceptions)).toEqual([]);
    expect(checkExceptions({ fontBytes: 217_000 }, exceptions)).toEqual([]);
    // the exceptions of the site with values at their ceilings
    const atCeiling = Object.fromEntries(
      Object.entries(OVER_BUDGET).map(([key, exception]) => [key, exception.ceiling]),
    );
    expect(checkExceptions(atCeiling)).toEqual([]);
  });

  it('an exception nobody measured is no pass', () => {
    expect(checkExceptions({}, exceptions)).toEqual([expect.stringMatching(/fontBytes/)]);
  });
});
