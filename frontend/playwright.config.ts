import { defineConfig, devices } from '@playwright/test';

// Not 4321: `make dev` runs there and Playwright must never screenshot the dev server (toolbar, HMR).
const PORT = 4399;

/** Lab snapshots at the three widths DESIGN.md is judged at: phone, tablet, desktop. */
export default defineConfig({
  testDir: './tests',
  // the dev panel runs against `astro dev` (playwright.dev.config.ts), the performance budget on
  // a production build of its own (playwright.perf.config.ts, `make perf`)
  testIgnore: ['dev/**', 'perf/**'],
  outputDir: './test-results',
  fullyParallel: true,
  retries: 0,
  reporter: [['list']],
  use: {
    timezoneId: 'Europe/Prague',
    baseURL: `http://localhost:${PORT}`,
    locale: 'cs-CZ',
    colorScheme: 'light',
    // a failure leaves a trace to open; retries stay 0 (an unreliable test is fixed, not repeated)
    trace: 'retain-on-failure',
  },
  webServer: {
    // Astro 7 auto-backgrounds dev/preview when it detects an AI agent, which Playwright reports
    // as "exited early"; build the lab and serve dist/ with our own foreground static server. The
    // production build goes first and is thrown away: its integration fails the run on a leak.
    command: `LAB_ENABLED= npx astro build --outDir node_modules/.cache/dist-prod && npx astro build && node tools/serve-dist.mjs ${PORT} dist`,
    url: `http://localhost:${PORT}/lab/paper`,
    reuseExistingServer: false,
    env: { ...process.env, LAB_ENABLED: '1' },
    timeout: 180_000,
  },
  projects: [
    {
      name: 'mobile-390',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 2,
      },
    },
    {
      name: 'tablet-1024',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1024, height: 1366 },
        deviceScaleFactor: 2,
      },
    },
    {
      name: 'desktop-1440',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
        deviceScaleFactor: 2,
      },
    },
  ],
});
