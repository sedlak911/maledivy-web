// Committed (plan 8C): runs the shots against a LAB
// build that is already served on 4398, instead of building twice per run.
//   LAB_ENABLED=1 npx astro build
//   nohup node tools/serve-dist.mjs 4398 dist > /dev/null 2>&1 &
//   npx playwright test -c playwright.fast.config.ts tests/shots/site.spec.ts -g "…"
// Rebuild after every source change (the server reads dist/ from disk).
// Stop it: pkill -f "serve-dist.mjs 4398"
import { defineConfig } from '@playwright/test';
import base from './playwright.config';

export default defineConfig({
  ...base,
  webServer: undefined,
  use: { ...base.use, baseURL: 'http://localhost:4398' },
});
