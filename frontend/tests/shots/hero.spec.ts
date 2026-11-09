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

/** where the top edge of the sheet reaches the top of the window */
const trackEnd = (page: Page) =>
  page.evaluate(() => {
    const first = document.querySelector('.first-screen')!;
    const margin = parseFloat(getComputedStyle(first).marginBlockEnd);
    return first.getBoundingClientRect().bottom + window.scrollY + margin;
  });

async function scrollTrack(page: Page, fraction: number) {
  const end = await trackEnd(page);
  await page.evaluate(
    (top) => window.scrollTo({ top, behavior: 'instant' }),
    Math.round(end * fraction),
  );
}

const matrix = (page: Page, selector: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((el) => {
      const m = new DOMMatrix(getComputedStyle(el).transform);
      return { scale: Math.hypot(m.a, m.b), angle: (Math.atan2(m.b, m.a) * 180) / Math.PI };
    });

const visibility = (page: Page, selector: string) =>
  page.locator(selector).evaluate((el) => getComputedStyle(el).visibility);

test.describe('the scroll', () => {
  test('the script turns the collage fixed without a jump', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await expect(page.locator('html')).toHaveClass(/hero-anim/);
    await expect(page.locator('.hero-group--back')).toHaveCSS('position', 'fixed');
    await expect(page.locator('.hero-group--front')).toHaveCSS('position', 'fixed');
    const beach = await page.evaluate(() => {
      const rect = () => document.querySelector('.hero-beach')!.getBoundingClientRect().top;
      const fixed = rect();
      document.documentElement.classList.remove('hero-anim');
      const still = rect();
      document.documentElement.classList.add('hero-anim');
      return { fixed, still };
    });
    expect(Math.abs(beach.fixed - beach.still)).toBeLessThanOrEqual(1);
  });

  for (const [width, height] of [
    [390, 844],
    [1440, 900],
  ] as const) {
    test(`loading shifts nothing at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.addInitScript(() => {
        const shifts = ((window as unknown as { shifts: number[] }).shifts = []) as number[];
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            shifts.push((entry as unknown as { value: number }).value);
          }
        }).observe({ type: 'layout-shift', buffered: true });
      });
      await open(page);
      await page.waitForTimeout(500);
      const total = await page.evaluate(() =>
        (window as unknown as { shifts: number[] }).shifts.reduce((a, b) => a + b, 0),
      );
      expect(total).toBeLessThanOrEqual(0.05);
    });
  }

  const END: [string, number, number?][] = [
    ['.hero-sky', 1.05],
    ['.hero-sun', 1.3],
    ['.hero-sea', 1.15],
    ['.hero-beach', 1.5],
    ['.hero-palm--left', 1.8, -8],
    ['.hero-palm--right', 1.8, 8],
    ['.hero-clouds', 1.4],
  ];

  test('each layer ends where DESIGN.md says', async ({ page }) => {
    await open(page);
    await scrollTrack(page, 1);
    await page.waitForTimeout(800);
    for (const [selector, scale, angle] of END) {
      const end = await matrix(page, selector);
      expect(Math.abs(end.scale - scale), selector).toBeLessThanOrEqual(0.02);
      if (angle !== undefined) expect(Math.abs(end.angle - angle), selector).toBeLessThan(0.5);
    }
  });

  test('the bands stack as designed', async ({ page }) => {
    await open(page);
    const z = (selector: string) =>
      page
        .locator(selector)
        .first()
        .evaluate((el) => getComputedStyle(el).zIndex);
    expect(await z('.hero-group--back')).toBe('0');
    expect(await z('.sheet')).toBe('1');
    expect(await z('.hero-group--front')).toBe('2');
    expect(await z('.hero__content')).toBe('3');
  });

  test('the hero is gone at the end of the track', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await scrollTrack(page, 1);
    await expect.poll(() => visibility(page, '.hero-group--front')).toBe('hidden');
    await expect.poll(() => visibility(page, '.hero-group--back')).toBe('hidden');
    const inSheet = await page.evaluate(() =>
      Boolean(document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest('.sheet')),
    );
    expect(inSheet).toBe(true);
  });

  test('the front group is gone by 92 % of the track', async ({ page }) => {
    await open(page);
    await scrollTrack(page, 0.93);
    await expect.poll(() => visibility(page, '.hero-group--front')).toBe('hidden');
  });

  test('half way the beach still lies over the sheet', async ({ page }) => {
    await open(page);
    await scrollTrack(page, 0.5);
    await page.waitForTimeout(800);
    expect(await visibility(page, '.hero-group--front')).toBe('visible');
    expect(await visibility(page, '.hero-group--back')).toBe('visible');
  });

  test('scrolling back rebuilds the collage', async ({ page }) => {
    await open(page);
    await scrollTrack(page, 1);
    await page.waitForTimeout(800);
    await scrollTrack(page, 0);
    await expect.poll(async () => (await matrix(page, '.hero-beach')).scale).toBe(1);
    await expect.poll(() => visibility(page, '.hero-group--front')).toBe('visible');
    await expect.poll(() => visibility(page, '.hero-group--back')).toBe('visible');
  });

  test('will-change lasts only as long as the hero', async ({ page }) => {
    await open(page);
    const willChange = () =>
      page.locator('.hero-beach').evaluate((el) => getComputedStyle(el).willChange);
    expect(await willChange()).toBe('transform');
    await scrollTrack(page, 1);
    await expect.poll(willChange).toBe('auto');
    await scrollTrack(page, 0);
    await expect.poll(willChange).toBe('transform');
  });

  test('no ancestor breaks the fixed layers (rule R7)', async ({ page }) => {
    await open(page);
    const broken = await page.evaluate(() => {
      const found: string[] = [];
      for (const group of document.querySelectorAll('.hero-group')) {
        for (let el = group.parentElement; el; el = el.parentElement) {
          const s = getComputedStyle(el);
          if (
            s.transform !== 'none' ||
            s.filter !== 'none' ||
            s.perspective !== 'none' ||
            s.contain !== 'none'
          ) {
            found.push(el.tagName);
          }
        }
      }
      return found;
    });
    expect(broken).toEqual([]);
  });

  test('reduced motion runs nothing', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page);
    await expect(page.locator('html')).not.toHaveClass(/hero-anim/);
    await expect(page.locator('.hero-group--front')).toHaveCSS('position', 'absolute');
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    const first = (await page.locator('.first-screen').boundingBox())!;
    const sheet = (await page.locator('.sheet').first().boundingBox())!;
    expect(first.y + first.height - sheet.y).toBeGreaterThanOrEqual(16);
  });

  test('changing the setting on a running page undoes it all', async ({ page }) => {
    await open(page);
    await scrollTrack(page, 0.4);
    await page.waitForTimeout(800);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(page.locator('html')).not.toHaveClass(/hero-anim/);
    await expect(page.locator('.hero-group--front')).toHaveCSS('position', 'absolute');
    expect((await matrix(page, '.hero-beach')).scale).toBe(1);
  });

  // Review Focus 1
  for (const [label, path] of [
    ['the FAQ', '/#faq'],
    ['the parents', '/#pro-rodice'],
  ] as const) {
    test(`opening at ${label} never shows the hero over it`, async ({ page }) => {
      await page.addInitScript(() => {
        const seen = ((window as unknown as { seen: number[] }).seen = []) as number[];
        const tick = () => {
          const front = document.querySelector('.hero-group--front');
          if (
            front &&
            document.documentElement.classList.contains('hero-anim') &&
            window.scrollY >= innerHeight * 1.25 &&
            getComputedStyle(front).visibility !== 'hidden'
          ) {
            seen.push(window.scrollY);
          }
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
      await open(page, path);
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(500);
      await page.waitForTimeout(800);
      expect(await visibility(page, '.hero-group--front')).toBe('hidden');
      const seen = await page.evaluate(() => (window as unknown as { seen: number[] }).seen);
      expect(seen).toEqual([]);
    });
  }

  // Review Focus 2
  for (const [width, height] of [
    [390, 844],
    [1440, 900],
  ] as const) {
    test(`tabbing into the sheet is never hidden behind the beach at ${width}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      await page.locator('.hero__actions .paper-button').last().focus();
      for (let i = 0; i < 10; i++) {
        await page.keyboard.press('Tab');
        const inSheet = await page.evaluate(() =>
          Boolean(document.activeElement?.closest('.sheet')),
        );
        if (inSheet) break;
      }
      expect(await page.evaluate(() => Boolean(document.activeElement?.closest('.sheet')))).toBe(
        true,
      );
      await expect
        .poll(() =>
          page.evaluate(() => {
            const active = document.activeElement!;
            const box = active.getBoundingClientRect();
            const hit = document.elementFromPoint(
              box.left + box.width / 2,
              box.top + box.height / 2,
            );
            const front = getComputedStyle(document.querySelector('.hero-group--front')!);
            return active.contains(hit) && front.visibility === 'hidden';
          }),
        )
        .toBe(true);
    });
  }

  test('the hero button jumps to the parents and nothing covers them', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await page.locator('.hero__actions .paper-button').last().click();
    await expect.poll(() => page.evaluate(() => location.hash)).toBe('#pro-rodice');
    await expect
      .poll(() =>
        page.evaluate(() => {
          const target = document.querySelector('#pro-rodice h2, #pro-rodice')!;
          const box = target.getBoundingClientRect();
          const hit = document.elementFromPoint(box.left + 20, box.top + box.height / 2);
          return Boolean(hit?.closest('#pro-rodice'));
        }),
      )
      .toBe(true);
  });

  // Review Focus 4
  test('with the script blocked the page still works', async ({ page }) => {
    await page.route('**/_astro/*.js', (route) => route.abort());
    await open(page);
    await expect(page.locator('html')).not.toHaveClass(/hero-anim/);
    await expect(page.locator('.hero-group--front')).toHaveCSS('position', 'absolute');
    await page.locator('.hero__actions .paper-button').first().click({ trial: true });
    await page.locator('.sheet a').first().click({ trial: true });
  });

  // Review Focus 5
  test('a changing window height leaves no hole', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    const beachBottom = () =>
      page.locator('.hero-beach').evaluate((el) => el.getBoundingClientRect().bottom);
    expect(await beachBottom()).toBeGreaterThanOrEqual(844);
    await scrollTrack(page, 0.3);
    await page.waitForTimeout(800);
    const y = await page.evaluate(() => window.scrollY);
    await page.setViewportSize({ width: 390, height: 900 });
    await page.waitForTimeout(300);
    expect(Math.abs((await page.evaluate(() => window.scrollY)) - y)).toBeLessThanOrEqual(1);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(300);
    expect(Math.abs((await page.evaluate(() => window.scrollY)) - y)).toBeLessThanOrEqual(1);
    await scrollTrack(page, 0);
    await page.setViewportSize({ width: 390, height: 900 });
    await page.waitForTimeout(800);
    expect(await beachBottom()).toBeGreaterThanOrEqual(900);
  });

  // Review Focus 3, the part that needs the script
  test('on a phone on its side the words stay reachable', async ({ page }) => {
    await page.setViewportSize({ width: 844, height: 390 });
    await open(page);
    await page.locator('.hero__actions .paper-button').first().click({ trial: true });
    await page.locator('.hero__actions .paper-button').last().click({ trial: true });
    await scrollTrack(page, 1);
    await expect.poll(() => visibility(page, '.hero-group--front')).toBe('hidden');
  });

  test('the hero runs under the production CSP', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('pageerror', (error) => errors.push(error.message));
    await open(page);
    await expect(page.locator('html')).toHaveClass(/hero-anim/);
    expect(errors).toEqual([]);
  });
});
