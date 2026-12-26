import { INTRO_MS } from '../../src/scripts/bar-arrived';
import { readFileSync } from 'node:fs';
import { type Browser, expect, type Page, test, type TestInfo } from './base';
import sharp from 'sharp';
import { retryHung } from '../../tools/lib/retry';
import {
  calm,
  choose,
  clickInBar,
  cookieNoteClosed,
  GEAR,
  openSettings,
  productionPage,
  scrollTrack,
  stopClock,
  trackSettled,
} from './helpers';

/**
 * The first screen of the landing page. What the content says is in site-landing.spec.ts; here is the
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

/** the intro of a first opening (ADR 0035) has played: the page scrolls, the name is all there */
async function introOver(page: Page) {
  await expect(page.locator('html')).not.toHaveAttribute('data-intro', {
    timeout: INTRO_MS + 3000,
  });
  // the bar and the cookie note the intro ends with have come in
  await page.waitForTimeout(1200);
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

  test('a material inside the beach keeps its own mask fit', async ({ page }) => {
    await open(page);
    const fit = await page.evaluate(() => {
      const host = document.querySelector('.hero-beach .m-cardboard--cutout .m__paper')!;
      host.insertAdjacentHTML(
        'beforeend',
        '<div class="m m-paper--shape"><div class="m__lift"><div class="m__paper"></div></div></div>',
      );
      return getComputedStyle(host.querySelector('.m .m__paper')!).maskSize;
    });
    expect(fit).toBe('contain');
  });

  for (const [width, height] of SCREENS) {
    test(`the collage fills the first screen at ${width}×${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      const back = (await page.locator('.hero-group--back').boundingBox())!;
      const big = (await page.locator('.page-sheet').boundingBox())!;
      expect(back.y).toBe(0);
      expect(back.y + back.height).toBeGreaterThanOrEqual(height);
      expect(big.y, 'no gap between the collage and the big sheet').toBeLessThanOrEqual(
        back.y + back.height + 1,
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

  test('the decoration is hidden from assistive tech', async ({ page }) => {
    await open(page);
    await expect(page.locator('.hero-group--front')).toHaveAttribute('aria-hidden', 'true');
    await expect(page.locator('.hero-group--front :is(a, button, input, [tabindex])')).toHaveCount(
      0,
    );
    // the back group holds the sun's button, so each picture hides itself
    for (const piece of [
      '.hero-sky',
      '.hero-sun__fall',
      '.hero-moon',
      '.hero-clouds--far',
      '.hero-clouds--near',
      '.hero-weather--far',
      '.hero-sea',
    ]) {
      await expect(page.locator(piece)).toHaveAttribute('aria-hidden', 'true');
      await expect(page.locator(`${piece} :is(a, button, input, [tabindex])`)).toHaveCount(0);
    }
    await expect(page.locator('h1')).toHaveCount(1);
  });

  test('the pieces are all there', async ({ page }) => {
    const visible = (selector: string) => page.locator(selector).filter({ visible: true }).count();
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    expect(await visible('.hero-cloud')).toBe(8);
    for (const side of ['left', 'right']) {
      expect(await visible(`.hero-palm--${side} .hero-leaf`)).toBe(6);
      expect(await visible(`.hero-palm--${side} .hero-palm__coconut`)).toBe(2);
    }
    expect(await visible('.hero-sun__rays')).toBe(1);
    expect(await visible('.hero-beach')).toBe(1);

    await page.setViewportSize({ width: 390, height: 844 });
    expect(await visible('.hero-cloud')).toBe(3);
    expect(await visible('.hero-palm--right .hero-leaf')).toBe(5);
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

  test('no script, no gear for the settings', async ({ page }) => {
    await open(page);
    await expect(page.locator(GEAR)).toBeHidden();
  });
});

test.describe('the first screen', () => {
  test('it ends on the fold, with the notice and after closing it', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    // where it ends in the page, so that the scroll which brings the notice in does not count
    const bottom = async () => {
      const box = (await page.locator('.first-screen').boundingBox())!;
      return box.y + box.height + (await page.evaluate(() => window.scrollY));
    };
    expect(Math.abs((await bottom()) - 900)).toBeLessThanOrEqual(1);
    test.skip(!noticeShown, 'only while the real pages carry a notice (site.json)');
    // the notice comes in with the bar, on the first bit of scrolling (P30)
    await page.evaluate(() => window.scrollTo({ top: 120, behavior: 'instant' }));
    await clickInBar(page, '.notice-bar [data-notice-close]');
    await expect(page.locator('.notice-bar')).toBeHidden();
    expect(Math.abs((await bottom()) - 900)).toBeLessThanOrEqual(1);
  });

  test('the notice, and the nav once it has come in, lie over the collage', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    // both come in with the first bit of scrolling (review P30)
    await page.evaluate(() => window.scrollTo({ top: 120, behavior: 'instant' }));
    await page.waitForTimeout(300);
    for (const selector of noticeShown ? ['.site-nav', '.notice-bar'] : ['.site-nav']) {
      const covered = await page.locator(selector).evaluate((el) => {
        const box = el.getBoundingClientRect();
        const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
        return el.contains(hit);
      });
      expect(covered, selector).toBe(true);
    }
  });

  // the owner, 2026-11-10: on a phone the logo was narrower than the slogan under it. A phone on
  // its side is left out: there the height decides and the logo has to stay small
  test('the logo is never narrower than the slogan under it', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile-390', 'it sets its own screens');
    for (const [width, height] of SCREENS.filter(([w, h]) => h > w || w > 1000)) {
      await page.setViewportSize({ width, height });
      await open(page);
      const logo = (await page.locator('.logo--hero').boundingBox())!;
      const slogan = (await page.locator('.hero__slogan').boundingBox())!;
      expect(logo.width, `${width} × ${height}`).toBeGreaterThanOrEqual(slogan.width - 1);
    }
  });

  test('printing leaves the collage out, and the room it slides away in', async ({ page }) => {
    await open(page);
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('.hero-group--back')).toBeHidden();
    await expect(page.locator('.hero-group--front')).toBeHidden();
    const top = await page
      .locator('.page-sheet')
      .evaluate((el) => el.getBoundingClientRect().top + scrollY);
    expect(top).toBe(0);
  });
});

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
    ['.hero-sky', 1.03],
    ['.hero-sun', 1.12],
    ['.hero-sea', 1.08],
    ['.hero-beach', 1.5],
    ['.hero-palm--left', 1.8, -8],
    ['.hero-palm--right', 1.8, 8],
    ['.hero-clouds--near', 1.4],
  ];

  test('each layer ends where DESIGN.md says', async ({ page }) => {
    await open(page);
    await scrollTrack(page, 1);
    for (const [selector, scale, angle] of END) {
      // a phone has one palm
      if (!(await page.locator(selector).first().isVisible())) continue;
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
    expect(await z('.hero__title')).toBe('1');
    // the near weather between the logo and the big sheet (owner 2026-11-10)
    expect(await z('.hero-group--weather')).toBe('2');
    // the big sheet rises between the sea and the beach (ADR 0012, 0016), the column lies on it
    expect(await z('.first-screen + .page-sheet')).toBe('3');
    expect(await z('.hero-group--front')).toBe('4');
    expect(await z('.hero__actions')).toBe('5');
    expect(await z('.sheet')).toBe('6');
  });

  // the owner, 2026-11-10: leaves fell over the event card. The weather falls in front of the logo
  // and behind the page that rises over the scene
  test('the weather falls behind the page that rises over the scene', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await page.addStyleTag({ content: '.hero, .hero * { pointer-events: auto !important; }' });
    const top = await page.evaluate(
      () => document.querySelector('#termin')!.getBoundingClientRect().top + window.scrollY - 240,
    );
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top);
    await trackSettled(page);
    const order = await page.evaluate(() => {
      const card = document.querySelector('#termin')!.getBoundingClientRect();
      const stack = document.elementsFromPoint(card.left + card.width / 2, card.top + 200);
      return {
        card: stack.findIndex((el) => el.closest('#termin')),
        weather: stack.findIndex((el) => el.closest('.hero-weather--near')),
      };
    });
    expect(order.card).toBeGreaterThanOrEqual(0);
    expect(order.weather, 'the weather is there, under the card').toBeGreaterThan(order.card);
  });

  test('the front is gone at the end of the track, the sky stays', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await scrollTrack(page, 1);
    await expect.poll(() => visibility(page, '.hero-group--front')).toBe('hidden');
    expect(await visibility(page, '.hero-group--back')).toBe('visible');
    const inSheet = await page.evaluate(() =>
      Boolean(document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest('.sheet')),
    );
    expect(inSheet).toBe(true);
  });

  test('the front group is gone once the big sheet is up', async ({ page }) => {
    await open(page);
    await scrollTrack(page, 1);
    await expect.poll(() => visibility(page, '.hero-group--front')).toBe('hidden');
  });

  test('half way the beach still lies over the sheet', async ({ page }) => {
    await open(page);
    await scrollTrack(page, 0.5);
    expect(await visibility(page, '.hero-group--front')).toBe('visible');
    expect(await visibility(page, '.hero-group--back')).toBe('visible');
  });

  test('scrolling back rebuilds the collage', async ({ page }) => {
    await open(page);
    await scrollTrack(page, 1);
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
    // the big sheet simply follows the island
    const first = (await page.locator('.first-screen').boundingBox())!;
    const big = (await page.locator('.page-sheet').boundingBox())!;
    expect(Math.abs(first.y + first.height - big.y)).toBeLessThanOrEqual(2);
  });

  test('changing the setting on a running page undoes it all', async ({ page }) => {
    await open(page);
    await scrollTrack(page, 0.4);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(page.locator('html')).not.toHaveClass(/hero-anim/);
    await expect(page.locator('.hero-group--front')).toHaveCSS('position', 'absolute');
    expect((await matrix(page, '.hero-beach')).scale).toBe(1);
  });

  // Review Focus 1, on the real clock: a fixed one replaces requestAnimationFrame as well, and what
  // is seen here would no longer be what gets painted
  for (const [label, path, arrive] of [
    ['about the camp', '/#o-tabore', 'open'],
    ['the camp card', '/#termin', 'open'],
    ['the gallery', '/#galerie', 'open'],
    ['the news', '/#nastenka', 'open'],
    ['about the camp, reloading', '/#o-tabore', 'reload'],
    ['about the camp, coming back', '/#o-tabore', 'back'],
  ] as const) {
    test.describe(() => {
      test.use({ fixedClock: false });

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
        if (arrive === 'reload') await page.reload({ waitUntil: 'networkidle' });
        if (arrive === 'back') {
          await page.goto('/kontakty/', { waitUntil: 'networkidle' });
          await page.goBack({ waitUntil: 'networkidle' });
        }
        await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(500);
        await trackSettled(page);
        expect(await visibility(page, '.hero-group--front')).toBe('hidden');
        // and it got there: a glide stopped on its way leaves the visitor somewhere above it
        const top = await page.evaluate(
          (id) => document.getElementById(id)!.getBoundingClientRect().top / innerHeight,
          path.slice(2),
        );
        expect(top).toBeGreaterThanOrEqual(-0.5);
        expect(top).toBeLessThan(0.5);
        const seen = await page.evaluate(() => (window as unknown as { seen: number[] }).seen);
        expect(seen).toEqual([]);
      });
    });
  }

  test('only a link inside the page glides, never the way to an anchor at load', async ({
    page,
  }) => {
    await open(page, '/lab/hero/');
    const glide = () =>
      page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior);
    expect(await glide()).toBe('auto');
    await page.locator('.tap-link[href="#list"]').focus();
    expect(await glide()).toBe('smooth');
  });

  // Review Focus 2, for what lies in the fixed scene and not in the sheet
  test('deep down the sun takes no focus: it lies behind the sheet', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await page.evaluate(() => window.scrollTo({ top: 2000, behavior: 'instant' }));
    await expect.poll(() => page.locator('.first-screen').getAttribute('data-hero-done')).toBe('');
    await expect(page.locator('.hero-sun__toggle')).toHaveCSS('visibility', 'hidden');
  });

  test('tabbing to the sun on the way down takes the page back up to it', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    await page.evaluate(() => window.scrollTo({ top: 500, behavior: 'instant' }));
    await page.keyboard.press('Tab');
    await page.locator('.hero-sun__toggle').focus();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  });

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
            // the beach stays while the big sheet comes up (review P34): what a key reaches is above it
            return active.contains(hit);
          }),
        )
        .toBe(true);
    });
  }

  test('the hero button takes parents to their page', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await page.locator('.hero__actions .paper-button').last().click();
    await expect(page).toHaveURL(/\/pro-rodice\/$/);
    await expect(page.locator('h1')).toBeVisible();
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

  // code review K3: the hero's modules start one by one. GSAP is bundled into the landing's one
  // module, so its request cannot be blocked alone (ruling R1): what the choreography looks up
  // first breaks instead, a real exception inside it
  test('the weather still comes when the hero script fails', async ({ page }) => {
    const told: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') told.push(message.text());
    });
    const thrown: string[] = [];
    page.on('pageerror', (error) => thrown.push(error.message));
    await page.addInitScript(() => {
      const find = Document.prototype.querySelector;
      Document.prototype.querySelector = function (this: Document, selector: string) {
        if (selector === '.first-screen') throw new Error('the hero script fails');
        return find.call(this, selector);
      } as typeof find;
    });
    const noon = Date.parse('2026-07-15T12:00:00+02:00') / 1000;
    await page.route('**/weather.json', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ cas: noon, teplota: 18, kod: 2, oblacnost: 50, vitr: 8, den: true }),
      }),
    );
    await open(page);
    await expect(page.locator('.hero__weather')).toBeVisible();
    await expect(page.locator('.hero')).toHaveAttribute('data-weather-state', 'ok');
    // the choreography really did not start, and the page says which step failed
    await expect(page.locator('html')).not.toHaveClass(/hero-anim/);
    expect(told.some((text) => text.includes('initHero'))).toBe(true);
    expect(thrown).toEqual([]);
  });

  // Review Focus 5
  test('a changing window height leaves no hole', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    const beachBottom = () =>
      page.locator('.hero-beach').evaluate((el) => el.getBoundingClientRect().bottom);
    expect(await beachBottom()).toBeGreaterThanOrEqual(844);
    await scrollTrack(page, 0.3);
    const y = await page.evaluate(() => window.scrollY);
    await page.setViewportSize({ width: 390, height: 900 });
    await page.waitForTimeout(300);
    expect(Math.abs((await page.evaluate(() => window.scrollY)) - y)).toBeLessThanOrEqual(1);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(300);
    expect(Math.abs((await page.evaluate(() => window.scrollY)) - y)).toBeLessThanOrEqual(1);
    await scrollTrack(page, 0);
    await page.setViewportSize({ width: 390, height: 900 });
    await trackSettled(page);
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

test.describe('the idle loops', () => {
  test('everything named in DESIGN.md loops at its speed', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const all = await loops(page);
    const count = (name: string, durationS: number) =>
      all.filter((loop) => loop.name === name && loop.durationS === durationS).length;
    expect(all.filter((loop) => loop.name === 'hero-cloud')).toHaveLength(8);
    expect(count('hero-camp__flame', 2.4)).toBe(1);
    expect(count('hero-sea__track', 70)).toBe(1);
    expect(count('hero-sea__track', 120)).toBe(1);
    expect(count('hero-sea__bob', 8)).toBe(1);
    expect(count('hero-leaf', 3.5)).toBe(12);
    expect(count('hero-sun__breathe', 6)).toBe(1);
    expect(count('hero-sun__rays', 12)).toBe(1);
    // review P15: the boat and the year's ship ride the waves, each on a beat of its own
    expect(count('hero-boat', 6)).toBe(1);
    expect(count('hero-prop', 7.4)).toBe(1);
    expect(all).toHaveLength(28);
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
      // the cookie note lies over the sea and comes and goes with the bar: it is no part of this
      await cookieNoteClosed(page);
      await open(page);
      // the label fading in over the sea would be the difference
      await introOver(page);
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

  test('the hero has no pause tag any more', async ({ page }) => {
    await open(page);
    await expect(page.locator('.hero__motion')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /animace/i })).toHaveCount(0);
  });

  test('Vypnuté in the settings stops the loops, Zapnuté starts them again', async ({ page }) => {
    await open(page);
    const form = await openSettings(page);
    await choose(form, 'Vypnuté');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused');
    expect((await loops(page)).every((loop) => loop.state === 'paused')).toBe(true);
    await choose(form, 'Zapnuté');
    await expect(page.locator('html')).not.toHaveAttribute('data-motion', 'paused');
    expect((await loops(page)).some((loop) => loop.state === 'running')).toBe(true);
  });

  test('Vypnuté stops the loops before they start, on the next page too', async ({ page }) => {
    await open(page, '/o-nas/');
    await choose(await openSettings(page), 'Vypnuté');
    expect(await page.evaluate(() => localStorage.getItem('motion-paused'))).toBe('1');
    await open(page);
    const all = await page.evaluate(() =>
      document
        .querySelector('.first-screen')!
        .getAnimations({ subtree: true })
        .filter((a) => a.effect!.getComputedTiming().iterations === Infinity)
        .map((a) => ({ state: a.playState, time: Number(a.currentTime) })),
    );
    expect(all.length).toBeGreaterThan(0);
    // paused from their very first frame: none of them has moved on at all
    expect(all.filter((a) => a.state !== 'paused' || a.time > 0)).toEqual([]);
  });

  test('Zapnuté starts them again', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('motion-paused', '1'));
    await open(page);
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused');
    const form = await openSettings(page);
    await expect(form.getByRole('radio', { name: 'Vypnuté' })).toBeChecked();
    await choose(form, 'Zapnuté');
    await expect(page.locator('html')).not.toHaveAttribute('data-motion', 'paused');
    await expect
      .poll(async () => (await loops(page)).some((loop) => loop.state === 'running'))
      .toBe(true);
    expect(await page.evaluate(() => localStorage.getItem('motion-paused'))).toBe('0');
  });

  test('a pause survives a reload and a trip down the page', async ({ page }) => {
    await open(page);
    await choose(await openSettings(page), 'Vypnuté');
    await open(page);
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused');
    const allPaused = async () => (await loops(page)).every((loop) => loop.state === 'paused');
    expect(await allPaused()).toBe(true);
    await scrollTrack(page, 1);
    await scrollTrack(page, 0);
    expect(await allPaused()).toBe(true);
    const form = await openSettings(page);
    await expect(form.getByRole('radio', { name: 'Vypnuté' })).toBeChecked();
  });

  test('the pause works where the browser keeps nothing', async ({ page }) => {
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
    const form = await openSettings(page);
    await choose(form, 'Vypnuté');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused');
    await choose(form, 'Zapnuté');
    await expect(page.locator('html')).not.toHaveAttribute('data-motion', 'paused');
    expect(errors).toEqual([]);
  });

  test('reduced motion: no Animace in the settings and no loops', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page);
    const form = await openSettings(page);
    await expect(form.getByRole('group', { name: 'Vzhled' })).toBeVisible();
    await expect(form.getByRole('group', { name: 'Animace' })).toBeHidden();
    expect(await loops(page)).toEqual([]);
  });
});

test.describe('the palm', () => {
  /** a point on the right trunk, the one palm a phone has */
  const onTrunk = (page: Page) =>
    page.locator('.hero-palm--right .hero-palm__trunk').evaluate((el) => {
      const box = el.getBoundingClientRect();
      // the trunk stands past the fold; the middle of what is on screen
      const y = (box.top + Math.min(box.bottom, window.innerHeight)) / 2;
      return { x: Math.min(box.left + box.width / 2, window.innerWidth - 8), y };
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
        Boolean(document.activeElement?.closest('.hero-group:not(:has(.hero-sun__toggle:focus))')),
      );
      expect(inDecoration).toBe(false);
    }
  });

  for (const [width, height] of SCREENS) {
    test(`the words win over the palm at ${width}×${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      const wins = await page.locator('.hero__actions .paper-button').evaluateAll((buttons) =>
        buttons.map((button) => {
          button.scrollIntoView({ block: 'center', behavior: 'instant' });
          const box = button.getBoundingClientRect();
          const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
          return button.contains(hit);
        }),
      );
      expect(wins).toEqual([true, true]);
    });
  }

  test('a wheel over a palm still scrolls', async ({ page }) => {
    await open(page);
    await introOver(page);
    const { x, y } = await onTrunk(page);
    await page.mouse.move(x, y);
    await page.mouse.wheel(0, 300);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  });
});

test.describe('the year in the hero', () => {
  const production = () => productionPage('/');

  test('the landing shows no year and no word under the logo (review P8)', async ({ page }) => {
    await open(page);
    await expect(page.locator('.hero__word')).toHaveCount(0);
    const words = await page.locator('.hero__title, .hero__slogan .note').allTextContents();
    expect(words.join(' ')).not.toMatch(/\b20\d\d\b/);
  });

  // the slot stays for a theme that brings a word; lab/hero shows it with a sample
  test('the theme word lies under the h1, outside it, on paper', async ({ page }) => {
    await open(page, '/lab/hero/');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1 .theme-word')).toHaveCount(0);
    const word = page.locator('.hero__word .theme-word');
    await expect(word).toHaveCount(1);
    await expect(page.locator('.hero .m-paper .theme-word')).toHaveCount(1);
    const below = await page.evaluate(
      () =>
        document.querySelector('.hero__word')!.getBoundingClientRect().top >=
        document.querySelector('h1')!.getBoundingClientRect().top,
    );
    expect(below).toBe(true);
  });

  test('it is set in the theme font, which has really loaded', async ({ page }) => {
    await open(page, '/lab/hero/');
    await page.evaluate(() => document.fonts.ready);
    const loaded = await page.evaluate(() =>
      [...document.fonts].some((face) => /Pirata/.test(face.family) && face.status === 'loaded'),
    );
    expect(loaded).toBe(true);
  });

  test('the prop rocks with the sea and never comes near the words', async ({ page }) => {
    await open(page);
    await expect(page.locator('.hero-sea__bob .hero-prop')).toHaveCount(1);
    for (const [width, height] of [
      [1024, 768],
      [1440, 900],
    ] as const) {
      await page.setViewportSize({ width, height });
      const prop = (await page.locator('.hero-sea__bob .hero-prop').boundingBox())!;
      for (const selector of ['.hero__slogan', '.hero__actions']) {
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
    await expect(page.locator('.hero-sea__bob .hero-prop')).toBeHidden();
  });

  test('the production build shows no theme', () => {
    const html = production();
    for (const sign of ['theme-word', 'data-theme-sample', 'Pirata']) {
      expect(html, sign).not.toContain(sign);
    }
  });

  // review P14: the landing always carries a small hint of the year's theme, and not a word of it
  test('the production build sails the ship as a teaser, without a word', async ({ page }) => {
    await page.setContent(production().replace(/<script[\s\S]*?<\/script>/g, ''));
    const ship = page.locator('.hero-sea__bob .hero-prop');
    await expect(ship).toHaveCount(1);
    expect((await ship.textContent())!.trim()).toBe('');
    await expect(ship.locator('[alt], [aria-label], [title]')).toHaveCount(0);
  });
});

/** as on the old page (review P30): the landing opens on the scene and the logo, the menu comes in
 * with the first bit of scrolling (or with the mouse, a tap or a key, below); every other page has
 * its menu from the start */
test.describe('the menu waits for the scroll on the landing page', () => {
  const navBox = (page: Page) =>
    page.locator('.site-nav').evaluate((el) => {
      const r = el.getBoundingClientRect();
      return { top: r.top, bottom: r.bottom };
    });

  test('at the top of the landing page the menu is out of the window', async ({ page }) => {
    await open(page);
    expect((await navBox(page)).bottom).toBeLessThanOrEqual(0);
  });

  test('a little scrolling brings the menu in', async ({ page }) => {
    await open(page);
    await page.evaluate(() => window.scrollTo({ top: 120, behavior: 'instant' }));
    await page.waitForTimeout(300);
    expect(await navBox(page)).toEqual({ top: 0, bottom: 72 });
  });

  test('a key into the menu brings it in', async ({ page }) => {
    await open(page);
    await page.locator('.site-nav a').first().focus();
    await page.waitForTimeout(300);
    expect((await navBox(page)).top).toBe(0);
  });

  test('other pages have the menu from the start', async ({ page }) => {
    await open(page, '/o-nas/');
    expect((await navBox(page)).top).toBe(0);
  });

  test('without motion the menu is simply there', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page);
    expect((await navBox(page)).top).toBe(0);
  });

  test('without a script the menu is there from the start', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const page = await context.newPage();
    await open(page);
    expect((await navBox(page)).top).toBe(0);
    await context.close();
  });
});

/** what the eye sees of the bar and the notice (a closed or missing notice is null) */
const barLook = (page: Page) =>
  page.evaluate(() => {
    const one = (selector: string) => {
      const el = document.querySelector(selector);
      const r = el?.getBoundingClientRect();
      if (!el || !r?.height) return null;
      const style = getComputedStyle(el);
      return {
        top: r.top,
        bottom: r.bottom,
        opacity: +style.opacity,
        visibility: style.visibility,
      };
    };
    return { bar: one('.site-nav')!, notice: one('.first-screen__notice') };
  });

/** both in their place and fully there, the notice under the bar */
async function expectBarShown(page: Page, why = '') {
  const { bar, notice } = await barLook(page);
  expect(bar, `the bar ${why}`).toMatchObject({ top: 0, opacity: 1 });
  if (notice) expect(notice, `the notice ${why}`).toMatchObject({ top: 72, opacity: 1 });
}

/** faded out, and then above the window, where nothing can click them blind; never hidden from a
 * screen reader or from focus (review P30, decision 8 as the owner changed it) */
async function expectBarGone(page: Page, why = '') {
  const { bar, notice } = await barLook(page);
  for (const [name, box] of [
    ['bar', bar],
    ['notice', notice],
  ] as const) {
    if (!box) continue;
    expect(box.opacity, `the ${name} ${why}: faded out`).toBe(0);
    expect(box.bottom, `the ${name} ${why}: above the window`).toBeLessThanOrEqual(0);
    expect(box.visibility, `the ${name} ${why}: still there for a screen reader`).toBe('visible');
  }
}

/** The head script asks the browser how the page was reached; the fake clock of Playwright answers
 * an empty list, so these run on the real one */
test.describe('how the landing page was reached', () => {
  test.use({ fixedClock: false });

  test('coming from another page of the site the bar is there at once and goes after three seconds of calm', async ({
    page,
  }) => {
    await stopClock(page);
    await open(page, '/o-nas/');
    // the mouse rests where the scene will be, not over the bar
    const { width, height } = page.viewportSize()!;
    await page.mouse.move(width / 2, height * 0.6);
    await page.evaluate(() => {
      location.href = '/';
    });
    await page.waitForURL((url) => url.pathname === '/');
    expect(await page.evaluate(() => 'arrivedInside' in document.documentElement.dataset)).toBe(
      true,
    );
    // at once: no fade
    expect(
      await page.evaluate(() => document.querySelector('.site-nav')!.getAnimations().length),
    ).toBe(0);
    await expectBarShown(page, 'at once');
    await page.clock.runFor(2800);
    await page.waitForTimeout(300);
    await expectBarShown(page, 'before three calm seconds');
    await page.clock.runFor(300);
    await page.waitForTimeout(900);
    await expectBarGone(page, 'after three calm seconds');
  });

  test('a reload opens on the bare scene again', async ({ page }) => {
    await open(page, '/o-nas/');
    await page.locator('.site-nav__home').click();
    await page.waitForURL((url) => url.pathname === '/');
    await page.reload({ waitUntil: 'networkidle' });
    expect(await page.evaluate(() => 'arrivedInside' in document.documentElement.dataset)).toBe(
      false,
    );
    // the bar itself is not measured: the click left the mouse over it, and a move brings it
  });

  // Back without bfcache: the page keeps the referrer of its own entry (empty here, a direct visit),
  // and still the visitor has seen the bare scene of this entry
  test('Back after a direct visit has the menu from the start', async ({ page }) => {
    await stopClock(page);
    await open(page);
    await page.evaluate(() => {
      location.href = '/o-nas/';
    });
    await page.waitForURL((url) => url.pathname === '/o-nas/');
    await page.goBack({ waitUntil: 'networkidle' });
    expect(await page.evaluate(() => 'arrivedInside' in document.documentElement.dataset)).toBe(
      true,
    );
    await expectBarShown(page, 'at once');
  });
});

/**
 * The bar and the notice come and go as the controls of a video player (review P30, the owner
 * 2026-11-12): nothing at first; a move of the mouse, a tap or a key brings them, and three calm
 * seconds at the top of the hero take them away. The calm is counted on the clock of the page,
 * which stands still until the test moves it, so a slow load cannot eat into it; the fades are
 * CSS, which that clock does not drive.
 */
test.describe('the bar comes and goes as the controls of a player', () => {
  test.use({ fixedClock: false });

  const START = new Date('2026-07-15T12:00:00+02:00');

  /** the cookie note, which comes with the bar, is closed: the mouse rests where it would lie (it
      has a test of its own below) */
  async function openPaused(page: Page, { cookieNote = false, intro = false } = {}) {
    if (!cookieNote) await cookieNoteClosed(page);
    await stopClock(page, START);
    await open(page);
    await page.waitForTimeout(300);
    if (intro) return;
    // the intro of a first opening (ADR 0035) is over, and the bar it brought has left again
    await page.clock.runFor(INTRO_MS + 100);
    await page.waitForTimeout(300);
    await page.clock.runFor(3100);
    await page.waitForTimeout(900);
  }
  /** the fades are CSS, which the fake clock does not drive: the way out takes 600 ms */
  const settle = (page: Page) => page.waitForTimeout(900);
  /** three calm seconds and a little more, and the fade out after them */
  async function calmDown(page: Page) {
    await page.clock.runFor(3100);
    await settle(page);
  }

  /** a point of the scene with nothing to press under it */
  async function quietSpot(page: Page) {
    const { width, height } = page.viewportSize()!;
    const spot = { x: Math.round(width * 0.5), y: Math.round(height * 0.3) };
    const hit = await page.evaluate(
      ({ x, y }) =>
        document
          .elementFromPoint(x, y)
          ?.closest('a, button, input, label, [tabindex]')
          ?.outerHTML.slice(0, 80) ?? null,
      spot,
    );
    expect(hit, 'nothing to press there').toBeNull();
    return spot;
  }

  /** a move of the mouse over the scene, as a hand makes it */
  async function moveMouse(page: Page) {
    const { x, y } = await quietSpot(page);
    await page.mouse.move(x, y);
    await page.mouse.move(x + 60, y + 30, { steps: 4 });
  }

  const underMouse = (page: Page) =>
    page.evaluate(
      () => document.querySelector('.site-nav:hover, .first-screen__notice:hover') !== null,
    );

  test('a first opening plays the intro: locked, then the bar comes by itself and leaves again', async ({
    page,
  }) => {
    await openPaused(page, { intro: true });
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-intro', '');
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflowY)).toBe(
      'hidden',
    );
    // the mouse and a tap do not bring the bar yet
    await moveMouse(page);
    await page.clock.runFor(INTRO_MS - 1500);
    await settle(page);
    const early = await barLook(page);
    expect(early.bar.bottom, 'the bar out of the window in the intro').toBeLessThanOrEqual(0);
    await page.clock.runFor(1600);
    await settle(page);
    await expect(html).not.toHaveAttribute('data-intro');
    await expectBarShown(page, 'at the end of the intro');
    expect(
      await page.evaluate(() => getComputedStyle(document.documentElement).overflowY),
    ).not.toBe('hidden');
    // the mouse rests on the scene, not on the bar: three calm seconds take it away
    await calmDown(page);
    await expectBarGone(page, 'three calm seconds after the intro');
  });

  test('the name and the label of the intro fade in, nothing else of it moves', async ({
    page,
  }) => {
    await openPaused(page, { intro: true });
    const fading = await page.evaluate(() =>
      document
        .getAnimations()
        .filter((a) => (a as CSSAnimation).animationName === 'hero-intro')
        .map((a) => ({
          on: ((a.effect as KeyframeEffect).target as Element).className,
          keys: (a.effect as KeyframeEffect)
            .getKeyframes()
            .flatMap((frame) => Object.keys(frame))
            .filter((key) => !['offset', 'computedOffset', 'easing', 'composite'].includes(key)),
        })),
    );
    // the name, and the three things of the label: the theme's word, the slogan and the buttons
    expect(fading.length).toBeGreaterThanOrEqual(3);
    for (const f of fading) expect(f.on).toMatch(/hero__(title|over)/);
    for (const f of fading) expect(new Set(f.keys)).toEqual(new Set(['opacity']));
  });

  test('moving the mouse brings the bar and the notice, three seconds of calm take them away', async ({
    page,
  }) => {
    await openPaused(page);
    await moveMouse(page);
    await settle(page);
    await expectBarShown(page, 'after the mouse moved');
    await page.clock.runFor(2800);
    await page.waitForTimeout(300);
    await expectBarShown(page, 'before three calm seconds');
    await page.clock.runFor(300);
    await settle(page);
    await expectBarGone(page, 'after three calm seconds');
    await moveMouse(page);
    await settle(page);
    await expectBarShown(page, 'after the mouse moved again');
  });

  test('a tremor of the mouse under 4 px brings nothing', async ({ page }) => {
    await openPaused(page);
    const { x, y } = await quietSpot(page);
    for (const [dx, dy] of [
      [0, 0],
      [2, 1],
      [1, 3],
      [3, 2],
      [0, 2],
    ] as const) {
      await page.mouse.move(x + dx, y + dy);
    }
    await settle(page);
    expect((await barLook(page)).bar.bottom, 'the bar still out of the window').toBeLessThanOrEqual(
      0,
    );
    // a real move does
    await page.mouse.move(x + 12, y + 5);
    await settle(page);
    await expectBarShown(page, 'after a real move');
  });

  test('a click or any key brings them', async ({ page }) => {
    await openPaused(page);
    const { x, y } = await quietSpot(page);
    await page.mouse.click(x, y);
    await settle(page);
    await expectBarShown(page, 'after a click');
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(300);
    await page.keyboard.press('a');
    await expectBarShown(page, 'at once after a key');
  });

  test('a tap brings the bar on a phone for three seconds', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile-390', 'a phone');
    await openPaused(page);
    const { x, y } = await quietSpot(page);
    await page.touchscreen.tap(x, y);
    await settle(page);
    await expectBarShown(page, 'after a tap');
    await page.clock.runFor(2800);
    await page.waitForTimeout(300);
    await expectBarShown(page, 'before three calm seconds');
    await page.clock.runFor(300);
    await settle(page);
    await expectBarGone(page, 'after three calm seconds');
    // the buttons of the hero have no part in it
    for (const button of await page.locator('.hero__actions .paper-button').all()) {
      await expect(button).toBeInViewport();
      expect(await button.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
    }
  });

  // what decision 8 is for: the bar cannot be pressed blind
  test('a tap that brings the bar does not also follow a link in it', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile-390', 'a phone');
    await openPaused(page);
    const { x, y } = await quietSpot(page);
    await page.touchscreen.tap(x, y);
    await settle(page);
    const centre = async (selector: string) => {
      const box = (await page.locator(selector).boundingBox())!;
      return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    };
    const cta = await centre('.site-nav__cta');
    const toggle = await centre('.site-nav__toggle');
    await calmDown(page);
    await expectBarGone(page, 'before the tap');
    // where Přihlášení was: the tap brings the bar, the page stays
    await page.touchscreen.tap(cta.x, cta.y);
    await page.waitForTimeout(600);
    expect(new URL(page.url()).pathname).toBe('/');
    // nor does focus go there, where it would hold the bar
    expect(
      await page.evaluate(() => document.activeElement?.closest('.site-nav') ?? null),
    ).toBeNull();
    await expectBarShown(page, 'after the tap');
    // where the menu's button was: the same
    await calmDown(page);
    await expectBarGone(page, 'before the second tap');
    await page.touchscreen.tap(toggle.x, toggle.y);
    await page.waitForTimeout(600);
    await expect(page.locator('#site-menu')).toBeHidden();
    // in sight, the bar takes a tap as any page does
    await page.touchscreen.tap(toggle.x, toggle.y);
    await expect(page.locator('#site-menu')).toBeVisible();
  });

  // plan 6A: the cookie note is one of the controls of the player on the landing page
  test('the cookie note comes and goes with the bar, and the mouse on it holds them', async ({
    page,
  }) => {
    await openPaused(page, { cookieNote: true });
    const note = page.locator('.cookie-note');
    await page.clock.runFor(10_000);
    await settle(page);
    await expect(note, 'the bare scene').toBeHidden();
    await moveMouse(page);
    await settle(page);
    await expectBarShown(page, 'after the mouse moved');
    await expect(note, 'with the bar').toBeVisible();
    await calmDown(page);
    await expectBarGone(page, 'after three calm seconds');
    await expect(note, 'with the bar gone').toBeHidden();

    await moveMouse(page);
    await settle(page);
    const words = (await note.locator('p').boundingBox())!;
    await page.mouse.move(words.x + words.width / 2, words.y + words.height / 2, { steps: 4 });
    await page.clock.runFor(10_000);
    await settle(page);
    await expectBarShown(page, 'with the mouse on the cookie note');
    await expect(note).toBeVisible();
    await moveMouse(page);
    await calmDown(page);
    await expectBarGone(page, 'once the mouse has left the note');
    await expect(note).toBeHidden();
  });

  // closed, the note holds nothing: neither the hand that pressed Rozumím nor the focus it had
  for (const by of ['mouse', 'keyboard'] as const) {
    test(`closed by the ${by}, the cookie note lets the bar go`, async ({ page }) => {
      await openPaused(page, { cookieNote: true });
      const note = page.locator('.cookie-note');
      const understood = note.locator('[data-notice-close="cookies"]');
      await moveMouse(page);
      await settle(page);
      await expectBarShown(page, 'after the mouse moved');
      await expect(note).toBeVisible();
      if (by === 'mouse') {
        const box = (await understood.boundingBox())!;
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 4 });
        await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      } else {
        await understood.focus();
        await page.keyboard.press('Enter');
      }
      await expect(note).toBeHidden();
      await calmDown(page);
      await expectBarGone(page, `after Rozumím by the ${by} and three calm seconds`);
    });
  }

  test('the bar stays while the mouse is over it, while focus is in it and while the settings are open', async ({
    page,
  }) => {
    await openPaused(page);
    const { width, height } = page.viewportSize()!;
    await moveMouse(page);
    await settle(page);

    const logo = (await page.locator('.site-nav__home').boundingBox())!;
    await page.mouse.move(logo.x + logo.width / 2, logo.y + logo.height / 2, { steps: 4 });
    await page.clock.runFor(10_000);
    await settle(page);
    await expectBarShown(page, 'under the mouse');
    await moveMouse(page);
    await calmDown(page);
    await expectBarGone(page, 'once the mouse has left it');

    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => document.activeElement?.closest('.site-nav') !== null)).toBe(
      true,
    );
    await page.clock.runFor(10_000);
    await settle(page);
    await expectBarShown(page, 'with focus in it');
    expect(
      await page.evaluate(() => document.activeElement!.matches(':focus-visible')),
      'with its ring',
    ).toBe(true);
    await page.evaluate(() => (document.activeElement as HTMLElement).blur());
    await calmDown(page);
    await expectBarGone(page, 'once focus has left it');

    // behind the gear, on a phone in its menu
    await moveMouse(page);
    await settle(page);
    const inBar = await page.locator(GEAR).isVisible();
    const popover = page.locator(inBar ? '#site-settings' : '#site-menu');
    await clickInBar(page, inBar ? GEAR : '.site-nav__toggle');
    await expect(popover).toBeVisible();
    // neither the mouse nor focus holds the bar now
    await page.mouse.move(width * 0.1, height - 10, { steps: 4 });
    expect(await underMouse(page), 'the mouse off the bar and the settings').toBe(false);
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.clock.runFor(10_000);
    await settle(page);
    await expectBarShown(page, 'with the settings open');
    await popover.evaluate((el: HTMLElement) => el.hidePopover());
    await calmDown(page);
    await expectBarGone(page, 'once the settings have closed');
  });

  // decision 4 holds the bar for focus from the keyboard or a screen reader only, the focus that
  // wears a ring (:focus-visible); a click leaves focus behind without one
  test('focus a click leaves behind does not hold the bar, focus with a ring does', async ({
    page,
  }) => {
    await openPaused(page);
    const { width, height } = page.viewportSize()!;
    await moveMouse(page);
    await settle(page);
    const inBar = await page.locator(GEAR).isVisible();
    const control = inBar ? GEAR : '.site-nav__toggle';
    const popover = page.locator(inBar ? '#site-settings' : '#site-menu');
    // opened and closed again by the mouse: focus stays on the gear, without a ring
    await clickInBar(page, control);
    await expect(popover).toBeVisible();
    await clickInBar(page, control);
    await expect(popover).toBeHidden();
    await page.mouse.move(width * 0.1, height - 10, { steps: 4 });
    expect(await underMouse(page), 'the mouse off the bar').toBe(false);
    const focus = () =>
      page.evaluate(() => ({
        onControl: document.activeElement?.closest('.site-nav') !== null,
        ring: document.activeElement?.matches(':focus-visible') ?? false,
      }));
    expect(await focus()).toEqual({ onControl: true, ring: false });
    await calmDown(page);
    await expectBarGone(page, 'with focus left behind by the mouse');
    // Esc gives the focus back to the gear wearing its ring: a ring must never go off with the bar
    await moveMouse(page);
    await settle(page);
    await clickInBar(page, control);
    await expect(popover).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(popover).toBeHidden();
    await page.mouse.move(width * 0.1, height - 10, { steps: 4 });
    expect(await focus()).toEqual({ onControl: true, ring: true });
    await page.clock.runFor(10_000);
    await settle(page);
    await expectBarShown(page, 'with the ring on the gear');
  });

  test('a bar half in view does not blink when the mouse moves', async ({ page }) => {
    // with Animace off there is no intro (ADR 0035): the bar still waits for the scroll
    await page.addInitScript(() => localStorage.setItem('motion-paused', '1'));
    await openPaused(page, { intro: true });
    await expect(page.locator('html')).not.toHaveAttribute('data-intro');
    // a wheel brings no pointer: the bar rides half in with the scroll
    await page.evaluate(() => window.scrollTo({ top: 25, behavior: 'instant' }));
    await page.waitForTimeout(300);
    const { bar } = await barLook(page);
    expect(bar.bottom, 'half in view').toBeGreaterThan(0);
    expect(bar.top, 'half in view').toBeLessThan(0);
    await moveMouse(page);
    const seen: number[] = [];
    for (let i = 0; i < 8; i++) {
      seen.push((await barLook(page)).bar.opacity);
      await page.waitForTimeout(30);
    }
    expect(Math.min(...seen)).toBe(1);
    await expectBarShown(page, 'in its place');
  });

  // the guard of the tap that brings the bar (above) is for the main button only
  test('after a right click a scripted click on a link of the bar follows it', async ({ page }) => {
    await openPaused(page);
    await moveMouse(page);
    await calmDown(page);
    await expectBarGone(page, 'before the right click');
    const { x, y } = await quietSpot(page);
    await page.mouse.click(x, y, { button: 'right' });
    await page.locator('.site-nav__cta').evaluate((el: HTMLElement) => el.click());
    await page.waitForURL((url) => url.pathname !== '/', { timeout: 3000 });
  });

  test('scrolled down the bar stays however long nothing moves; back at the top calm takes it away again', async ({
    page,
  }) => {
    await openPaused(page);
    await page.evaluate(() => window.scrollTo({ top: 400, behavior: 'instant' }));
    await page.waitForTimeout(300);
    await page.clock.runFor(10_000);
    await settle(page);
    await expectBarShown(page, 'below the top');
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(300);
    await expectBarShown(page, 'back at the top');
    if (noticeShown) {
      const words = await page.evaluate(
        () => document.querySelector('.notice-bar__row p')!.getBoundingClientRect().top,
      );
      expect(words, 'the words of the notice under the bar').toBeGreaterThanOrEqual(72);
    }
    await page.clock.runFor(2800);
    await page.waitForTimeout(300);
    await expectBarShown(page, 'before three calm seconds');
    await page.clock.runFor(300);
    await settle(page);
    await expectBarGone(page, 'after three calm seconds at the top');
  });

  test('with reduced motion the bar simply stays', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openPaused(page);
    await expectBarShown(page, 'at first');
    await moveMouse(page);
    await page.clock.runFor(10_000);
    await settle(page);
    await expectBarShown(page, 'after the mouse and ten calm seconds');
  });

  test('gone at the top, the bar and the notice stay for a screen reader, and focus brings them back at once', async ({
    page,
  }) => {
    await openPaused(page);
    await moveMouse(page);
    await settle(page);
    const pieces = ['.site-nav', ...(noticeShown ? ['.first-screen__notice'] : [])];
    const read = () => Promise.all(pieces.map((piece) => page.locator(piece).ariaSnapshot()));
    const shown = await read();
    expect(shown[0], 'the bar as a screen reader reads it').toContain(
      await page.locator('.site-nav__cta').innerText(),
    );
    await calmDown(page);
    await expectBarGone(page);
    expect(await read(), 'what a screen reader reads, gone or not').toEqual(shown);
    // focus from a screen reader or a script comes without a key: no fade to wait for
    await page.locator('.site-nav__cta').focus();
    await expectBarShown(page, 'with focus on Přihlášení');
  });

  test('focus without a key from the bare start brings the bar, and calm takes it away', async ({
    page,
  }) => {
    await openPaused(page);
    // a screen reader or a script: no key comes with it
    await page.locator('.site-nav__cta').focus();
    await expectBarShown(page, 'with focus on Přihlášení');
    await page.evaluate(() => (document.activeElement as HTMLElement).blur());
    await calmDown(page);
    // gone as after the mouse, not waiting for the first scroll again
    await expectBarGone(page, 'after three calm seconds');
  });

  test('Tab brings the bar at once with its focus ring', async ({ page }) => {
    await openPaused(page);
    const seen = () =>
      page.evaluate(() => {
        const nav = document.querySelector('.site-nav')!;
        const el = document.activeElement!;
        return {
          bar: getComputedStyle(nav).opacity,
          top: nav.getBoundingClientRect().top,
          inBar: el.closest('.site-nav') !== null,
          ring: el.matches(':focus-visible') && getComputedStyle(el).outlineStyle !== 'none',
        };
      });
    await page.keyboard.press('Tab');
    // at once: a fade would still hold the bar near nothing
    expect(await seen()).toEqual({ bar: '1', top: 0, inBar: true, ring: true });
    // and from the bar gone after the calm
    await page.evaluate(() => (document.activeElement as HTMLElement).blur());
    await calmDown(page);
    await expectBarGone(page, 'before the second Tab');
    await page.keyboard.press('Tab');
    expect(await seen()).toEqual({ bar: '1', top: 0, inBar: true, ring: true });
    // and in the middle of the fade in that a move of the mouse has started
    await page.evaluate(() => (document.activeElement as HTMLElement).blur());
    await calmDown(page);
    await moveMouse(page);
    await page.keyboard.press('Tab');
    expect(await seen()).toEqual({ bar: '1', top: 0, inBar: true, ring: true });
  });

  for (const how of ['Tab', 'a click'] as const) {
    test(`tabbing out of the bar after ${how} brought it does not blink`, async ({ page }) => {
      await openPaused(page);
      if (how === 'a click') {
        const { x, y } = await quietSpot(page);
        await page.mouse.click(x, y);
        await settle(page);
        await page.locator('.site-nav__home').focus();
      } else {
        await page.keyboard.press('Tab');
      }
      const opacities = () =>
        page.evaluate(() =>
          ['.site-nav', '.first-screen__notice']
            .map((sel) => document.querySelector(sel))
            .filter((el) => el !== null)
            .map((el) => +getComputedStyle(el).opacity),
        );
      const seen: number[] = [];
      for (let i = 0; i < 40; i++) {
        seen.push(...(await opacities()));
        const outside = await page.evaluate(
          () => !document.activeElement?.closest('.site-nav, .first-screen__notice'),
        );
        if (outside) break;
        await page.keyboard.press('Tab');
      }
      // a few frames after the focus has left, where a fade could run
      for (let i = 0; i < 6; i++) {
        seen.push(...(await opacities()));
        await page.waitForTimeout(60);
      }
      expect(Math.min(...seen)).toBe(1);
    });
  }
});

/** the notice comes with the menu (owner's note of 2026-11-10, after P30) and stays under it until
 * it is closed, as on every other page */
test.describe('the notice comes with the menu', () => {
  test.skip(!noticeShown, 'no notice today');

  const at = async (page: Page, top: number) => {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top);
    await page.waitForTimeout(300);
    return page.evaluate(() => {
      const words = document.querySelector('.notice-bar__row p')!.getBoundingClientRect();
      return {
        bar: document.querySelector('.site-nav')!.getBoundingClientRect().bottom,
        plate: document.querySelector('.site-nav__plate')!.getBoundingClientRect().bottom,
        strip: document.querySelector('.site-nav__strip')!.getBoundingClientRect().bottom,
        top: words.top,
        bottom: words.bottom,
      };
    });
  };

  test('at the top of the landing page the notice waits out of the window too', async ({
    page,
  }) => {
    await open(page);
    const m = await page.evaluate(
      () => document.querySelector('.notice-bar')!.getBoundingClientRect().bottom,
    );
    expect(m).toBeLessThanOrEqual(0);
  });

  test('it comes in under the bar and stays under it over the scene', async ({ page }) => {
    await open(page);
    for (const top of [120, 400]) {
      const m = await at(page, top);
      expect(m.bar, `bar at ${top}`).toBe(72);
      expect(m.top, `words at ${top}`).toBeGreaterThanOrEqual(m.bar);
      expect(m.top, `words at ${top}`).toBeLessThanOrEqual(m.bar + 24);
    }
  });

  // the owner, 2026-11-10: it stays until it is closed, or it shows only for the moment between
  // the scene and the page
  test('it stays under the bar down the whole page, until it is closed', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    const end = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    for (const top of [1500, end]) {
      // the bar's torn edge stays in behind it, so its teeth never come over the words
      const m = await at(page, top);
      expect(m.strip, `edge at ${top}`).toBeLessThanOrEqual(m.plate);
      expect(m.top, `words at ${top}`).toBeGreaterThanOrEqual(m.bar);
      expect(m.top, `words at ${top}`).toBeLessThanOrEqual(m.bar + 24);
    }
    await clickInBar(page, '.notice-bar [data-notice-close]');
    await expect(page.locator('.notice-bar')).toBeHidden();
  });

  test('a key into the notice brings it and the bar at once', async ({ page }) => {
    await open(page);
    await page.locator('.notice-bar a').first().focus();
    await page.waitForTimeout(300);
    const m = await page.evaluate(() => ({
      bar: document.querySelector('.site-nav')!.getBoundingClientRect().top,
      words: document.querySelector('.notice-bar__row p')!.getBoundingClientRect().top,
    }));
    expect(m.bar).toBe(0);
    expect(m.words).toBeGreaterThanOrEqual(72);
    expect(m.words).toBeLessThanOrEqual(96);
  });

  test('without motion the notice lies under the bar from the start', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page);
    const [bar, notice] = await page.evaluate(() => [
      document.querySelector('.site-nav')!.getBoundingClientRect().bottom,
      document.querySelector('.notice-bar')!.getBoundingClientRect().top,
    ]);
    expect(notice!).toBeLessThanOrEqual(bar!);
  });
});

/**
 * A Chromium with the back/forward cache, one for each worker: Playwright turns the cache off in
 * its browser, and its headless shell has none at all. Now and then, with several workers starting
 * one at the same time, a launch hangs for good while the next one starts at once: a launch gets
 * 15 s and three tries.
 */
const cached = test.extend<object, { cacheChromium: Browser }>({
  cacheChromium: [
    async ({ playwright }, use) => {
      const browser = await retryHung(
        () =>
          playwright.chromium.launch({
            channel: 'chromium',
            ignoreDefaultArgs: ['--disable-back-forward-cache'],
            timeout: 15_000,
          }),
        { label: 'cacheChromium launch' },
      );
      await use(browser);
      await browser.close();
    },
    { scope: 'worker', timeout: 60_000 },
  ],
});

/**
 * A page in the Chromium with the back/forward cache, as the project would have it. The window
 * notes whether it came back out of the cache (`restored`) and counts the cross-fades of day and
 * night (`fades`). A clock `stopped` passes only when the test says so (page.clock.runFor).
 */
async function cachedPage(
  browser: Browser,
  { project }: TestInfo,
  baseURL: string | undefined,
  time: string,
  { stopped = false } = {},
) {
  const { viewport, isMobile, hasTouch, deviceScaleFactor, userAgent, timezoneId, locale } =
    project.use;
  const context = await retryHung(
    () =>
      browser.newContext({
        ...{ baseURL, viewport, isMobile, hasTouch, deviceScaleFactor, userAgent, timezoneId },
        ...{ locale, colorScheme: 'light' },
      }),
    { label: 'cacheChromium context', onLate: (late) => late.close() },
  );
  if (stopped) {
    await context.clock.install({ time: new Date(time) });
    await context.clock.pauseAt(new Date(+new Date(time) + 1000));
  } else await context.clock.setFixedTime(new Date(time));
  await context.addInitScript(() => {
    // the motion runs, as everywhere in the suite (base.ts)
    if (localStorage.getItem('motion-paused') === null) {
      localStorage.setItem('motion-paused', '0');
    }
    const w = window as unknown as { restored: boolean; fades: number };
    w.fades = 0;
    addEventListener('pageshow', (event) => {
      w.restored = event.persisted;
    });
    const fade = document.startViewTransition?.bind(document);
    if (fade) {
      document.startViewTransition = ((update?: () => void) => {
        w.fades++;
        return fade(update);
      }) as typeof document.startViewTransition;
    }
  });
  const page = await context.newPage();
  return { page, close: () => context.close() };
}

/**
 * Code review Z2: every page of the site, not only the landing, comes back from Back in the look
 * and the motion chosen on another page meanwhile, and with the notices closed there. The head
 * script does it (head.source.ts, pageshow): these pages run no script of their own (ADR 0009).
 * The Chromium here keeps its back/forward cache, so Back is the real one; each test checks that
 * the page did come out of the cache.
 */
test.describe('every page comes back from Back as chosen on another page', () => {
  /**
   * A page that notes what <html> showed as it came back out of the cache: after every listener
   * of pageshow, the head script's among them, and before the first frame of the page shown again
   */
  async function backPage(browser: Browser, testInfo: TestInfo, baseURL: string | undefined) {
    const cached = await cachedPage(browser, testInfo, baseURL, '2026-07-15T12:00:00+02:00');
    await cached.page.addInitScript(() => {
      addEventListener('DOMContentLoaded', () =>
        addEventListener('pageshow', (event) => {
          if (!event.persisted) return;
          const { lighting, motion } = document.documentElement.dataset;
          (window as unknown as { shown: object }).shown = { lighting, motion: motion ?? null };
        }),
      );
    });
    return cached;
  }

  /** leaves the page by a link for /kontakty/, does there what the test does, and comes Back */
  async function awayAndBack(page: Page, from: string, there: (page: Page) => Promise<void>) {
    await test.step(`away from ${from} to /kontakty/`, async () => {
      await page.evaluate(() => {
        (window as unknown as { fades: number }).fades = 0;
        location.href = '/kontakty/';
      });
      await page.waitForURL((url) => url.pathname === '/kontakty/');
    });
    await test.step('there', () => there(page));
    // a page out of the cache has loaded long ago: no load event comes
    await test.step(`back to ${from}`, async () => {
      await page.goBack({ waitUntil: 'commit' });
      await page.waitForURL((url) => url.pathname === from, { waitUntil: 'commit' });
    });
    expect(
      await page.evaluate(() => (window as unknown as { restored?: boolean }).restored),
      `${from} came back from the cache, as it was left`,
    ).toBe(true);
  }

  /** what both copies of the settings show: the bar's and the menu's */
  const settingsShown = (page: Page) =>
    page.evaluate(() =>
      [...document.querySelectorAll<HTMLFormElement>('form[data-settings]')].map((form) => [
        (form.elements.namedItem('vzhled') as RadioNodeList).value,
        (form.elements.namedItem('animace') as RadioNodeList).value,
      ]),
    );

  for (const path of ['/o-nas/', '/galerie/']) {
    cached(
      `a page restored from the back-forward cache shows the look chosen elsewhere: ${path}`,
      async ({ cacheChromium, baseURL }, testInfo) => {
        const { page, close } = await backPage(cacheChromium, testInfo, baseURL);
        try {
          await cookieNoteClosed(page);
          await open(page, path);
          await expect(page.locator('html')).toHaveAttribute('data-lighting', 'day');
          await awayAndBack(page, path, async (there) => {
            await choose(await openSettings(there), 'Noc');
            await expect(there.locator('html')).toHaveAttribute('data-lighting', 'night');
          });
          await expect(page.locator('html')).toHaveAttribute('data-lighting', 'night');
          await expect(page.locator('html')).toHaveAttribute('data-lighting-mode', 'noc');
          // night from the first frame shown again: no day before it, and no cross-fade from one
          expect(await page.evaluate(() => (window as unknown as { shown: object }).shown)).toEqual(
            { lighting: 'night', motion: null },
          );
          expect(await page.evaluate(() => (window as unknown as { fades: number }).fades)).toBe(0);
          expect(await settingsShown(page)).toEqual([
            ['noc', 'on'],
            ['noc', 'on'],
          ]);
        } finally {
          await close();
        }
      },
    );
  }

  cached(
    'a page restored from the back-forward cache keeps the animations turned off elsewhere',
    async ({ cacheChromium, baseURL }, testInfo) => {
      const { page, close } = await backPage(cacheChromium, testInfo, baseURL);
      try {
        await cookieNoteClosed(page);
        await open(page, '/o-nas/');
        await expect(page.locator('html')).not.toHaveAttribute('data-motion', /./);
        await awayAndBack(page, '/o-nas/', async (there) => {
          await choose(await openSettings(there), 'Vypnuté');
          await expect(there.locator('html')).toHaveAttribute('data-motion', 'paused');
        });
        await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused');
        expect(await page.evaluate(() => (window as unknown as { shown: object }).shown)).toEqual({
          lighting: 'day',
          motion: 'paused',
        });
        expect(await settingsShown(page)).toEqual([
          ['auto', 'off'],
          ['auto', 'off'],
        ]);
      } finally {
        await close();
      }
    },
  );

  cached(
    'a page restored from the back-forward cache keeps the cookie note closed elsewhere',
    async ({ cacheChromium, baseURL }, testInfo) => {
      const { page, close } = await backPage(cacheChromium, testInfo, baseURL);
      try {
        await open(page, '/o-nas/');
        const note = page.locator('.cookie-note');
        await expect(note).toBeVisible();
        await awayAndBack(page, '/o-nas/', async (there) => {
          await there.locator('.cookie-note [data-notice-close="cookies"]').click();
          await expect(there.locator('.cookie-note')).toBeHidden();
        });
        await expect(page.locator('html')).toHaveAttribute(
          'data-notice-closed',
          /(^| )cookies( |$)/,
        );
        await expect(note).toBeHidden();
      } finally {
        await close();
      }
    },
  );
});

/** code review K7: a page shown again after a while works out its look, phase and season anew */
test.describe('the landing catches up with what happened meanwhile', () => {
  const html = (page: Page) =>
    page.evaluate(() => {
      const { lighting, lightingMode, phase } = document.documentElement.dataset;
      const chosen = 'lightingChosen' in document.documentElement.dataset;
      return { lighting, lightingMode, phase, chosen };
    });

  /** leaves the landing by a link of the page, and returns to it by Back, out of the cache */
  async function awayAndBack(page: Page, there: (page: Page) => Promise<void>) {
    await test.step('away to /o-nas/', async () => {
      await calm(page);
      await page.evaluate(() => {
        (window as unknown as { fades: number }).fades = 0;
        location.href = '/o-nas/';
      });
      await page.waitForURL((url) => url.pathname === '/o-nas/');
    });
    await test.step('there', () => there(page));
    // a page out of the cache has loaded long ago: no load event comes
    await test.step('back', async () => {
      await page.goBack({ waitUntil: 'commit' });
      await page.waitForURL((url) => url.pathname === '/', { waitUntil: 'commit' });
    });
    expect(
      await page.evaluate(() => (window as unknown as { restored?: boolean }).restored),
      'the landing came back from the cache, as it was left',
    ).toBe(true);
  }

  cached(
    'back from another page the landing shows the look chosen there',
    async ({ cacheChromium, baseURL }, testInfo) => {
      // night by the clock
      const { page, close } = await cachedPage(
        cacheChromium,
        testInfo,
        baseURL,
        '2026-07-15T23:00:00+02:00',
      );
      try {
        await open(page);
        // the visitor makes it day by the sun: a choice the landing keeps
        await page.locator('.hero-sun__toggle').click({ force: true });
        await expect.poll(() => html(page)).toMatchObject({ lighting: 'day', chosen: true });
        await awayAndBack(page, async (there) => {
          // a look chosen in the settings undoes the sun's choice (ADR 0020)
          await choose(await openSettings(there), 'Noc');
          await expect
            .poll(() => html(there))
            .toMatchObject({ lighting: 'night', lightingMode: 'noc' });
        });
        await expect
          .poll(() => html(page))
          .toEqual({ lighting: 'night', lightingMode: 'noc', phase: 'night', chosen: false });
        // a page shown again is a page loaded: the night is simply there, no fade from the day
        expect(await page.evaluate(() => (window as unknown as { fades: number }).fades)).toBe(0);
      } finally {
        await close();
      }
    },
  );

  cached(
    'back from another page the landing keeps the animations turned off there',
    async ({ cacheChromium, baseURL }, testInfo) => {
      const { page, close } = await cachedPage(
        cacheChromium,
        testInfo,
        baseURL,
        '2026-07-15T12:00:00+02:00',
      );
      try {
        await open(page);
        await expect(page.locator('html')).not.toHaveAttribute('data-motion', 'paused');
        await awayAndBack(page, async (there) => {
          await choose(await openSettings(there), 'Vypnuté');
        });
        await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused');
        expect((await loops(page)).every((loop) => loop.state === 'paused')).toBe(true);
        // both copies of the settings say so, the bar's and the menu's
        const shown = await page.evaluate(() =>
          [...document.querySelectorAll<HTMLFormElement>('form[data-settings]')].map(
            (form) => (form.elements.namedItem('animace') as RadioNodeList).value,
          ),
        );
        expect(shown).toEqual(['off', 'off']);
      } finally {
        await close();
      }
    },
  );

  cached(
    'back from another page the landing keeps the notice closed there',
    async ({ cacheChromium, baseURL }, testInfo) => {
      test.skip(!noticeShown, 'no notice today');
      const { page, close } = await cachedPage(
        cacheChromium,
        testInfo,
        baseURL,
        '2026-07-15T12:00:00+02:00',
      );
      try {
        await open(page);
        const notice = page.locator(`.notice-bar[data-notice="${site.notice.id}"]`);
        await expect(notice).toHaveCount(1);
        await awayAndBack(page, async (there) => {
          await clickInBar(there, '.notice-bar [data-notice-close]');
          await expect(there.locator('.notice-bar')).toBeHidden();
        });
        await expect(page.locator('html')).toHaveAttribute(
          'data-notice-closed',
          new RegExp(`(^| )${site.notice.id}( |$)`),
        );
        await expect(notice).toBeHidden();
      } finally {
        await close();
      }
    },
  );

  // review P30 (the owner, 2026-11-12): Back is a coming from another page of the site
  cached(
    'back out of the cache the bar is there at once and goes after three seconds of calm',
    async ({ cacheChromium, baseURL }, testInfo) => {
      const { page, close } = await cachedPage(
        cacheChromium,
        testInfo,
        baseURL,
        '2026-07-15T12:00:00+02:00',
        { stopped: true },
      );
      try {
        await open(page);
        await awayAndBack(page, async () => {});
        await expectBarShown(page, 'at once');
        await page.clock.runFor(2800);
        await page.waitForTimeout(300);
        await expectBarShown(page, 'before three calm seconds');
        await page.clock.runFor(300);
        await page.waitForTimeout(900);
        await expectBarGone(page, 'after three calm seconds');
      } finally {
        await close();
      }
    },
  );

  // a link of the bar pressed with the mouse keeps its focus, without a ring, through the cache
  cached(
    'left by a link of the bar and back out of the cache, three calm seconds take the bar away',
    async ({ cacheChromium, baseURL }, testInfo) => {
      const { page, close } = await cachedPage(
        cacheChromium,
        testInfo,
        baseURL,
        '2026-07-15T12:00:00+02:00',
        { stopped: true },
      );
      try {
        await open(page);
        // the intro is over: the mouse counts again
        await page.clock.runFor(INTRO_MS + 100);
        const { width, height } = page.viewportSize()!;
        await page.mouse.move(width / 2, height * 0.3);
        await page.mouse.move(width / 2 + 40, height * 0.3 + 20, { steps: 4 });
        await page.waitForTimeout(900);
        await clickInBar(page, '.site-nav__cta');
        await page.waitForURL((url) => url.pathname !== '/');
        await page.goBack({ waitUntil: 'commit' });
        await page.waitForURL((url) => url.pathname === '/', { waitUntil: 'commit' });
        expect(
          await page.evaluate(() => (window as unknown as { restored?: boolean }).restored),
          'the landing came back from the cache, as it was left',
        ).toBe(true);
        // the mouse is still over Přihlášení as the page left it: away from the bar
        await page.mouse.move(width / 2, height * 0.6, { steps: 4 });
        expect(
          await page.evaluate(() => ({
            onCta: document.activeElement?.matches('.site-nav__cta') ?? false,
            ring: document.activeElement?.matches(':focus-visible') ?? false,
          })),
        ).toEqual({ onCta: true, ring: false });
        await page.clock.runFor(3100);
        await page.waitForTimeout(900);
        await expectBarGone(page, 'after three calm seconds');
      } finally {
        await close();
      }
    },
  );

  /** the weather at Borač, measured at noon, with the day's real sun */
  const NOON = Date.parse('2026-07-15T12:00:00+02:00') / 1000;
  const READING = {
    cas: NOON,
    teplota: 24,
    kod: 0,
    oblacnost: 0,
    vitr: 8,
    den: true,
    vychod: Date.parse('2026-07-15T05:10:00+02:00') / 1000,
    zapad: Date.parse('2026-07-15T21:00:00+02:00') / 1000,
  };

  // Z20: the reading that is about to grow too old is asked for anew before it goes
  test('a reading about to grow too old is asked for anew before it goes', async ({ page }) => {
    let asked = 0;
    await page.route('**/weather.json', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ...READING,
          cas:
            Date.parse(++asked === 1 ? '2026-07-15T09:10:00+02:00' : '2026-07-15T12:10:00+02:00') /
            1000,
        }),
      }),
    );
    await open(page);
    await expect(page.locator('.hero__weather')).toBeVisible();
    await page.clock.setFixedTime(new Date('2026-07-15T12:15:00+02:00'));
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await expect.poll(() => asked).toBe(2);
    await expect(page.locator('.hero')).toHaveAttribute('data-weather-state', 'ok');
    await expect(page.locator('.hero__weather')).toBeVisible();
  });

  // Z14: the stale reading goes before the first frame of Back, not in a cross-fade after it
  cached(
    'back after three hours with the weather gone shows the look of the table from the first frame',
    async ({ cacheChromium, baseURL }, testInfo) => {
      const { page, close } = await cachedPage(
        cacheChromium,
        testInfo,
        baseURL,
        '2026-07-15T18:10:00+02:00',
      );
      let asked = 0;
      await page.route('**/weather.json', (route) =>
        ++asked === 1
          ? route.fulfill({
              status: 200,
              contentType: 'application/json',
              body: JSON.stringify({
                ...READING,
                cas: Date.parse('2026-07-15T18:05:00+02:00') / 1000,
                zapad: Date.parse('2026-07-15T20:00:00+02:00') / 1000,
              }),
            })
          : route.fulfill({ status: 404 }),
      );
      // A page out of the cache keeps the clock it was left with: the time that passes while it
      // waits is told to it by `time-shift` in the storage, taken up before any listener of the page
      await page.addInitScript(() => {
        const shift = () => Number(localStorage.getItem('time-shift') ?? 0);
        const wake = () => {
          const ms = shift();
          if (!ms) return;
          localStorage.removeItem('time-shift');
          window.Date = new Proxy(Date, {
            construct: (target, args, newTarget) =>
              args.length
                ? Reflect.construct(target, args, newTarget)
                : new target(target.now() + ms),
            get: (target, key) =>
              key === 'now' ? () => target.now() + ms : Reflect.get(target, key, target),
          });
        };
        addEventListener('pageshow', (event) => event.persisted && wake());
        document.addEventListener('visibilitychange', wake);
        addEventListener('DOMContentLoaded', () =>
          addEventListener('pageshow', (event) => {
            if (!event.persisted) return;
            const { lighting, phase } = document.documentElement.dataset;
            (window as unknown as { shown: object }).shown = { lighting, phase };
          }),
        );
      });
      try {
        await open(page);
        await expect(page.locator('.hero__weather')).toBeVisible();
        await awayAndBack(page, (there) =>
          there.evaluate(
            (ms) => localStorage.setItem('time-shift', String(ms)),
            3 * 3600_000 + 5 * 60_000,
          ),
        );
        const shown = await page.evaluate(() => (window as unknown as { shown: object }).shown);
        expect(shown).toEqual({ lighting: 'day', phase: 'evening' }); // the head's table, not the old sun's night
        await expect.poll(() => asked).toBe(2);
        expect(await html(page)).toMatchObject({ lighting: 'day', phase: 'evening' });
        expect(await page.evaluate(() => (window as unknown as { fades: number }).fades)).toBe(0);
        await expect(page.locator('.hero__weather')).toBeHidden();
      } finally {
        await close();
      }
    },
  );

  // Z139: the branch that takes up what another tab stored
  test('a tab shown again takes up the look and the notices stored in another tab', async ({
    page,
  }) => {
    await open(page);
    const before = ((await page.locator('html').getAttribute('data-notice-closed')) ?? '')
      .split(' ')
      .filter(Boolean);
    await page.evaluate(() => {
      localStorage.setItem('lighting-mode', 'noc');
      localStorage.setItem('notice-closed', 'jina-karta');
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await expect.poll(() => html(page)).toMatchObject({ lightingMode: 'noc', lighting: 'night' });
    expect((await page.locator('html').getAttribute('data-notice-closed'))!.split(' ')).toEqual(
      expect.arrayContaining(['jina-karta', ...before]),
    );
  });

  // Z138: on a phone on its side the label brings no new row below the first screen
  test('on a phone on its side the weather label takes no room the page did not keep for it', async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width: 844, height: 390 });
    let release!: () => void;
    const held = new Promise<void>((resolve) => (release = resolve));
    await page.route('**/weather.json', async (route) => {
      await held;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(READING),
      });
    });
    await page.goto('/', { waitUntil: 'load' });
    const sheetTop = () =>
      page.evaluate(() => {
        const box = document.querySelector('.page-sheet')!.getBoundingClientRect();
        return box.y + scrollY;
      });
    const before = await sheetTop();
    await page.screenshot({
      path: `lab-shots/weather/landscape-844x390-${testInfo.project.name}.png`,
    });
    release();
    await expect(page.locator('.hero__weather')).toBeVisible();
    const after = await sheetTop();
    expect(after).toBeCloseTo(before, 0);
  });

  test('an open tab follows the sunset', async ({ page }) => {
    let asked = 0;
    await page.route('**/weather.json', (route) => {
      asked++;
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(READING),
      });
    });
    await open(page);
    await expect(page.locator('.hero')).toHaveAttribute('data-weather-state', 'ok');
    expect(await html(page)).toMatchObject({ lighting: 'day', phase: 'day' });
    // the tab waits in the background past the sunset, and the visitor comes back to it
    await page.clock.setFixedTime(new Date('2026-07-15T22:00:00+02:00'));
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await expect.poll(() => html(page)).toMatchObject({ lighting: 'night', phase: 'night' });
    // the weather of ten hours ago is asked for again, and is no weather of now any more
    await expect.poll(() => asked).toBe(2);
    await expect(page.locator('.hero__weather')).toBeHidden();
  });

  test.describe('in front the whole time', () => {
    test.use({ fixedClock: false });

    test('a tab left in front follows the sunset without being hidden', async ({ page }) => {
      let asked = 0;
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await stopClock(page, new Date('2026-07-15T21:10:00+02:00'));
      await page.route('**/weather.json', (route) => {
        asked++;
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            ...READING,
            cas: Date.parse('2026-07-15T21:05:00+02:00') / 1000,
          }),
        });
      });
      await open(page);
      expect(await html(page)).toMatchObject({ phase: 'evening' });
      expect(asked).toBe(1);
      await page.clock.runFor(20 * 60_000);
      expect(asked, 'not more often than every half hour').toBe(1);
      await page.clock.runFor(11 * 60_000); // no visibilitychange
      await expect.poll(() => html(page)).toMatchObject({ lighting: 'night', phase: 'night' });
      await expect.poll(() => asked).toBe(2);
    });

    // the page's visibility is under the test's hand: hide(page) and show(page) tell it
    const hide = (page: Page) => setVisibility(page, 'hidden');
    const show = (page: Page) => setVisibility(page, 'visible');
    async function setVisibility(page: Page, state: 'hidden' | 'visible') {
      await page.evaluate((value) => {
        (window as unknown as { visibility: string }).visibility = value;
        document.dispatchEvent(new Event('visibilitychange'));
      }, state);
    }

    test('a tab asks again half an hour after its last question, not after its load', async ({
      page,
    }) => {
      let asked = 0;
      await page.addInitScript(() => {
        (window as unknown as { visibility: string }).visibility = 'visible';
        Object.defineProperty(document, 'visibilityState', {
          configurable: true,
          get: () => (window as unknown as { visibility: string }).visibility,
        });
      });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await stopClock(page, new Date('2026-07-15T12:00:00+02:00'));
      await page.route('**/weather.json', (route) => {
        asked++;
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(READING),
        });
      });
      await open(page);
      await expect.poll(() => asked).toBe(1);
      await page.clock.runFor(10 * 60_000);
      await hide(page); // 12:10
      await page.clock.runFor(30 * 60_000);
      await expect.poll(() => asked, '12:40: a hidden tab asks nothing').toBe(1);
      await show(page);
      await expect.poll(() => asked).toBe(2); // one question, not two
      await page.clock.runFor(29 * 60_000);
      await expect.poll(() => asked, '13:09').toBe(2);
      await page.clock.runFor(2 * 60_000);
      await expect.poll(() => asked, '13:11, half an hour after 12:40').toBe(3);
    });
  });

  // ADR 0007: older than three hours is no weather, on a page shown again as on one loaded
  test('an open tab shows no weather older than three hours when the new one fails', async ({
    page,
  }) => {
    let asked = 0;
    // fog over part of the sky in a strong wind: three clouds out, the rest hidden
    await page.route('**/weather.json', (route) =>
      ++asked === 1
        ? route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({ ...READING, kod: 45, oblacnost: 40, vitr: 30 }),
          })
        : route.fulfill({ status: 404 }),
    );
    await open(page);
    const hero = page.locator('.hero');
    await expect(page.locator('.hero__weather')).toBeVisible();
    await expect(hero).toHaveAttribute('data-weather', 'mlha');
    expect(await page.locator('.hero-cloud[hidden]').count()).toBeGreaterThan(0);
    // three hours and a little later the visitor comes back, and the server has nothing new
    await page.clock.setFixedTime(new Date('2026-07-15T15:01:00+02:00'));
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await expect.poll(() => asked).toBe(2);
    await expect(hero).toHaveAttribute('data-weather-state', 'none');
    await expect(page.locator('.hero__weather')).toBeHidden();
    // the collage as it was built: no fog, no overcast, no cloud hidden, the wind at rest
    await expect(hero).not.toHaveAttribute('data-weather', /.*/);
    await expect(hero).not.toHaveAttribute('data-overcast', /.*/);
    expect(await page.locator('.hero-cloud[hidden]').count()).toBe(0);
    const rates = await page.evaluate(() => [
      ...new Set(
        [...document.querySelectorAll('.hero-cloud, .hero-leaf')].flatMap((piece) =>
          piece.getAnimations().map((animation) => animation.playbackRate),
        ),
      ),
    ]);
    expect(rates).toEqual([1]);
  });

  // the head script stores a click over the base it worked out at the load: day, here
  test('a click on the sun in a tab that has caught up holds', async ({ page }) => {
    await open(page);
    await page.clock.setFixedTime(new Date('2026-07-15T23:00:00+02:00'));
    const comeBack = () =>
      page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await comeBack();
    await expect.poll(() => html(page)).toMatchObject({ lighting: 'night', phase: 'night' });
    await calm(page);
    await page.locator('.hero-sun__toggle').click({ force: true });
    await expect.poll(() => html(page)).toMatchObject({ lighting: 'day', chosen: true });
    await calm(page);
    await comeBack();
    await page.waitForTimeout(300);
    expect(await html(page)).toMatchObject({ lighting: 'day', chosen: true });
    await page.reload({ waitUntil: 'networkidle' });
    expect(await html(page)).toMatchObject({ lighting: 'day', phase: 'night', chosen: true });
  });
});

test.describe('Animace and a return to the tab', () => {
  test('Animace chosen on the page holds a return to the tab when the storage refuses to write it', async ({
    page,
  }) => {
    await open(page);
    await page.evaluate(() => {
      const set = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key: string, value: string) {
        if (key === 'motion-paused') throw new DOMException('full', 'QuotaExceededError');
        return set.call(this, key, value);
      };
    });
    await choose(await openSettings(page), 'Vypnuté');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused');
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused');
  });

  test('Animace chosen in another tab after the page chose still comes through', async ({
    page,
  }) => {
    await open(page);
    await choose(await openSettings(page), 'Vypnuté');
    await page.evaluate(() => {
      localStorage.setItem('motion-paused', '0');
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await expect(page.locator('html')).not.toHaveAttribute('data-motion', 'paused');
  });
});
