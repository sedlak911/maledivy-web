/**
 * The performance budget of DESIGN.md § Accessibility & Performance (table Rozpočet), the one place
 * its numbers live; tools/budget.test.ts holds them to the table. tests/perf measures the production
 * build against them (`make perf`), tests/shots/site.spec.ts the CSS, the scripts and the head
 * script. Bytes are what goes over the wire, gzipped as nginx sends it; kB is 1 000 B.
 */
export const BUDGET = {
  lcpMs: 2000,
  inpMs: 150,
  cls: 0.05,
  jsMotionBytes: 60_000,
  jsOtherBytes: 0,
  cssLandingBytes: 30_000,
  headScriptBytes: 2304,
  fontBytes: 120_000,
  fontFamilies: 3,
  fontPreloads: 1,
  imageFirstViewBytes: 250_000,
} as const;

/**
 * The HTML of a page, gzipped at level 6 as nginx sends it (plan 7B, decision 3). Deterministic, so
 * the build holds it (checkPageWeight in tools/site-check.ts), not the browser. The landing page
 * went from 56 to 62 kB with the day at camp (ADR 0042).
 */
export const HTML_BUDGET = { landing: 62_000, page: 40_000 } as const;

export type BudgetKey = keyof typeof BUDGET;

/** what is over its budget today and cannot be mended without the owner (plan 7B, decision 4) */
export type BudgetException = { ceiling: number; why: string; lifts: string };

/**
 * A ceiling is the measured maximum rounded up to 1 000 B. `make perf` fails when a value outgrows
 * it, when it is looser than 1.05 × the maximum, and when the value fits the budget again.
 */
export const OVER_BUDGET: Partial<Record<BudgetKey, BudgetException>> = {
  fontBytes: {
    // 218 738 B on /, /o-nas/ and /kontakty/ (2026-11-15)
    ceiling: 219_000,
    why: 'three families in two subsets each, latin and latin-ext, as the Google provider cuts them',
    lifts:
      "the owner's consent to download a Czech subset (experimental.glyphs of the Google provider)",
  },
  imageFirstViewBytes: {
    // 309 778 B on / in snow, 308 072 B on a clear noon (2026-12-26). It was 307 079 B before what
    // falls from the sky moved out of the page into files, which took 7 kB off its HTML (ADR 0051)
    ceiling: 310_000,
    why: 'the paper textures of the first view (grain, fibre, cardboard, speckle, marker)',
    lifts: "the owner's decision: a finer grain, or a new budget",
  },
};

/** the throttling of a measurement (plan 7B, decision 1): DevTools presets, CPU 4× as Lighthouse */
export type Profile = {
  latencyMs: number;
  downloadBps: number;
  uploadBps: number;
  cpuRate: number;
};

export const PROFILES = {
  /** LCP is held here: a middle Android over 4G */
  fast4g: { latencyMs: 165, downloadBps: 1_012_500, uploadBps: 168_750, cpuRate: 4 },
  /** CLS is held here too; LCP only goes into the report */
  slow4g: { latencyMs: 562.5, downloadBps: 180_000, uploadBps: 84_375, cpuRate: 4 },
} as const satisfies Record<string, Profile>;

const roundUp = (key: BudgetKey, value: number) =>
  key.endsWith('Bytes') ? Math.ceil(value / 1000) * 1000 : value;

/**
 * What is wrong with the exceptions, given the maximum measured over every page; empty when each
 * is still needed and tight.
 */
export function checkExceptions(
  measured: Partial<Record<BudgetKey, number>>,
  exceptions: Partial<Record<BudgetKey, BudgetException>> = OVER_BUDGET,
): string[] {
  const found: string[] = [];
  for (const [name, { ceiling, why, lifts }] of Object.entries(exceptions)) {
    const key = name as BudgetKey;
    const at = `tools/lib/budget.ts OVER_BUDGET.${key}`;
    const value = measured[key];
    if (value === undefined) {
      found.push(`${at}: nothing measured ${key}, so nothing shows the exception is needed`);
    } else if (value <= BUDGET[key]) {
      found.push(
        `${at}: ${value} fits the budget of ${BUDGET[key]} again, delete the exception (it waited for ${lifts})`,
      );
    } else if (value > ceiling) {
      found.push(`${at}: ${value} is over the ceiling of ${ceiling} (${why})`);
    } else if (ceiling > 1.05 * value) {
      found.push(
        `${at}: the ceiling of ${ceiling} is looser than 1.05 × ${value}, tighten it to ${roundUp(key, value)}`,
      );
    }
  }
  return found;
}
