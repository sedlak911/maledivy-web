import { defineConfig } from '@playwright/test';
import base from './playwright.config';

// Not 4321 (`make dev`), 4398 (the fast shots) or 4399 (tests/shots): `make perf` alone runs here.
const PORT = 4396;
const DIST = 'node_modules/.cache/dist-perf';

/**
 * The performance budget (DESIGN.md § Accessibility & Performance) measured on the production
 * build, served gzipped as nginx sends it. The report goes to test-results-perf/report.md, beside
 * test-results/ and not in it, because other Playwright runs wipe that. One worker, so that runs do not take each other's CPU.
 */
export default defineConfig({
  testDir: './tests/perf',
  outputDir: './test-results-perf',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  // a page is measured up to four times, one of them on Slow 4G
  timeout: 180_000,
  reporter: [['list']],
  // no trace: recording one would weigh on what is measured
  use: { ...base.use, trace: 'off', baseURL: `http://localhost:${PORT}` },
  webServer: {
    // the production build of its own, so a run of tests/shots beside it does not swap its files
    command: `LAB_ENABLED= npx astro build --outDir ${DIST} && node tools/serve-dist.mjs ${PORT} ${DIST}`,
    url: `http://localhost:${PORT}/`,
    reuseExistingServer: false,
    timeout: 180_000,
  },
  projects: base.projects!.filter((project) => project.name === 'mobile-390'),
});
