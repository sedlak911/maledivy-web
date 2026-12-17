import { expect, type Locator, type Page, test } from './base';
import { calm, choose, GEAR, openSettings } from './helpers';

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
      .locator('.page-sheet')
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
    await expect(toggle).toHaveAccessibleName('Denní režim. Přepnout na noc.');
    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect.poll(() => lighting(page)).toBe('night');
    await expect(toggle).toHaveAccessibleName('Noční režim. Přepnout na den.');
    await page.keyboard.press('Enter');
    await expect.poll(() => lighting(page)).toBe('day');
    await expect(toggle).toHaveAccessibleName('Denní režim. Přepnout na noc.');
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

test.describe('the settings', () => {
  const settings = (page: Page) => page.locator('#site-settings');
  const mode = (page: Page) =>
    page.evaluate(() => document.documentElement.getAttribute('data-lighting-mode'));
  const stored = (page: Page, key: string) => page.evaluate((k) => localStorage.getItem(k), key);
  const checked = (form: Locator, name: string) =>
    form.evaluate(
      (el, n) => (el.querySelector(`input[name="${n}"]:checked`) as HTMLInputElement | null)?.value,
      name,
    );

  test('every page has the gear next to Přihlášení and no sun button in the bar', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const path of ['/', '/o-nas/', '/kontakty/']) {
      await openAt(page, NOON, path);
      if (path === '/')
        await page.evaluate(() => window.scrollTo({ top: 120, behavior: 'instant' }));
      const gear = page.locator(GEAR);
      await expect(gear, path).toBeVisible();
      await expect(gear, path).toHaveAttribute('aria-label', 'Nastavení');
      const box = (await gear.boundingBox())!;
      expect(box.width, path).toBeGreaterThanOrEqual(44);
      expect(box.height, path).toBeGreaterThanOrEqual(44);
      const cta = (await page.locator('.site-nav__cta').boundingBox())!;
      expect(box.x + box.width, `${path}: left of Přihlášení`).toBeLessThanOrEqual(cta.x);
      expect(cta.x - (box.x + box.width), `${path}: next to it`).toBeLessThanOrEqual(24);
      // the sun stays a switch in the scene, and only there
      await expect(page.locator('.site-nav [data-lighting-toggle]'), path).toHaveCount(0);
      await expect(page.locator('[data-lighting-toggle]:not(.hero-sun__toggle)'), path).toHaveCount(
        0,
      );
    }
  });

  test('a phone has the settings in the menu', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openAt(page, NOON, '/kontakty/');
    await expect(page.locator(GEAR)).toBeHidden();
    await page.locator('.site-nav__toggle').click();
    const form = page.locator('#site-menu form[data-settings]');
    await expect(form).toBeVisible();
    await expect(form.getByRole('group', { name: 'Vzhled' })).toBeVisible();
    await expect(form.getByRole('group', { name: 'Animace' })).toBeVisible();
    await choose(form, 'Noc');
    await expect.poll(() => lighting(page)).toBe('night');
  });

  test('the gear opens the settings and Escape closes them, focus back on the gear', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openAt(page, NOON, '/o-nas/');
    await page.locator(GEAR).focus();
    await page.keyboard.press('Enter');
    await expect(settings(page)).toBeVisible();
    await page.keyboard.press('Tab');
    expect(
      await page.evaluate(() => Boolean(document.activeElement?.closest('#site-settings'))),
    ).toBe(true);
    await page.keyboard.press('Escape');
    await expect(settings(page)).toBeHidden();
    expect(
      await page.evaluate(() => document.activeElement?.matches('[popovertarget="site-settings"]')),
    ).toBe(true);
  });

  test('the radios move with the arrow keys', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openAt(page, NOON, '/o-nas/');
    await page.locator(GEAR).focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    const focused = () =>
      page.evaluate(() => {
        const el = document.activeElement as HTMLInputElement;
        return `${el.name}=${el.value}${el.checked ? '' : ' (not checked)'}`;
      });
    expect(await focused()).toBe('vzhled=auto');
    await page.keyboard.press('ArrowRight');
    expect(await focused()).toBe('vzhled=den');
    await expect.poll(() => mode(page)).toBe('den');
    await page.keyboard.press('ArrowRight');
    expect(await focused()).toBe('vzhled=noc');
    await expect.poll(() => lighting(page)).toBe('night');
    await page.keyboard.press('Tab');
    expect(await focused()).toBe('animace=on');
    await page.keyboard.press('ArrowRight');
    expect(await focused()).toBe('animace=off');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused');
  });

  test('choosing Noc darkens every page and survives a reload', async ({ page }) => {
    await openAt(page, NOON, '/o-nas/');
    await choose(await openSettings(page), 'Noc');
    await expect.poll(() => lighting(page)).toBe('night');
    expect(await mode(page)).toBe('noc');
    expect(await stored(page, 'lighting-mode')).toBe('noc');
    await page.reload({ waitUntil: 'networkidle' });
    await expect.poll(() => lighting(page), 'after a reload').toBe('night');
    for (const path of ['/kontakty/', '/']) {
      await openAt(page, NOON, path);
      await expect.poll(() => lighting(page), path).toBe('night');
      expect(await mode(page), path).toBe('noc');
    }
  });

  test('choosing Den holds the day at midnight', async ({ page }) => {
    await openAt(page, LATE, '/o-nas/');
    await expect.poll(() => lighting(page)).toBe('night');
    await choose(await openSettings(page), 'Den');
    await expect.poll(() => lighting(page)).toBe('day');
    await page.reload({ waitUntil: 'networkidle' });
    await expect.poll(() => lighting(page)).toBe('day');
    await openAt(page, LATE, '/');
    await expect.poll(() => lighting(page), 'the landing too, weather or not').toBe('day');
  });

  test("Podle slunce brings the clock back and forgets the sun's choice", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openAt(page, NOON);
    const form = await openSettings(page);
    await choose(form, 'Noc');
    await expect.poll(() => lighting(page)).toBe('night');
    await page.keyboard.press('Escape');
    // the sun turns the fixed night into a day for now
    await calm(page);
    await page.locator('.hero-sun__toggle').click({ force: true });
    await expect.poll(() => lighting(page)).toBe('day');
    expect(await stored(page, 'lighting')).toBeTruthy();
    await choose(await openSettings(page), 'Podle slunce');
    await expect.poll(() => mode(page)).toBe('auto');
    expect(await lighting(page)).toBe('day');
    expect(await stored(page, 'lighting'), "the sun's choice is gone").toBeNull();
    expect(await stored(page, 'lighting-mode')).toBeNull();
    await expect(page.locator('html')).not.toHaveAttribute('data-lighting-chosen');
    // the evening comes by the clock again, no choice of the sun holds it
    await openAt(page, LATE);
    await expect.poll(() => lighting(page)).toBe('night');
  });

  test('Podle slunce, tapped again, undoes a click on the sun', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openAt(page, NOON);
    await page.locator('.hero-sun__toggle').click({ force: true });
    await expect.poll(() => lighting(page)).toBe('night');
    const form = await openSettings(page);
    const auto = form.getByRole('radio', { name: 'Podle slunce', exact: true });
    await expect(auto, 'it is the base still').toBeChecked();
    await calm(page);
    await auto.click();
    await expect.poll(() => lighting(page)).toBe('day');
    expect(await stored(page, 'lighting')).toBeNull();
    await expect(page.locator('html')).not.toHaveAttribute('data-lighting-chosen');
  });

  test('a page without the sun undoes its choice too, by a tap on the words', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openAt(page, NOON);
    await page.locator('.hero-sun__toggle').click({ force: true });
    await expect.poll(() => lighting(page)).toBe('night');
    await openAt(page, NOON, '/o-nas/');
    await expect.poll(() => lighting(page), 'the choice holds on the next page').toBe('night');
    const form = await openSettings(page);
    await calm(page);
    await form.getByText('Podle slunce', { exact: true }).click();
    await expect.poll(() => lighting(page)).toBe('day');
    expect(await stored(page, 'lighting')).toBeNull();
    await openAt(page, NOON, '/kontakty/');
    await expect.poll(() => lighting(page), 'and on the page after').toBe('day');
  });

  test("the arrow keys choose away and back, and the sun's choice is gone", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openAt(page, NOON);
    await page.locator('.hero-sun__toggle').click({ force: true });
    await expect.poll(() => lighting(page)).toBe('night');
    await openSettings(page);
    await calm(page);
    await page.keyboard.press('Tab');
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => mode(page)).toBe('den');
    await page.keyboard.press('ArrowLeft');
    await expect.poll(() => mode(page)).toBe('auto');
    await expect.poll(() => lighting(page)).toBe('day');
    expect(await stored(page, 'lighting')).toBeNull();
  });

  test('a choice in the settings wipes what the sun chose', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openAt(page, NOON);
    await page.locator('.hero-sun__toggle').click({ force: true });
    await expect.poll(() => lighting(page)).toBe('night');
    await choose(await openSettings(page), 'Den');
    await expect.poll(() => lighting(page)).toBe('day');
    expect(await stored(page, 'lighting')).toBeNull();
    await expect(page.locator('html')).not.toHaveAttribute('data-lighting-chosen');
    await page.reload({ waitUntil: 'networkidle' });
    await expect.poll(() => lighting(page)).toBe('day');
  });

  test('the sun in the scene still switches, for now', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openAt(page, NOON);
    await choose(await openSettings(page), 'Den');
    await page.keyboard.press('Escape');
    await calm(page);
    await page.locator('.hero-sun__toggle').click({ force: true });
    await expect.poll(() => lighting(page)).toBe('night');
    const form = await openSettings(page);
    expect(await checked(form, 'vzhled'), 'the base is still the day').toBe('den');
    await page.reload({ waitUntil: 'networkidle' });
    await expect.poll(() => lighting(page), 'the sun holds for now').toBe('night');
  });

  test('the bar and the phone menu show the same settings', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openAt(page, NOON, '/kontakty/');
    await page.locator('.site-nav__toggle').click();
    const menu = page.locator('#site-menu form[data-settings]');
    await choose(menu, 'Noc');
    await choose(menu, 'Vypnuté');
    await page.keyboard.press('Escape');
    await page.setViewportSize({ width: 1440, height: 900 });
    const bar = await openSettings(page);
    expect(await checked(bar, 'vzhled')).toBe('noc');
    expect(await checked(bar, 'animace')).toBe('off');
    await choose(bar, 'Den');
    await page.keyboard.press('Escape');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('.site-nav__toggle').click();
    await expect(menu).toBeVisible();
    expect(await checked(menu, 'vzhled')).toBe('den');
    expect(await checked(menu, 'animace')).toBe('off');
    // two copies, two groups each: a choice in one never unchecks the other
    const groups = await page
      .locator('form[data-settings]')
      .evaluateAll((forms) => forms.map((form) => form.querySelectorAll('input:checked').length));
    expect(groups).toEqual([2, 2]);
  });

  test('the settings work where the browser keeps nothing', async ({ page }) => {
    await page.addInitScript(() => {
      const refuse = () => {
        throw new Error('storage is off');
      };
      Storage.prototype.getItem = refuse;
      Storage.prototype.setItem = refuse;
      Storage.prototype.removeItem = refuse;
    });
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await openAt(page, NOON);
    let form = await openSettings(page);
    await choose(form, 'Noc');
    await expect.poll(() => lighting(page)).toBe('night');
    await choose(form, 'Vypnuté');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused');
    await page.keyboard.press('Escape');
    form = await openSettings(page);
    expect(await checked(form, 'vzhled')).toBe('noc');
    expect(await checked(form, 'animace')).toBe('off');
    await choose(form, 'Podle slunce');
    await expect.poll(() => lighting(page)).toBe('day');
    expect(errors).toEqual([]);
  });

  test('no script, no gear', async ({ browser }, testInfo) => {
    const context = await browser.newContext({
      baseURL: testInfo.project.use.baseURL,
      javaScriptEnabled: false,
      viewport: { width: 390, height: 844 },
    });
    const page = await context.newPage();
    await page.goto('/kontakty/', { waitUntil: 'networkidle' });
    await expect(page.locator('form[data-settings]').filter({ visible: true })).toHaveCount(0);
    // the menu opens without a script, and has no settings in it then
    await page.locator('.site-nav__toggle').click();
    await expect(page.locator('#site-menu')).toBeVisible();
    await expect(page.locator('#site-menu form[data-settings]')).toBeHidden();
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(page.locator(GEAR)).toBeHidden();
    await context.close();
  });

  test('the whole thing runs under the production CSP', async ({ page }) => {
    const violations: string[] = [];
    page.on('console', (message) => {
      if (/Content Security Policy/i.test(message.text())) violations.push(message.text());
    });
    await openAt(page, LATE);
    await page.locator('.hero-sun__toggle').click({ force: true });
    await expect.poll(() => lighting(page)).toBe('day');
    await choose(await openSettings(page), 'Den');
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

test.describe('the night layers', () => {
  test('by night a link answers with the wave drawn for dark paper, and the page asks for dark controls', async ({
    page,
  }, testInfo) => {
    await openAt(page, LATE, '/kontakty/');
    if (testInfo.project.name === 'desktop-1440') {
      const link = page.locator('main a[href^="tel:"]').first();
      await link.hover();
      const box = (await link.boundingBox())!;
      await page.screenshot({
        path: 'lab-shots/night/link-hover-desktop-1440.png',
        clip: {
          x: Math.max(0, box.x - 24),
          y: Math.max(0, box.y - 24),
          width: box.width + 48,
          height: box.height + 48,
        },
      });
    }
    const root = (name: string) =>
      page.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(n), name);
    expect(await root('--wave-1')).toContain('underline-on-dark-1');
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)).toBe(
      'dark',
    );
    await openAt(page, LATE, '/pro-rodice/');
    expect(
      await page
        .locator('.faq')
        .first()
        .evaluate((el) => getComputedStyle(el).getPropertyValue('--wave-1')),
    ).toContain('underline-on-dark-1');
  });

  test('at night the caption under a classic print is written in the ink of the night', async ({
    page,
  }, testInfo) => {
    await openAt(page, LATE, '/lab/album/');
    const caption = page.locator('main .m-instax--classic > .m__caption').first();
    if (testInfo.project.name === 'mobile-390') {
      await caption.scrollIntoViewIfNeeded();
      await caption.locator('xpath=ancestor::figure[1]').screenshot({
        path: 'lab-shots/night/album-classic-caption-mobile-390.png',
      });
    }
    expect(await caption.evaluate((el) => getComputedStyle(el).color)).toBe('rgb(238, 231, 216)');
  });
});

test.describe('the paper tape', () => {
  test('paper tape casts two shadows toward the light', async ({ page }, testInfo) => {
    for (const [time, name] of [
      [NOON, 'day'],
      [DUSK, 'evening'],
      [LATE, 'night'],
    ] as const) {
      await openAt(page, time);
      const tape = page.locator('.m__fastener--paper').first();
      await tape.scrollIntoViewIfNeeded();
      // the note the tape holds, for the eye of the owner (it is a place for taste)
      await tape.locator('xpath=ancestor::*[contains(@class, "paper-note")][1]').screenshot({
        path: `lab-shots/tape/${testInfo.project.name}-${name}.png`,
      });
      const filter = await tape.evaluate((el) => getComputedStyle(el).filter);
      // computed: drop-shadow(rgba(…) <dx> <dy> <blur>) drop-shadow(…)
      const drops = [...filter.matchAll(/drop-shadow\(([^)]*\)[^)]*)\)/g)].map((m) =>
        m[1]!
          .replace(/rgba?\([^)]*\)/, '')
          .trim()
          .split(/\s+/)
          .map(parseFloat),
      );
      expect(drops, `${name}: ${filter}`).toHaveLength(2);
      const ambientDx = drops[1]![0]!;
      expect(Math.sign(ambientDx), name).toBe(Math.sign(await lightDx(page)));
    }
  });
});

// Z15: a click in the cross-fade of day and night (the weather brings one at the load and every 30 minutes).
// Chromium 158.0.8127.18 (Playwright 1.65.0): with `pointer-events: none` on `::view-transition` and on
// every `::view-transition-*` pseudo-element (set by this test), `document.elementFromPoint` during the
// fade still returns <html> and the click hits 0 times, so no CSS fix exists. Remove `fixme` to check a
// later browser: when this test passes, `::view-transition { pointer-events: none; }` in base.css is the fix.
test.fixme('a click during the cross-fade of day and night lands where the hand is', async ({
  page,
}) => {
  await openAt(page, NOON, '/kontakty/');
  await page.addStyleTag({
    content: `
      ::view-transition-old(root), ::view-transition-new(root) { animation-duration: 3s !important; }
      ::view-transition, ::view-transition-group(*), ::view-transition-image-pair(*),
      ::view-transition-old(*), ::view-transition-new(*) { pointer-events: none; }`,
  });
  await page.evaluate(() => {
    const w = window as unknown as { hits: number };
    w.hits = 0;
    document.addEventListener(
      'click',
      (event) => {
        if ((event.target as Element).closest('main a')) {
          w.hits++;
          event.preventDefault();
        }
      },
      true,
    );
    document.startViewTransition(() => {
      document.documentElement.dataset.lighting = 'night';
    });
  });
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .some((a) =>
        String((a.effect as KeyframeEffect | null)?.pseudoElement ?? '').startsWith(
          '::view-transition',
        ),
      ),
  );
  const box = (await page.locator('main a').first().boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  expect(await page.evaluate(() => (window as unknown as { hits: number }).hits)).toBe(1);
});
