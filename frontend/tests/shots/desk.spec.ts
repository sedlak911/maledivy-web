import sharp from 'sharp';
import { expect, type Page, test } from './base';

/**
 * The page lies on a kids' table (ADR 0012, DESIGN.md § Stůl a předměty): birch plywood drawn from
 * tokens, a lamp over it at night, and the table slides up between the sea and the beach.
 */
const NIGHT = '2026-07-15T23:30:00';
const PAPER_TABLE = [0xe7, 0xd2, 0xaf];

type Box = { x: number; y: number; width: number; height: number };

/** the mean colour of a part of the window, in css px */
async function meanColour(page: Page, clip: Box): Promise<number[]> {
  const png = await page.screenshot({ clip, scale: 'css' });
  const { data } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const sum = [0, 0, 0];
  for (let i = 0; i < data.length; i += 3) for (let c = 0; c < 3; c++) sum[c] += data[i + c];
  return sum.map((s) => s / (data.length / 3));
}

const luminance = ([r, g, b]: number[]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

/** nothing moves between two screenshots that are compared */
const freeze = (page: Page) =>
  page.evaluate(() => document.getAnimations().forEach((a) => a.pause()));

/** where the top edge of the desk reaches the top of the window (hero.spec.ts) */
const trackEnd = (page: Page) =>
  page.evaluate(() => {
    const first = document.querySelector('.first-screen')!;
    const margin = parseFloat(getComputedStyle(first).marginBlockEnd);
    return first.getBoundingClientRect().bottom + window.scrollY + margin;
  });

async function scrollTo(page: Page, top: number) {
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), Math.round(top));
  // the hero scrubs after the scroll (--hero-scrub)
  await page.waitForTimeout(900);
}

test.describe('the table', () => {
  test('the table is birch plywood in the colour of paper-table', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-1440', 'the margin beside the sheet is widest');
    await page.goto('/o-nas/', { waitUntil: 'networkidle' });
    const image = await page.evaluate(() => getComputedStyle(document.body).backgroundImage);
    expect(image).toContain('wood-1024');
    const sheet = (await page.locator('.desk .sheet').first().boundingBox())!;
    // just under the bar, near the light: the falloff of the light across the table (base.css)
    // darkens the far parts of the table on purpose
    const mean = await meanColour(page, { x: 16, y: 120, width: sheet.x - 32, height: 200 });
    for (let c = 0; c < 3; c++) {
      expect(
        Math.abs(mean[c] - PAPER_TABLE[c]),
        `channel ${c}: ${mean.map(Math.round)}`,
      ).toBeLessThanOrEqual(4);
    }
  });

  test('by day there is no lamp', async ({ page }) => {
    await page.goto('/kontakty/', { waitUntil: 'networkidle' });
    await expect(page.locator('.desk__lamp')).toHaveCSS('display', 'none');
  });

  test('the lamp lights the desk, never the sky above it', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-1440', 'one window is enough for the light');
    await page.clock.setFixedTime(new Date(NIGHT));
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page.locator('html')).toHaveAttribute('data-lighting', 'night');
    const lamp = page.locator('.desk__lamp');
    await expect(lamp).not.toHaveCSS('display', 'none');

    // halfway up the track the desk is still coming: the sky above its edge keeps its own light
    await scrollTo(page, (await trackEnd(page)) * 0.5);
    await freeze(page);
    const top = (await page.locator('.desk').boundingBox())!.y;
    const sky = { x: 560, y: Math.max(0, top - 40), width: 320, height: 24 };
    const lit = luminance(await meanColour(page, sky));
    await page.addStyleTag({ content: '.desk__lamp { display: none !important; }' });
    const unlit = luminance(await meanColour(page, sky));
    expect(Math.abs(lit - unlit), `sky ${lit} with the lamp, ${unlit} without`).toBeLessThanOrEqual(
      2,
    );
  });

  test('under the lamp the desk is lighter near the light than in the far corner', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-1440', 'one window is enough for the light');
    await page.clock.setFixedTime(new Date(NIGHT));
    await page.goto('/kontakty/', { waitUntil: 'networkidle' });
    await expect(page.locator('html')).toHaveAttribute('data-lighting', 'night');
    await scrollTo(page, 400);
    // light-x 0.2 at night: the lamp stands at the upper left; both patches are bare table
    const sheet = (await page.locator('.desk .sheet').first().boundingBox())!;
    const near = luminance(await meanColour(page, { x: 16, y: 100, width: 64, height: 64 }));
    const far = luminance(
      await meanColour(page, { x: sheet.x + sheet.width + 16, y: 820, width: 64, height: 64 }),
    );
    expect(near - far, `near ${near}, far ${far}`).toBeGreaterThanOrEqual(12);
  });

  test('the desk goes back to paper by tokens alone', async ({ page }) => {
    await page.goto('/o-nas/', { waitUntil: 'networkidle' });
    await page.addStyleTag({
      content: `:root {
        --tex-table: var(--tex-formation);
        --tex-table-size: var(--tex-formation-size);
        --tex-strength-table: 0.15;
        --table-relief: 1;
      }`,
    });
    const s = await page.evaluate(() => ({
      body: getComputedStyle(document.body).backgroundImage,
      desk: getComputedStyle(document.querySelector('.desk')!).backgroundImage,
      relief: +getComputedStyle(document.body, '::before').opacity,
      deskRelief: +getComputedStyle(document.querySelector('.desk')!, '::before').opacity,
    }));
    expect(s.body).toContain('formation-1024');
    expect(s.desk).toContain('formation-1024');
    expect(s.relief).toBeGreaterThan(0);
    expect(s.deskRelief).toBeGreaterThan(0);
  });
});
