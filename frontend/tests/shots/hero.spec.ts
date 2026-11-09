import { readFileSync } from 'node:fs';
import { expect, type Page, test } from '@playwright/test';

/**
 * The first screen of the landing page. What the content says is in site.spec.ts; here is the
 * collage around it: still without a script, moving with one (DESIGN.md § Motion).
 */
const content = (name: string) => JSON.parse(readFileSync(`src/content/${name}.json`, 'utf8'));
const camp = content('events/tabor-2027');
const site = content('site').main;
const noticeShown = Boolean(
  site.notice && (!site.notice.kdyzStav || site.notice.kdyzStav === camp.stav),
);

const SCREENS = [
  [320, 568],
  [390, 844],
  [1024, 768],
  [1440, 900],
  [844, 390], // a phone on its side: the words are taller than the screen
] as const;

async function open(page: Page, path = '/') {
  await page.goto(path, { waitUntil: 'networkidle' });
}

const rgb = (color: string) =>
  color
    .match(/[\d.]+/g)!
    .slice(0, 3)
    .map(Number);
const brightness = (color: string) => rgb(color).reduce((sum, channel) => sum + channel, 0);

test.describe('the still collage', () => {
  // reduced motion too, so the layout does not hang on what the emulation says about @media (scripting)
  test.use({ javaScriptEnabled: false });
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
  });

  for (const [width, height] of SCREENS) {
    test(`the collage fills the first screen at ${width}×${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      const back = (await page.locator('.hero-group--back').boundingBox())!;
      const sheet = (await page.locator('.sheet').first().boundingBox())!;
      expect(back.y).toBe(0);
      expect(back.y + back.height).toBeGreaterThanOrEqual(height);
      expect(sheet.y, 'no bare table between the collage and the sheet').toBeLessThan(
        back.y + back.height,
      );
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });

    test(`every button can be pressed at ${width}×${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      const buttons = page.locator('.hero__actions .paper-button');
      await expect(buttons).toHaveCount(2);
      await buttons.first().click({ trial: true, timeout: 3000 });
      await buttons.last().click({ trial: true, timeout: 3000 });
    });
  }

  test('the sheet overlaps the beach', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const first = (await page.locator('.first-screen').boundingBox())!;
    const sheet = (await page.locator('.sheet').first().boundingBox())!;
    expect(first.y + first.height - sheet.y).toBeGreaterThanOrEqual(16);
  });

  test('the decoration is hidden from assistive tech', async ({ page }) => {
    await open(page);
    for (const group of ['.hero-group--back', '.hero-group--front']) {
      await expect(page.locator(group)).toHaveAttribute('aria-hidden', 'true');
      await expect(page.locator(`${group} :is(a, button, input, [tabindex])`)).toHaveCount(0);
    }
    await expect(page.locator('h1')).toHaveCount(1);
  });

  test('the pieces are all there', async ({ page }) => {
    const visible = (selector: string) => page.locator(selector).filter({ visible: true }).count();
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    expect(await visible('.hero-cloud')).toBe(7);
    for (const side of ['left', 'right']) {
      expect(await visible(`.hero-palm--${side} .hero-leaf`)).toBe(6);
      expect(await visible(`.hero-palm--${side} .hero-palm__coconut`)).toBe(2);
    }
    expect(await visible('.hero-sun__rays')).toBe(1);
    expect(await visible('.hero-beach')).toBe(1);

    await page.setViewportSize({ width: 390, height: 844 });
    expect(await visible('.hero-cloud')).toBe(4);
    expect(await visible('.hero-palm--left .hero-leaf')).toBe(5);
  });

  test('the clouds start spread over the sky, not stacked at one edge', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const lefts = await page
      .locator('.hero-cloud')
      .evaluateAll((clouds) => clouds.map((cloud) => cloud.getBoundingClientRect().left));
    expect(new Set(lefts.map((x) => Math.round(x / 50))).size).toBeGreaterThanOrEqual(4);
  });

  test('the sea has two tones, the lighter in front', async ({ page }) => {
    await open(page);
    const tone = (track: string) =>
      page
        .locator(`.hero-sea__track--${track} .m__paper`)
        .evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(brightness(await tone('front'))).toBeGreaterThan(brightness(await tone('back')));
  });

  test('a loop would run seamless: the tile sits at the top left of its period', async ({
    page,
  }) => {
    await open(page);
    const mask = await page.locator('.hero-sea__track--front .m__paper').evaluate((el) => {
      const style = getComputedStyle(el);
      return { size: style.maskSize, repeat: style.maskRepeat };
    });
    expect(mask.size.startsWith('1024px')).toBe(true);
    expect(mask.repeat).toContain('repeat');
  });

  test('nothing moves', async ({ page }) => {
    await open(page);
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  });
});

test.describe('the first screen', () => {
  test('it ends on the fold, with the notice and after closing it', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const bottom = async () => {
      const box = (await page.locator('.first-screen').boundingBox())!;
      return box.y + box.height;
    };
    expect(Math.abs((await bottom()) - 900)).toBeLessThanOrEqual(1);
    test.skip(!noticeShown, 'the real pages carry no notice now');
    await page.locator('[data-notice-close]').click();
    await expect(page.locator('.notice-bar')).toBeHidden();
    expect(Math.abs((await bottom()) - 900)).toBeLessThanOrEqual(1);
  });

  test('the nav and the notice lie over the collage', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    for (const selector of ['.site-nav', ...(noticeShown ? ['.notice-bar'] : [])]) {
      const covered = await page.locator(selector).evaluate((el) => {
        const box = el.getBoundingClientRect();
        const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
        return el.contains(hit);
      });
      expect(covered, selector).toBe(true);
    }
  });

  test('printing leaves the collage out', async ({ page }) => {
    await open(page);
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('.hero-group--back')).toBeHidden();
    await expect(page.locator('.hero-group--front')).toBeHidden();
    const height = await page
      .locator('.first-screen')
      .evaluate((el) => getComputedStyle(el).minBlockSize);
    expect(height).toBe('0px');
  });
});
