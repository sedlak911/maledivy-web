import { defineConfig, devices } from '@playwright/test';

// Not 4321, where `make dev` runs, and not 4399, where the built site is served for tests/shots.
const PORT = 4398;

/**
 * The scene panel lives only in the dev toolbar, so it is tested against `astro dev` itself. Run it
 * after the builds of tests/shots, never beside them: a build under a running dev server breaks it.
 */
export default defineConfig({
  testDir: './tests/dev',
  outputDir: './test-results/dev',
  fullyParallel: true,
  retries: 0,
  reporter: [['list']],
  use: {
    timezoneId: 'Europe/Prague',
    baseURL: `http://127.0.0.1:${PORT}`,
    locale: 'cs-CZ',
    colorScheme: 'light',
  },
  webServer: {
    // Astro 7 sends dev to the background when it sees an AI agent, and Playwright then reports
    // "exited early"; without the variable it stays in the foreground. --ignore-lock lets it run
    // beside `make dev` without taking that one's lock file or stopping it.
    command: `env -u CLAUDECODE npx astro dev --ignore-lock --host 127.0.0.1 --port ${PORT}`,
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: false,
    env: { ...process.env, LAB_ENABLED: '1' },
    timeout: 120_000,
  },
  projects: [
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
