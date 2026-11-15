import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { type Browser, expect, test } from '@playwright/test';
import {
  BUDGET,
  type BudgetKey,
  checkExceptions,
  OVER_BUDGET,
  PROFILES,
} from '../../tools/lib/budget';
import type { WeatherSample } from '../../src/scripts/weather-samples';
import { sitemapPaths } from '../../tools/sitemap';
import { type ByteKind, measurePage, type PageMeasure } from './measure';

/**
 * DESIGN.md § Accessibility & Performance, table Rozpočet, on the production build the webServer of
 * playwright.perf.config.ts has just made: every page of its sitemap on a phone over Fast 4G and
 * Slow 4G (plan 7B, decisions 1, 2 and 4), the landing also at night, in rain and in snow. A value over its budget is held to the ceiling of its
 * exception in tools/lib/budget.ts.
 */
const DIST = 'node_modules/.cache/dist-perf';
const paths = sitemapPaths(readFileSync(`${DIST}/sitemap.xml`, 'utf8'));
const NOON = new Date('2026-11-15T12:00:00+01:00');
const NIGHT = new Date('2026-11-15T22:00:00+01:00');

/** the budget, or the ceiling of its exception */
const limit = (key: BudgetKey): number => OVER_BUDGET[key]?.ceiling ?? BUDGET[key];

const median = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle]! : (sorted[middle - 1]! + sorted[middle]!) / 2;
};

type Row = {
  name: string;
  lcpMs: number;
  lcpRuns: number[];
  lcpSlowMs: number;
  lcpElement: string;
  clsFast: number;
  clsSlow: number;
  /** the first view in Fast 4G, the largest of its runs */
  fast: PageMeasure;
};
const rows: Row[] = [];

/** LCP is the median of three runs at most, another one only while the median so far overflows */
async function measure(
  browser: Browser,
  path: string,
  at: Date,
  name = path,
  weather?: WeatherSample,
): Promise<Row> {
  const runs: PageMeasure[] = [];
  do runs.push(await measurePage(browser, path, PROFILES.fast4g, at, weather));
  while (runs.length < 3 && median(runs.map((run) => run.lcpMs)) > limit('lcpMs'));
  const slow = await measurePage(browser, path, PROFILES.slow4g, at, weather);
  const largest = (pick: (run: PageMeasure) => number) => Math.max(...runs.map(pick));
  const row: Row = {
    name,
    lcpMs: median(runs.map((run) => run.lcpMs)),
    lcpRuns: runs.map((run) => run.lcpMs),
    lcpSlowMs: slow.lcpMs,
    lcpElement: runs.at(-1)!.lcpElement,
    clsFast: largest((run) => run.cls),
    clsSlow: slow.cls,
    fast: {
      ...runs.at(-1)!,
      bytes: Object.fromEntries(
        (Object.keys(runs[0]!.bytes) as ByteKind[]).map((kind) => [
          kind,
          largest((run) => run.bytes[kind]),
        ]),
      ) as PageMeasure['bytes'],
    },
  };
  rows.push(row);
  return row;
}

function holdToBudget(row: Row) {
  const { fast } = row;
  expect
    .soft(row.lcpMs, `LCP in Fast 4G, runs ${row.lcpRuns.join(', ')} ms`)
    .toBeLessThanOrEqual(limit('lcpMs'));
  expect.soft(row.clsFast, 'CLS in Fast 4G').toBeLessThanOrEqual(limit('cls'));
  expect.soft(row.clsSlow, 'CLS in Slow 4G').toBeLessThanOrEqual(limit('cls'));
  expect.soft(fast.bytes.font, 'font bytes').toBeLessThanOrEqual(limit('fontBytes'));
  expect
    .soft(fast.fontFamilies.length, `font families: ${fast.fontFamilies.join(', ')}`)
    .toBeLessThanOrEqual(limit('fontFamilies'));
  expect
    .soft(fast.fontPreloads.length, `preloaded fonts: ${fast.fontPreloads.join(', ')}`)
    .toBeLessThanOrEqual(limit('fontPreloads'));
  expect
    .soft(fast.bytes.image, 'image bytes of the first view')
    .toBeLessThanOrEqual(limit('imageFirstViewBytes'));
}

const kB = (bytes: number) => `${(bytes / 1000).toFixed(1).replace('.', ',')} kB`;
const s = (ms: number) => `${(ms / 1000).toFixed(2).replace('.', ',')} s`;
const cls = (value: number) => value.toFixed(3).replace('.', ',');

function report(): string {
  const head = [
    '| Stránka | LCP Fast 4G | LCP Slow 4G | Prvek LCP | CLS Fast 4G | CLS Slow 4G | HTML | CSS | JS | Fonty | Obrázky | Jiné |',
    '|---|---|---|---|---|---|---|---|---|---|---|---|',
  ];
  const body = rows.map(({ name, lcpMs, lcpSlowMs, lcpElement, clsFast, clsSlow, fast }) => {
    const { document, stylesheet, script, font, image, other } = fast.bytes;
    return `| \`${name}\` | ${s(lcpMs)} | ${s(lcpSlowMs)} | \`${lcpElement}\` | ${cls(clsFast)} | ${cls(clsSlow)} | ${[document, stylesheet, script, font, image, other].map(kB).join(' | ')} |`;
  });
  const most = maxima();
  return [
    '# Rozpočet výkonu, `make perf`',
    '',
    'Produkční sestavení s gzipem jako nginx, telefon 390 × 844 při DPR 2, CPU 4×; LCP je medián nejvýš tří běhů ve Fast 4G, bajty jsou první pohled ve Fast 4G (`encodedDataLength`).',
    '',
    ...head,
    ...body,
    '',
    `Maximum přes stránky: fonty ${most.fontBytes} B, rodin ${most.fontFamilies}, preloadů ${most.fontPreloads}; obrázky na první pohled ${most.imageFirstViewBytes} B; LCP ${Math.round(most.lcpMs)} ms; CLS ${most.cls.toFixed(4)}.`,
    '',
  ].join('\n');
}

/** the largest value over every page, as checkExceptions takes it */
function maxima() {
  const most = (pick: (row: Row) => number) => Math.max(...rows.map(pick));
  return {
    lcpMs: most((row) => row.lcpMs),
    cls: most((row) => Math.max(row.clsFast, row.clsSlow)),
    fontBytes: most((row) => row.fast.bytes.font),
    fontFamilies: most((row) => row.fast.fontFamilies.length),
    fontPreloads: most((row) => row.fast.fontPreloads.length),
    imageFirstViewBytes: most((row) => row.fast.bytes.image),
  };
}

test.describe('the performance budget', () => {
  test.describe.configure({ mode: 'serial' });

  for (const path of paths) {
    test(`${path} keeps the budget (DESIGN.md § Rozpočet)`, async ({ browser }) => {
      holdToBudget(await measure(browser, path, NOON));
    });
  }

  // the night brings other pieces to the hero, the moon among them (plan 7B, Review Focus 2)
  test('the landing at night keeps the same budgets', async ({ browser }) => {
    holdToBudget(await measure(browser, '/', NIGHT, '/ ve 22:00'));
  });

  // rain and snow bring pieces of their own to the hero (ADR 0028 § Co se neměří): the reading is
  // served by the test, as fresh as the fixed clock, so that the hero keeps the scene
  test('the landing in rain and in snow keeps the same budgets', async ({ browser }) => {
    for (const [sample, name, scene] of [
      ['dest', '/ v dešti', 'dest'],
      ['snih', '/ ve sněhu', 'snih'],
    ] as const) {
      const row = await measure(browser, '/', NOON, name, sample);
      expect(row.fast.hero, `${name}: the hero state`).toEqual({ state: 'ok', weather: scene });
      holdToBudget(row);
    }
  });

  test('every exception to the budget is still needed and tight', () => {
    expect(paths.length, 'the sitemap of the build lists its pages').toBeGreaterThan(0);
    expect(rows.length, 'every page measured').toBe(paths.length + 3);
    expect(checkExceptions(maxima())).toEqual([]);
  });

  // the report of what was measured, also when a page broke the run off
  // eslint-disable-next-line no-empty-pattern -- Playwright hands testInfo second
  test.afterAll(async ({}, testInfo) => {
    if (rows.length === 0) return;
    const text = report();
    mkdirSync(testInfo.project.outputDir, { recursive: true });
    writeFileSync(join(testInfo.project.outputDir, 'report.md'), text);
    console.log(`\n${text}`);
  });
});
