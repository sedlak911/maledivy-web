import { expect, type Page, test } from './base';
import { clickInBar } from './helpers';

/**
 * Day and night (DESIGN.md § Osvětlení, ADR 0008). The clock decides how the page starts, a click on
 * the sun overrules it until the next change of day and night. All times are July in Prague: the
 * sun rises about 5:10 and sets about 21:05 there.
 */
const NOON = '2026-07-15T12:00:00';
const LATE = '2026-07-15T23:30:00';
const DAWN = '2026-07-15T06:00:00';
const DUSK = '2026-07-15T20:00:00';
const NEXT_DAY = '2026-07-16T12:00:00';

async function openAt(page: Page, time: string, path = '/') {
  await page.clock.setFixedTime(new Date(time));
  await page.goto(path, { waitUntil: 'networkidle' });
}

const lighting = (page: Page) =>
  page.evaluate(() => document.documentElement.getAttribute('data-lighting'));
const phase = (page: Page) =>
  page.evaluate(() => document.documentElement.getAttribute('data-phase'));
const lightDx = (page: Page) =>
  page.evaluate(() =>
    parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--light-dx')),
  );

test.describe('the clock', () => {
  test('by day the page starts light', async ({ page }) => {
    await openAt(page, NOON);
    await expect.poll(() => lighting(page)).toBe('day');
    expect(await phase(page)).toBe('day');
  });

  test('by night it starts dark', async ({ page }) => {
    await openAt(page, LATE);
    await expect.poll(() => lighting(page)).toBe('night');
    expect(await phase(page)).toBe('night');
    const paper = await page
      .locator('.sheet')
      .first()
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    const [r, g, b] = paper.match(/[\d.]+/g)!.map(Number);
    expect(r! + g! + b!).toBeLessThan(250);
  });

  test('the season comes from the calendar', async ({ page }) => {
    for (const [time, season] of [
      ['2026-07-15T12:00:00', 'summer'],
      ['2026-10-15T12:00:00', 'autumn'],
      ['2026-01-15T12:00:00', 'winter'],
      // review P16: spring has its own colours
      ['2026-04-15T12:00:00', 'spring'],
    ] as const) {
      await openAt(page, time);
      const value = await page.evaluate(() => document.documentElement.dataset.season);
      expect(value, time).toBe(season);
    }
  });

  test('no script: an ordinary day and no switch', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page.locator('html')).toHaveAttribute('data-lighting', 'day');
    await expect(page.locator('[data-lighting-toggle]').filter({ visible: true })).toHaveCount(0);
    await context.close();
  });
});

test.describe('shadows follow the sun', () => {
  test('in the morning the sun is low on the left and shadows fall right', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openAt(page, DAWN);
    expect(await phase(page)).toBe('morning');
    expect(await lightDx(page)).toBeGreaterThan(0.7);
    const sun = (await page.locator('.hero-sun').boundingBox())!;
    expect(sun.x + sun.width / 2).toBeLessThan(1440 * 0.3);
  });

  test('in the evening the sun is low on the right and shadows fall left', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openAt(page, DUSK);
    expect(await phase(page)).toBe('evening');
    expect(await lightDx(page)).toBeLessThan(-0.7);
    const sun = (await page.locator('.hero-sun').boundingBox())!;
    expect(sun.x + sun.width / 2).toBeGreaterThan(1440 * 0.6);
    // and a shadow in the page really goes the other way
    const shadow = await page
      .locator('.sheet .m__lift')
      .first()
      .evaluate((el) => getComputedStyle(el).filter);
    expect(shadow).toMatch(/-\d/);
  });

  test('by day the sun stands high on the left', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openAt(page, NOON);
    expect(await lightDx(page)).toBeGreaterThan(0.4);
    const sun = (await page.locator('.hero-sun').boundingBox())!;
    expect(sun.x + sun.width / 2).toBeLessThan(1440 * 0.3);
    expect(sun.y).toBeLessThan(900 * 0.35);
  });
});

test.describe('the sun as a switch', () => {
  test('is a real button, reachable by keyboard', async ({ page }) => {
    await openAt(page, NOON);
    const toggle = page.locator('.hero-sun__toggle');
    await expect(toggle).toHaveAttribute('type', 'button');
    await expect(toggle).toHaveAttribute('aria-label', 'Přepnout světlý a tmavý režim');
    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect.poll(() => lighting(page)).toBe('night');
    await page.keyboard.press('Enter');
    await expect.poll(() => lighting(page)).toBe('day');
  });

  test('a click drops the sun and raises the moon', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openAt(page, NOON);
    const top = (selector: string) =>
      page.locator(selector).evaluate((el) => el.getBoundingClientRect().top);
    const before = await top('.hero-sun__fall');
    expect(await top('.hero-moon')).toBeGreaterThan(900);
    await page.locator('.hero-sun__toggle').click({ force: true });
    await expect.poll(() => lighting(page)).toBe('night');
    await expect.poll(() => top('.hero-sun__fall')).toBeGreaterThan(900);
    await expect.poll(() => top('.hero-moon')).toBeLessThan(before + 20);
  });

  // review P17: not a straight drop: the sun hops a little, then goes down along an arc, and the
  // moon comes up along one
  test('the sun hops and leaves along an arc, and the moon comes up along one', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openAt(page, NOON);
    await page.locator('.hero-sun__toggle').click({ force: true });
    await expect.poll(() => lighting(page)).toBe('night');
    /** the middle of a piece over its way, its own transition and its arc's held and walked through */
    const path = (piece: string, arc: string) =>
      page.evaluate(
        ([piece, arc]) => {
          const el = document.querySelector(piece)!;
          const moving = [el, document.querySelector(arc)!]
            .flatMap((node) => node.getAnimations())
            .filter((a) => a instanceof CSSTransition && a.transitionProperty === 'translate');
          for (const a of moving) a.pause();
          const end = Math.max(
            ...moving.map((a) => {
              const timing = a.effect!.getComputedTiming();
              return Number(timing.delay) + Number(timing.duration);
            }),
          );
          return Array.from({ length: 21 }, (_, i) => {
            for (const a of moving) a.currentTime = (end * i) / 20;
            const box = el.getBoundingClientRect();
            return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
          });
        },
        [piece, arc],
      );
    /** how far the way bends off the straight line from its start to its end */
    const bend = (points: { x: number; y: number }[]) => {
      const [a, b] = [points[0]!, points.at(-1)!];
      const length = Math.hypot(b.x - a.x, b.y - a.y);
      return Math.max(
        ...points.map(
          (p) => Math.abs((b.x - a.x) * (a.y - p.y) - (a.x - p.x) * (b.y - a.y)) / length,
        ),
      );
    };
    const sun = await path('.hero-sun__fall', '.hero-sun__arc');
    const start = sun[0]!;
    expect(Math.min(...sun.slice(0, 8).map((p) => p.y)), 'a little hop up first').toBeLessThan(
      start.y - 8,
    );
    expect(sun.at(-1)!.y, 'down behind the sea').toBeGreaterThan(900);
    expect(Math.abs(sun.at(-1)!.x - start.x), 'and aside').toBeGreaterThan(200);
    expect(bend(sun), 'along an arc').toBeGreaterThan(40);
    const moon = await path('.hero-moon', '.hero-moon__arc');
    expect(moon[0]!.y).toBeGreaterThan(900);
    expect(bend(moon), 'the moon along an arc too').toBeGreaterThan(40);
  });

  // the owner, 2026-11-10: the piece coming up stopped dead in its place. It slows to rest instead
  test('the piece coming up comes to rest softly, it never stops dead', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openAt(page, NOON);
    /** how far a piece still goes in the last twentieth of its way, as a share of the whole way */
    const lastStep = (piece: string, arc: string) =>
      page.evaluate(
        ([piece, arc]) => {
          const el = document.querySelector(piece)!;
          const moving = [el, document.querySelector(arc)!]
            .flatMap((node) => node.getAnimations())
            .filter((a) => a instanceof CSSTransition && a.transitionProperty === 'translate');
          for (const a of moving) a.pause();
          const end = Math.max(
            ...moving.map((a) => {
              const timing = a.effect!.getComputedTiming();
              return Number(timing.delay) + Number(timing.duration);
            }),
          );
          const at = (share: number) => {
            for (const a of moving) a.currentTime = end * share;
            const box = el.getBoundingClientRect();
            return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
          };
          const [first, late, last] = [at(0), at(0.95), at(1)];
          return (
            Math.hypot(last.x - late.x, last.y - late.y) /
            Math.hypot(last.x - first.x, last.y - first.y)
          );
        },
        [piece, arc],
      );
    await page.locator('.hero-sun__toggle').click({ force: true });
    await expect.poll(() => lighting(page)).toBe('night');
    expect(await lastStep('.hero-moon', '.hero-moon__arc'), 'the moon').toBeLessThan(0.01);
    // a click while the page still cross-fades lands on the fade, not on the switch
    await page.waitForFunction(() =>
      document
        .getAnimations()
        .every(
          (a) => !(a.effect as KeyframeEffect | null)?.pseudoElement?.includes('view-transition'),
        ),
    );
    await page.locator('.hero-sun__toggle').click({ force: true });
    await expect.poll(() => lighting(page)).toBe('day');
    expect(await lastStep('.hero-sun__fall', '.hero-sun__arc'), 'the sun').toBeLessThan(0.01);
  });

  test('the words win over the sun', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openAt(page, NOON);
    const wins = await page.locator('.hero__actions .paper-button').evaluateAll((buttons) =>
      buttons.map((button) => {
        const box = button.getBoundingClientRect();
        const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
        return button.contains(hit);
      }),
    );
    expect(wins).toEqual([true, true]);
  });

  test('the choice lasts until the next change of day and night', async ({ page }) => {
    await openAt(page, NOON);
    await page.locator('.hero-sun__toggle').click({ force: true });
    await expect.poll(() => lighting(page)).toBe('night');
    await page.reload({ waitUntil: 'networkidle' });
    await expect.poll(() => lighting(page), 'still the same afternoon').toBe('night');

    await page.clock.setFixedTime(new Date(LATE));
    await page.reload({ waitUntil: 'networkidle' });
    await expect.poll(() => lighting(page)).toBe('night');

    await page.clock.setFixedTime(new Date(NEXT_DAY));
    await page.reload({ waitUntil: 'networkidle' });
    await expect.poll(() => lighting(page), 'it does not stick for ever').toBe('day');
  });

  test('a choice is forgotten the next day, even if nobody came by at night', async ({ page }) => {
    await openAt(page, NOON);
    await page.locator('.hero-sun__toggle').click({ force: true });
    await expect.poll(() => lighting(page)).toBe('night');
    await page.clock.setFixedTime(new Date(NEXT_DAY));
    await page.reload({ waitUntil: 'networkidle' });
    await expect.poll(() => lighting(page)).toBe('day');
  });

  test('the first click answers even when the weather has moved the lighting', async ({ page }) => {
    await openAt(page, NOON);
    // the real sunset came before the table's, and the weather has already said so
    await page.evaluate(() => {
      document.documentElement.dataset.lighting = 'night';
    });
    await page.locator('.hero-sun__toggle').click({ force: true });
    await expect.poll(() => lighting(page)).toBe('day');
  });

  test('works where the browser keeps nothing', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new Error('denied');
        },
      });
    });
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await openAt(page, NOON);
    await page.locator('.hero-sun__toggle').click({ force: true });
    await expect.poll(() => lighting(page)).toBe('night');
    expect(errors).toEqual([]);
  });

  test('reduced motion: the change is immediate', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1440, height: 900 });
    await openAt(page, NOON);
    await page.locator('.hero-sun__toggle').click({ force: true });
    await expect.poll(() => lighting(page)).toBe('night');
    const moon = page.locator('.hero-moon');
    const seconds = await moon.evaluate((el) =>
      parseFloat(getComputedStyle(el).transitionDuration),
    );
    expect(seconds).toBeLessThan(0.01);
    await expect
      .poll(() => moon.evaluate((el) => el.getBoundingClientRect().top))
      .toBeLessThan(900);
  });
});

test.describe('the switch everywhere else', () => {
  test('the bar has one on every page', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const path of ['/', '/kontakty/', '/pro-rodice/', '/o-nas/']) {
      await openAt(page, NOON, path);
      // the landing page's bar comes in with the first bit of scrolling (review P30)
      if (path === '/')
        await page.evaluate(() => window.scrollTo({ top: 120, behavior: 'instant' }));
      const toggle = page.locator('.site-nav [data-lighting-toggle]').filter({ visible: true });
      await expect(toggle, path).toHaveCount(1);
      const box = (await toggle.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
      await clickInBar(page, toggle);
      await expect.poll(() => lighting(page), path).toBe('night');
      await clickInBar(page, toggle);
      await expect.poll(() => lighting(page), path).toBe('day');
    }
  });

  test('a phone has it in the menu', async ({ page, hasTouch }) => {
    test.skip(!hasTouch, 'phone only');
    await page.setViewportSize({ width: 390, height: 844 });
    await openAt(page, NOON, '/kontakty/');
    await page.locator('.site-nav__toggle').click();
    const toggle = page.locator('#site-menu [data-lighting-toggle]');
    await expect(toggle).toBeVisible();
    await toggle.click();
    await expect.poll(() => lighting(page)).toBe('night');
  });

  test('the whole thing runs under the production CSP', async ({ page }) => {
    const violations: string[] = [];
    page.on('console', (message) => {
      if (/Content Security Policy/i.test(message.text())) violations.push(message.text());
    });
    await openAt(page, LATE);
    await page.locator('.hero-sun__toggle').click({ force: true });
    expect(violations).toEqual([]);
  });
});

test.describe('the night', () => {
  test('headings give up the marker tile and stay readable', async ({ page }) => {
    await openAt(page, LATE);
    const heading = await page
      .locator('.sheet .display-md')
      .first()
      .evaluate((el) => {
        const style = getComputedStyle(el);
        return { image: style.backgroundImage };
      });
    expect(heading.image).toBe('none');
  });

  test('the moon glows and the stars are out', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openAt(page, LATE);
    await expect(page.locator('.hero-moon')).toBeInViewport();
    const stars = await page
      .locator('.hero-stars')
      .evaluate((el) => Number(getComputedStyle(el).opacity));
    expect(stars).toBe(1);
    const glow = await page
      .locator('.hero-moon__glow')
      .evaluate((el) => getComputedStyle(el).backgroundImage);
    expect(glow).toContain('radial-gradient');
  });

  test('the logo turns light on the night sky', async ({ page }) => {
    await openAt(page, LATE);
    const color = await page
      .locator('.logo__cut')
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    const [r, g, b] = color.match(/[\d.]+/g)!.map(Number);
    expect(r! + g! + b!).toBeGreaterThan(500);
  });

  test('the button keeps its dark words on the yellow', async ({ page }) => {
    await openAt(page, LATE);
    const [color, paper] = await page
      .locator('.hero__actions .paper-button')
      .first()
      .evaluate((el) => [
        getComputedStyle(el).color,
        getComputedStyle(el.querySelector('.m__paper, .paper-button__paper') ?? el).backgroundColor,
      ]);
    const sum = (value: string) =>
      value
        .match(/[\d.]+/g)!
        .slice(0, 3)
        .map(Number)
        .reduce((a, b) => a + b, 0);
    expect(sum(color!)).toBeLessThan(200);
    expect(sum(paper!) === 0 || sum(paper!) > 400).toBe(true);
  });
});
