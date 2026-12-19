/**
 * Wallpapers for /ke-stazeni/ (owner, 2026-12-18): the paper scene of the landing page on a summer
 * day with a few clouds, with the camp's name and nothing else on it, for a computer (landscape) and for a phone
 * (portrait). They are photographs of the hero as a browser draws it, so this is no generator of
 * `make assets`: it needs a lab build served on a port (default 4398) and is run by hand,
 * `make wallpapers`, when the scene changes. The files are committed.
 *
 *   LAB_ENABLED=1 npx astro build && node tools/serve-dist.mjs 4398 dist &
 *   node tools/shoot-wallpapers.mjs
 */
import { chromium } from 'playwright';
import sharp from 'sharp';
import { WALLPAPERS } from './lib/wallpapers.mjs';

const port = process.argv[2] ?? '4398';
const SCENE = '/lab/hero/?debug&faze=day&svetlo=day&sezona=summer&pocasi=polojasno&pohyb=0';
/** the scene and the name: no label, no bar, no panel, and the hero as tall as the window */
const BARE = `
  .hero__over, .hero__weather, .site-nav, .notice-bar, .cookie-note,
  .sheet, .page-sheet > :not(.first-screen), [class*='debug'] { display: none !important; }
  html, body { overflow: hidden !important; }
`;

const browser = await chromium.launch();
for (const { file, width, height, scale } of WALLPAPERS) {
  const page = await browser.newPage({
    viewport: { width: width / scale, height: height / scale },
    deviceScaleFactor: scale,
  });
  // noon in July, whatever the day this runs on
  await page.clock.setFixedTime(new Date('2026-07-15T12:00:00+02:00'));
  await page.goto(`http://localhost:${port}${SCENE}`, { waitUntil: 'networkidle' });
  await page.addStyleTag({ content: BARE });
  // the camp's name fades in with the intro of a first opening
  await page.waitForTimeout(4500);
  const shot = await page.screenshot({ type: 'png' });
  await sharp(shot).jpeg({ quality: 86, mozjpeg: true }).toFile(`src/assets/wallpapers/${file}`);
  console.log(file, (await sharp(`src/assets/wallpapers/${file}`).metadata()).size);
  await page.close();
}
await browser.close();
