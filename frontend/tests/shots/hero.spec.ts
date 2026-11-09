import { readFileSync } from 'node:fs';
import { expect, type Page, test } from '@playwright/test';
import sharp from 'sharp';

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

  test('no script, no pause toggle', async ({ page }) => {
    await open(page);
    await expect(page.locator('.hero__motion')).toBeHidden();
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
          const y = window.scrollY;
          // looked at after this frame's callbacks, so it is what gets painted, whichever callback
          // of the page came first; a jump in between belongs to the next frame
          const channel = new MessageChannel();
          channel.port1.onmessage = () => {
            const front = document.querySelector('.hero-group--front');
            if (
              front &&
              document.documentElement.classList.contains('hero-anim') &&
              window.scrollY === y &&
              y >= innerHeight * 1.25 &&
              getComputedStyle(front).visibility !== 'hidden'
            ) {
              seen.push(y);
            }
          };
          channel.port2.postMessage(0);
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

interface Loop {
  name: string;
  durationS: number;
  delayS: number;
  state: string;
  properties: string[];
}

/** the endless animations of the first screen, one row each */
const loops = (page: Page): Promise<Loop[]> =>
  page.evaluate(() =>
    document
      .querySelector('.first-screen')!
      .getAnimations({ subtree: true })
      .filter((a) => a.effect!.getComputedTiming().iterations === Infinity)
      .map((a) => {
        const effect = a.effect as KeyframeEffect;
        const timing = effect.getComputedTiming();
        return {
          name: (effect.target as Element).classList[0]!,
          durationS: Number(timing.duration) / 1000,
          delayS: Number(timing.delay) / 1000,
          state: a.playState,
          properties: effect
            .getKeyframes()
            .flatMap((frame) => Object.keys(frame))
            .filter((key) => !['offset', 'computedOffset', 'easing', 'composite'].includes(key)),
        };
      }),
  );

/** stops every loop and puts the one on `selector` at `time` ms from its start; returns its length */
const seek = (page: Page, selector: string, time: 'start' | 'end') =>
  page.evaluate(
    ({ selector, time }) => {
      for (const a of document.getAnimations()) a.pause();
      const a = document.querySelector(selector)!.getAnimations()[0]!;
      const duration = Number(a.effect!.getComputedTiming().duration);
      a.currentTime = time === 'start' ? 0 : duration - 1;
      return duration;
    },
    { selector, time },
  );

const gap = (
  a: { x: number; y: number; width: number; height: number },
  b: { x: number; y: number; width: number; height: number },
) =>
  Math.max(
    a.x - (b.x + b.width),
    b.x - (a.x + a.width),
    a.y - (b.y + b.height),
    b.y - (a.y + a.height),
  );

test.describe('the idle loops', () => {
  test('everything named in DESIGN.md loops at its speed', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const all = await loops(page);
    const count = (name: string, durationS: number) =>
      all.filter((loop) => loop.name === name && loop.durationS === durationS).length;
    expect(count('hero-cloud', 70)).toBe(3);
    expect(count('hero-cloud', 120)).toBe(4);
    expect(count('hero-sea__track', 70)).toBe(1);
    expect(count('hero-sea__track', 120)).toBe(1);
    expect(count('hero-sea__bob', 8)).toBe(1);
    expect(count('hero-leaf', 3.5)).toBe(12);
    expect(count('hero-sun__breathe', 6)).toBe(1);
    expect(count('hero-sun__rays', 12)).toBe(1);
    expect(all).toHaveLength(24);
  });

  test('the loops move only what the compositor can', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    for (const loop of await loops(page)) {
      for (const property of loop.properties) {
        expect(['translate', 'rotate', 'scale'], loop.name).toContain(property);
      }
    }
  });

  test('every leaf has its own phase', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const delays = (await loops(page))
      .filter((loop) => loop.name === 'hero-leaf')
      .map((loop) => loop.delayS);
    // two palms may share a value by chance; on one palm they are set apart by design
    expect(new Set(delays).size).toBeGreaterThanOrEqual(6);
  });

  test('the sea flows left and the clouds go the other way', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const left = (selector: string) =>
      page
        .locator(selector)
        .first()
        .evaluate((el) => el.getBoundingClientRect().left);
    for (const track of ['.hero-sea__track--front', '.hero-sea__track--back']) {
      await seek(page, track, 'start');
      const before = await left(track);
      await seek(page, track, 'end');
      expect(Math.abs((await left(track)) - before + 1024), track).toBeLessThanOrEqual(1);
    }
    const cloud = '.hero-cloud--near';
    const delta = await page
      .locator(cloud)
      .first()
      .evaluate((el) => {
        const a = el.getAnimations()[0]!;
        a.pause();
        a.currentTime = 1000;
        const before = el.getBoundingClientRect().left;
        a.currentTime = 11000;
        return el.getBoundingClientRect().left - before;
      });
    expect(delta).toBeGreaterThan(0);
  });

  test('one tile of the mask is exactly one step of the loop', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const mask = await page
      .locator('.hero-sea__track--front .m__paper')
      .evaluate((el) => getComputedStyle(el).maskSize);
    expect(mask.startsWith('1024px')).toBe(true);
  });

  for (const track of ['front', 'back']) {
    test(`the ${track} sea has no seam`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await open(page);
      const selector = `.hero-sea__track--${track}`;
      const pixels = async () => {
        const box = (await page.locator('.hero-sea').boundingBox())!;
        const clip = { x: 0, y: box.y, width: 1440, height: 900 - box.y };
        return sharp(await page.screenshot({ clip }))
          .removeAlpha()
          .raw()
          .toBuffer();
      };
      await seek(page, selector, 'start');
      const start = await pixels();
      await seek(page, selector, 'end');
      const end = await pixels();
      let difference = 0;
      for (let i = 0; i < start.length; i++) difference += Math.abs(start[i]! - end[i]!);
      expect(difference / start.length).toBeLessThanOrEqual(1.5);
    });
  }

  test('at most 25 moving layers on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    const layers = await page.evaluate(() => {
      const moving = new Set<Element>();
      const first = document.querySelector('.first-screen')!;
      for (const a of first.getAnimations({ subtree: true })) {
        moving.add((a.effect as KeyframeEffect).target as Element);
      }
      for (const el of first.querySelectorAll('*')) {
        if (getComputedStyle(el).willChange.includes('transform')) moving.add(el);
      }
      return moving.size;
    });
    expect(layers).toBeLessThanOrEqual(25);
  });

  test('the loops stop when the hero has left', async ({ page }) => {
    await open(page);
    const running = async () =>
      (await loops(page)).filter((loop) => loop.state === 'running').length;
    expect(await running()).toBeGreaterThan(0);
    await scrollTrack(page, 1);
    await expect.poll(running).toBe(0);
    await scrollTrack(page, 0);
    await expect.poll(running).toBeGreaterThan(0);
  });

  test('the toggle stops and resumes the loops', async ({ page }) => {
    await open(page);
    const button = page.locator('.hero__motion button');
    await expect(button).toHaveText('Zastavit animace');
    await button.click();
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused');
    await expect(button).toHaveText('Spustit animace');
    expect((await loops(page)).every((loop) => loop.state === 'paused')).toBe(true);
    await button.click();
    await expect(page.locator('html')).not.toHaveAttribute('data-motion', 'paused');
    await expect(button).toHaveText('Zastavit animace');
    expect((await loops(page)).some((loop) => loop.state === 'running')).toBe(true);
  });

  test('a pause survives a reload and a trip down the page', async ({ page }) => {
    await open(page);
    await page.locator('.hero__motion button').click();
    await open(page);
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused');
    await expect(page.locator('.hero__motion button')).toHaveText('Spustit animace');
    const allPaused = async () => (await loops(page)).every((loop) => loop.state === 'paused');
    expect(await allPaused()).toBe(true);
    await scrollTrack(page, 1);
    await page.waitForTimeout(800);
    await scrollTrack(page, 0);
    await page.waitForTimeout(800);
    expect(await allPaused()).toBe(true);
  });

  test('the toggle works where the browser keeps nothing', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.addInitScript(() => {
      const refuse = () => {
        throw new Error('storage is off');
      };
      Storage.prototype.getItem = refuse;
      Storage.prototype.setItem = refuse;
      Storage.prototype.removeItem = refuse;
    });
    await open(page);
    await page.locator('.hero__motion button').click();
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused');
    await page.locator('.hero__motion button').click();
    await expect(page.locator('html')).not.toHaveAttribute('data-motion', 'paused');
    expect(errors).toEqual([]);
  });

  for (const [width, height] of SCREENS) {
    test(`the toggle is a real target out of the way at ${width}×${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      const toggle = page.locator('.hero__motion button');
      const box = (await toggle.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
      for (const selector of ['.hero__slogan', '.hero__actions']) {
        const other = (await page.locator(selector).boundingBox())!;
        expect(gap(box, other), selector).toBeGreaterThanOrEqual(12);
      }
      await toggle.click({ trial: true, timeout: 3000 });
    });
  }

  test('reduced motion: no toggle and no loops', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page);
    await expect(page.locator('.hero__motion')).toBeHidden();
    expect(await loops(page)).toEqual([]);
  });
});

test.describe('the palm', () => {
  /** a point on the left trunk: the toggle lies near the right one */
  const onTrunk = (page: Page) =>
    page.locator('.hero-palm--left .hero-palm__trunk').evaluate((el) => {
      const box = el.getBoundingClientRect();
      // the trunk stands past the fold; the middle of what is on screen
      const y = (box.top + Math.min(box.bottom, window.innerHeight)) / 2;
      return { x: Math.max(box.left + box.width / 2, 8), y };
    });

  async function tapPalm(page: Page, hasTouch: boolean | undefined) {
    const { x, y } = await onTrunk(page);
    if (hasTouch) await page.touchscreen.tap(x, y);
    else await page.mouse.click(x, y);
  }

  /** what `selector` does over the next second, frame by frame */
  const recorded = (page: Page, selector: string) =>
    page.evaluate((sel) => {
      const el = document.querySelector(sel)!;
      const samples: { tx: number; angle: number }[] = [];
      const start = performance.now();
      return new Promise<{ tx: number; angle: number }[]>((done) => {
        const tick = () => {
          const m = new DOMMatrix(getComputedStyle(el).transform);
          samples.push({ tx: m.e, angle: (Math.atan2(m.b, m.a) * 180) / Math.PI });
          if (performance.now() - start < 1000) requestAnimationFrame(tick);
          else done(samples);
        };
        requestAnimationFrame(tick);
      });
    }, selector);

  const coconuts = (page: Page, side: string) =>
    page.locator(`.hero-palm--${side} .hero-palm__coconut`);

  test('tapping a palm shakes it, a little, and it comes back', async ({ page, hasTouch }) => {
    await open(page);
    const trunk = recorded(page, '.hero-palm--left .hero-palm__trunk');
    const crown = recorded(page, '.hero-palm--left .hero-palm__crown');
    await tapPalm(page, hasTouch);
    const [trunkMoves, crownMoves] = await Promise.all([trunk, crown]);
    const reach = Math.max(...trunkMoves.map((sample) => Math.abs(sample.tx)));
    const swing = Math.max(...crownMoves.map((sample) => Math.abs(sample.angle)));
    expect(reach).toBeGreaterThan(0);
    expect(reach).toBeLessThanOrEqual(2.5);
    expect(swing).toBeGreaterThan(0);
    expect(swing).toBeLessThanOrEqual(5.5);
    expect(trunkMoves.at(-1)!.tx).toBe(0);
    expect(crownMoves.at(-1)!.angle).toBe(0);
  });

  test('its coconuts fall once, the other palm keeps its own', async ({ page, hasTouch }) => {
    await open(page);
    await expect(coconuts(page, 'left').first()).toBeVisible();
    await tapPalm(page, hasTouch);
    await expect(coconuts(page, 'left').first()).toBeHidden({ timeout: 3000 });
    await expect(coconuts(page, 'left').last()).toBeHidden({ timeout: 3000 });
    await expect(coconuts(page, 'right').first()).toBeVisible();

    const trunk = recorded(page, '.hero-palm--left .hero-palm__trunk');
    await tapPalm(page, hasTouch);
    const moves = await trunk;
    expect(Math.max(...moves.map((sample) => Math.abs(sample.tx)))).toBeGreaterThan(0);
    await expect(coconuts(page, 'left').first()).toBeHidden();
  });

  test('a coconut falls past the bottom of the window', async ({ page, hasTouch }) => {
    await open(page);
    const coconut = '.hero-palm--left .hero-palm__coconut';
    const falling = page
      .locator(coconut)
      .first()
      .evaluate((el) => {
        const start = performance.now();
        let lowest = 0;
        return new Promise<number>((done) => {
          const tick = () => {
            lowest = Math.max(lowest, el.getBoundingClientRect().top);
            if (performance.now() - start < 2000) requestAnimationFrame(tick);
            else done(lowest);
          };
          requestAnimationFrame(tick);
        });
      });
    await tapPalm(page, hasTouch);
    const height = page.viewportSize()!.height;
    expect(await falling).toBeGreaterThan(height);
  });

  test('paused, the palm stands still', async ({ page, hasTouch }) => {
    await open(page);
    await page.locator('.hero__motion button').click();
    const trunk = recorded(page, '.hero-palm--left .hero-palm__trunk');
    await tapPalm(page, hasTouch);
    expect((await trunk).every((sample) => sample.tx === 0)).toBe(true);
    await expect(coconuts(page, 'left').first()).toBeVisible();
  });

  test('reduced motion, the palm stands still', async ({ page, hasTouch }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page);
    const trunk = recorded(page, '.hero-palm--left .hero-palm__trunk');
    await tapPalm(page, hasTouch);
    expect((await trunk).every((sample) => sample.tx === 0)).toBe(true);
    await expect(coconuts(page, 'left').first()).toBeVisible();
  });

  test('clouds let every tap through', async ({ page }) => {
    await open(page);
    const events = await page
      .locator('.hero-cloud')
      .evaluateAll((clouds) => clouds.map((cloud) => getComputedStyle(cloud).pointerEvents));
    expect(new Set(events)).toEqual(new Set(['none']));
  });

  test('decoration is never focused', async ({ page }) => {
    await open(page);
    for (let i = 0; i < 25; i++) {
      await page.keyboard.press('Tab');
      const inDecoration = await page.evaluate(() =>
        Boolean(document.activeElement?.closest('.hero-group')),
      );
      expect(inDecoration).toBe(false);
    }
  });

  for (const [width, height] of SCREENS) {
    test(`the words win over the palm at ${width}×${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      const wins = await page
        .locator('.hero__actions .paper-button, .hero__motion button')
        .evaluateAll((buttons) =>
          buttons.map((button) => {
            button.scrollIntoView({ block: 'center', behavior: 'instant' });
            const box = button.getBoundingClientRect();
            const hit = document.elementFromPoint(
              box.left + box.width / 2,
              box.top + box.height / 2,
            );
            return button.contains(hit);
          }),
        );
      expect(wins).toEqual([true, true, true]);
    });
  }

  test('a wheel over a palm still scrolls', async ({ page }) => {
    await open(page);
    const { x, y } = await onTrunk(page);
    await page.mouse.move(x, y);
    await page.mouse.wheel(0, 300);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  });

  test('a pointer shows only where a mouse is', async ({ page, hasTouch }) => {
    await open(page);
    const cursor = await page
      .locator('.hero-palm--left .hero-palm__trunk')
      .evaluate((el) => getComputedStyle(el).cursor);
    expect(cursor).toBe(hasTouch ? 'auto' : 'pointer');
  });
});

test.describe('the year in the hero', () => {
  const production = () => readFileSync('node_modules/.cache/dist-prod/index.html', 'utf8');

  test('the theme word lies under the h1, outside it, on paper', async ({ page }) => {
    await open(page);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1 .theme-word')).toHaveCount(0);
    const word = page.locator('.hero__word .theme-word');
    await expect(word).toHaveCount(1);
    await expect(page.locator('.m-paper .theme-word')).toHaveCount(1);
    const below = await page.evaluate(
      () =>
        document.querySelector('.hero__word')!.getBoundingClientRect().top >=
        document.querySelector('h1')!.getBoundingClientRect().top,
    );
    expect(below).toBe(true);
  });

  test('it is set in the theme font, which has really loaded', async ({ page }) => {
    await open(page);
    await page.evaluate(() => document.fonts.ready);
    const loaded = await page.evaluate(() =>
      [...document.fonts].some((face) => /Pirata/.test(face.family) && face.status === 'loaded'),
    );
    expect(loaded).toBe(true);
  });

  test('the prop rocks with the sea and never comes near the words', async ({ page }) => {
    await open(page);
    await expect(page.locator('.hero-sea__bob [data-theme-sample]')).toHaveCount(1);
    for (const [width, height] of [
      [1024, 768],
      [1440, 900],
    ] as const) {
      await page.setViewportSize({ width, height });
      const prop = (await page.locator('.hero-sea__bob [data-theme-sample]').boundingBox())!;
      for (const selector of ['.hero__slogan', '.hero__actions', '.hero__word']) {
        const words = (await page.locator(selector).boundingBox())!;
        const apart =
          prop.x >= words.x + words.width ||
          words.x >= prop.x + prop.width ||
          prop.y >= words.y + words.height ||
          words.y >= prop.y + prop.height;
        expect(apart, `${selector} at ${width}`).toBe(true);
      }
    }
  });

  test('a phone has no room for the prop', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    await expect(page.locator('.hero-sea__bob [data-theme-sample]')).toBeHidden();
  });

  test('the production build shows no theme', () => {
    const html = production();
    for (const sign of ['theme-word', 'data-theme-sample', 'Pirata']) {
      expect(html, sign).not.toContain(sign);
    }
  });
});
