/**
 * The picture of a shared link: the production landing page at noon in July, without what can only be
 * used on the page itself. From the production build, because the lab shows the sample theme. A photo
 * of a page is not byte for byte repeatable, so the result is committed and `make og` is run by hand.
 *
 * Usage: node tools/generate-og.mjs (from frontend/)
 */
import { chromium } from '@playwright/test';
import { execSync, spawn } from 'node:child_process';

const PORT = 4397;
const DIR = 'node_modules/.cache/dist-prod';

execSync(`npx astro build --outDir ${DIR}`, {
  env: { ...process.env, LAB_ENABLED: '' },
  stdio: 'ignore',
});
const server = spawn('node', ['tools/serve-dist.mjs', String(PORT), DIR], { stdio: 'ignore' });
try {
  await new Promise((resolve) => setTimeout(resolve, 800));
  const browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
  });
  await page.clock.setFixedTime(new Date('2026-07-15T12:00:00+02:00'));
  await page.addInitScript(() => localStorage.setItem('motion-paused', '1'));
  await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'networkidle' });
  await page.addStyleTag({
    content: '.site-nav, .notice-bar, .hero__actions, .hero__corner { visibility: hidden; }',
  });
  await page.evaluate('document.fonts.ready');
  await page.screenshot({ path: 'public/brand/og.jpg', type: 'jpeg', quality: 84 });
  await browser.close();
} finally {
  server.kill();
}
