import { expect, type Page, test } from './base';
import { gzipSync } from 'node:zlib';
import { calm, choose, openSettings } from './helpers';

/**
 * The real weather at Borač in the collage (DESIGN.md § Motion, ADR 0007). Data comes through a
 * route, with the times around the suite's fixed noon in July.
 */
const NOON = Date.parse('2026-07-15T12:00:00+02:00') / 1000;
const SUN = {
  vychod: Date.parse('2026-07-15T05:10:00+02:00') / 1000,
  zapad: Date.parse('2026-07-15T21:00:00+02:00') / 1000,
};
const CLEAR = { cas: NOON, teplota: 18.4, kod: 0, oblacnost: 0, vitr: 8, den: true, ...SUN };

async function openWith(page: Page, weather: unknown, path = '/') {
  await page.route('**/weather.json', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(weather) }),
  );
  await page.goto(path, { waitUntil: 'networkidle' });
}

const visibleClouds = (page: Page) => page.locator('.hero-cloud').filter({ visible: true }).count();
const label = (page: Page) => page.locator('.hero__weather');
const sunOpacity = (page: Page) =>
  page.locator('.hero-sun__fall').evaluate((el) => Number(getComputedStyle(el).opacity));

test.describe('without data', () => {
  const broken: [string, (page: Page) => Promise<unknown>, string][] = [
    ['no file', (page) => page.route('**/weather.json', (r) => r.fulfill({ status: 204 })), 'none'],
    [
      'a broken file',
      (page) => page.route('**/weather.json', (r) => r.fulfill({ status: 200, body: '{oops' })),
      'bad',
    ],
    [
      'old data',
      (page) =>
        page.route('**/weather.json', (r) =>
          r.fulfill({ status: 200, body: JSON.stringify({ ...CLEAR, cas: NOON - 4 * 3600 }) }),
        ),
      'stale',
    ],
    ['a failing server', (page) => page.route('**/weather.json', (r) => r.abort()), 'error'],
  ];
  for (const [what, set, state] of broken) {
    test(`${what}: the collage stays as it is, and the hero says ${state}`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.setViewportSize({ width: 1440, height: 900 });
      await set(page);
      await page.goto('/', { waitUntil: 'networkidle' });
      expect(await visibleClouds(page)).toBe(8);
      expect(await sunOpacity(page)).toBe(1);
      await expect(label(page)).toBeHidden();
      await expect(page.locator('.hero')).toHaveAttribute('data-weather-state', state);
      expect(errors).toEqual([]);
    });
  }
});

test.describe('a trace for whoever debugs it (code review K1)', () => {
  const notes = (page: Page) => {
    const seen: string[] = [];
    page.on('console', (message) => seen.push(message.text()));
    return seen;
  };

  test('good data leaves the hero saying ok', async ({ page }) => {
    await openWith(page, CLEAR);
    await expect(page.locator('.hero')).toHaveAttribute('data-weather-state', 'ok');
  });

  test('with ?debug the page notes what became of the weather', async ({ page }) => {
    const seen = notes(page);
    await openWith(page, { ...CLEAR, cas: NOON - 4 * 3600 }, '/?debug');
    await expect
      .poll(() => seen.some((text) => text.startsWith('[maledivy:weather] stale')))
      .toBe(true);
  });

  test('without it the page says nothing', async ({ page }) => {
    const seen = notes(page);
    await openWith(page, CLEAR);
    await expect(page.locator('.hero')).toHaveAttribute('data-weather-state', 'ok');
    expect(seen.filter((text) => text.startsWith('[maledivy:'))).toEqual([]);
  });

  test('?debug holds for the tab, and ?debug=0 ends it', async ({ page }) => {
    const seen = notes(page);
    await openWith(page, CLEAR, '/?debug');
    await page.goto('/o-nas/');
    await page.goto('/');
    await expect
      .poll(() => seen.filter((text) => text.startsWith('[maledivy:weather]')).length)
      .toBe(2);
    await page.goto('/?debug=0');
    await page.goto('/');
    await expect(page.locator('.hero')).toHaveAttribute('data-weather-state', 'ok');
    expect(seen.filter((text) => text.startsWith('[maledivy:weather]')).length).toBe(2);
  });
});

test.describe('the sky', () => {
  test('a clear sky has no clouds', async ({ page }) => {
    await openWith(page, CLEAR);
    await expect.poll(() => visibleClouds(page)).toBe(0);
    expect(await sunOpacity(page)).toBe(1);
  });

  test('half the sky is half the clouds, and on a phone never more than it has', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openWith(page, { ...CLEAR, kod: 2, oblacnost: 50 });
    await expect.poll(() => visibleClouds(page)).toBe(4);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(() => visibleClouds(page)).toBe(3);
  });

  // the owner, 2026-11-10: partly cloudy looked like clear. The scene switch (the dev panel and
  // lab/hero?pocasi=…) took a sky without rain and without overcast for one it already showed
  for (const [sample, clouds] of [
    ['jasno', 0],
    ['polojasno', 4],
    ['zatazeno', 8],
  ] as const) {
    test(`the sample ${sample} shows ${clouds} clouds`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(`/lab/hero/?pocasi=${sample}`, { waitUntil: 'networkidle' });
      await expect.poll(() => visibleClouds(page)).toBe(clouds);
    });
  }

  test('an overcast sky has them all, and the sun only shines through', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openWith(page, { ...CLEAR, kod: 3, oblacnost: 100 });
    await expect.poll(() => visibleClouds(page)).toBe(8);
    await expect.poll(() => sunOpacity(page)).toBeLessThan(0.4);
    await expect(page.locator('.hero-sun__toggle')).toBeVisible();
  });
});

test.describe('what falls', () => {
  test('rain falls, and stops with the settings', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openWith(page, { ...CLEAR, kod: 61, oblacnost: 100 });
    const rain = page.locator('.hero-rain--near');
    await expect(rain).toBeVisible();
    const state = () =>
      rain.evaluate((el) => el.getAnimations().map((animation) => animation.playState));
    await expect.poll(state).toEqual(['running']);
    await choose(await openSettings(page), 'Vypnuté');
    await expect.poll(state).toEqual(['paused']);
  });

  test('one loop of a falling layer is exactly one tile', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openWith(page, { ...CLEAR, kod: 71, oblacnost: 100 });
    const layer = page.locator('.hero-snow--near');
    await expect(layer).toBeVisible();
    const { step, tile } = await layer.evaluate((el) => {
      const animation = el.getAnimations()[0]!;
      animation.pause();
      const { delay, duration } = animation.effect!.getComputedTiming();
      animation.currentTime = Number(delay) + Number(duration);
      const start = el.getBoundingClientRect().top;
      animation.currentTime = Number(delay) + Number(duration) * 2 - 1;
      const end = el.getBoundingClientRect().top;
      return {
        step: end - start,
        tile: parseFloat(getComputedStyle(el).getPropertyValue('--hero-tile')),
      };
    });
    expect(Math.abs(step - tile)).toBeLessThan(1);
  });

  test('reduced motion keeps the weather and stills it', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openWith(page, { ...CLEAR, kod: 61, oblacnost: 100 });
    const rain = page.locator('.hero-rain--near');
    await expect(rain).toBeVisible();
    expect(await rain.evaluate((el) => el.getAnimations().length)).toBe(0);
  });

  test('snow', async ({ page }) => {
    await openWith(page, { ...CLEAR, kod: 73, oblacnost: 100 });
    await expect(page.locator('.hero-snow--near')).toBeVisible();
    await expect(page.locator('.hero-rain--near')).toBeHidden();
  });

  test('fog', async ({ page }) => {
    await openWith(page, { ...CLEAR, kod: 45, oblacnost: 40 });
    await expect(page.locator('.hero-fog--near')).toBeVisible();
  });

  // the owner, 2026-11-10: the lightning flickers and lights the sky; nothing else flashes
  test('a storm has a bolt, and only the lightning flashes', async ({ page }) => {
    await openWith(page, { ...CLEAR, kod: 95, oblacnost: 100 });
    await expect(page.locator('.hero-bolt').filter({ visible: true }).first()).toBeVisible();
    await expect(page.locator('.hero-rain--near')).toBeVisible();
    const flashing = await page.evaluate(() =>
      document
        .querySelector('.first-screen')!
        .getAnimations({ subtree: true })
        .filter((a) => a.effect!.getComputedTiming().iterations === Infinity)
        .filter((a) =>
          (a.effect as KeyframeEffect)
            .getKeyframes()
            .some((frame) => 'opacity' in frame || 'visibility' in frame),
        )
        .map((a) => ((a.effect as KeyframeEffect).target as Element).classList[0]),
    );
    expect(flashing.length).toBeGreaterThan(0);
    expect(new Set(flashing)).toEqual(new Set(['hero-storm', 'hero-flash']));
  });

  // a storm rolls in before it flashes, and while the sky darkens a phone has no room for three
  // more moving layers (ADR 0006)
  test('the lightning waits until the sky has darkened', async ({ page }) => {
    await page.route('**/weather.json', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ...CLEAR, kod: 95, oblacnost: 100 }),
      }),
    );
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const seen = await page.evaluate(
      () =>
        new Promise<{ fading: number; together: number; lit: number }>((resolve) => {
          const hero = document.querySelector('.hero')!;
          const lightning = () =>
            hero
              .getAnimations({ subtree: true })
              .filter((a) => /storm|flash/.test((a as CSSAnimation).animationName ?? '')).length;
          let fading = 0;
          let together = 0;
          const end = performance.now() + 2500;
          const frame = () => {
            const fades = hero
              .getAnimations({ subtree: true })
              .some((a) => 'transitionProperty' in a);
            if (fades) fading++;
            if (fades && lightning() > 0) together++;
            if (performance.now() < end) requestAnimationFrame(frame);
            else resolve({ fading, together, lit: lightning() });
          };
          frame();
        }),
    );
    expect(seen.fading, 'the sky darkened while we watched').toBeGreaterThan(0);
    expect(seen.together, 'no flicker while it did').toBe(0);
    expect(seen.lit, 'then both bolts and the sky').toBe(3);
  });
});

test.describe('the label', () => {
  test('says what the data says', async ({ page }) => {
    await openWith(page, { ...CLEAR, kod: 2, oblacnost: 50 });
    await expect(label(page)).toBeVisible();
    const text = (await label(page).textContent())!.replaceAll(' ', ' ').trim();
    expect(text).toBe('V Borači teď: 18 °C, polojasno');
  });

  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [1024, 768],
    [1440, 900],
    [844, 390],
  ] as const) {
    test(`stays clear of the buttons at ${width}×${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await openWith(page, { ...CLEAR, kod: 95, oblacnost: 100, teplota: -12 });
      await expect(label(page)).toBeVisible();
      const box = (await label(page).boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
      for (const selector of ['.hero__actions']) {
        const other = (await page.locator(selector).boundingBox())!;
        const apart = Math.max(
          box.x - (other.x + other.width),
          other.x - (box.x + box.width),
          box.y - (other.y + other.height),
          other.y - (box.y + box.height),
        );
        expect(apart, selector).toBeGreaterThanOrEqual(12);
      }
    });
  }

  test('the source of the weather is credited', async ({ page }) => {
    await openWith(page, CLEAR);
    await expect(page.locator('.site-footer a[href="https://open-meteo.com/"]')).toHaveCount(1);
  });
});

test.describe('wind', () => {
  test('speeds the clouds and the leaves, not the sea and the sun', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openWith(page, { ...CLEAR, kod: 3, oblacnost: 100, vitr: 20 });
    await expect.poll(() => visibleClouds(page)).toBe(8);
    const rate = (selector: string) =>
      page
        .locator(selector)
        .first()
        .evaluate((el) => el.getAnimations()[0]!.playbackRate);
    await expect.poll(() => rate('.hero-cloud')).toBeCloseTo(1.6);
    await expect.poll(() => rate('.hero-leaf')).toBeCloseTo(1.6);
    expect(await rate('.hero-sea__track')).toBe(1);
    expect(await rate('.hero-sun__breathe')).toBe(1);
  });

  // code review K6: a loop the browser starts anew starts at the speed of the wind
  test('the wind keeps its speed when the loops are rebuilt', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openWith(page, { ...CLEAR, kod: 3, oblacnost: 100, vitr: 20 });
    await expect.poll(() => visibleClouds(page)).toBe(8);
    /** the speeds of every loop the clouds and the leaves now run, each speed once */
    const rates = () =>
      page.evaluate(() => [
        ...new Set(
          [...document.querySelectorAll('.hero-cloud, .hero-leaf')]
            .filter((piece) => piece.checkVisibility())
            .flatMap((piece) => piece.getAnimations())
            .map((animation) => animation.playbackRate.toFixed(2)),
        ),
      ]);
    await expect.poll(rates).toEqual(['1.60']);
    // a weak browser found out late: the hero builds its timeline again (pauseAsWeak)
    await page.evaluate(() => {
      const root = document.documentElement;
      root.dataset.motion = 'paused';
      root.toggleAttribute('data-motion-auto', true);
      document.dispatchEvent(new Event('motion:weak'));
    });
    // the window narrows past 48rem and widens again: the clouds a phone has not start anew
    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(() => visibleClouds(page)).toBeLessThan(8);
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect.poll(() => visibleClouds(page)).toBe(8);
    await expect.poll(rates).toEqual(['1.60']);
  });

  /** how far a palm leaf swings either side of its rest, read at the two ends of its loop */
  const swing = (page: Page) =>
    page
      .locator('.hero-leaf')
      .first()
      .evaluate((leaf) => {
        const animation = leaf.getAnimations()[0]!;
        animation.pause();
        const loop = Number(animation.effect!.getComputedTiming().duration);
        const delay = animation.effect!.getTiming().delay ?? 0;
        // a loop later than asked: with a negative delay an early time is before the animation
        const at = (t: number) => {
          animation.currentTime = t + delay + loop;
          return parseFloat(getComputedStyle(leaf).rotate);
        };
        return Math.abs(at(loop / 2) - at(0)) / 2;
      });

  // review P32: when it blows, the palm leaves flap, not only sway faster
  test('a gale flaps the palm leaves wider than a breeze sways them', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openWith(page, CLEAR);
    await expect.poll(() => label(page).isVisible()).toBe(true);
    const calm = await swing(page);
    expect(calm).toBeCloseTo(4, 0);
    await openWith(page, { ...CLEAR, vitr: 50 });
    await expect.poll(() => swing(page)).toBeCloseTo(calm * 2.25, 0);
  });
});

test.describe('the time of day from the real sun', () => {
  test('the sun times decide the phase and the lighting', async ({ page }) => {
    await openWith(page, { ...CLEAR, zapad: NOON + 3600 });
    const data = () => page.evaluate(() => document.documentElement.dataset.phase);
    await expect.poll(data).toBe('evening');
    await page.unroute('**/weather.json');
    await openWith(page, { ...CLEAR, zapad: NOON - 3600, vychod: NOON - 8 * 3600, den: false });
    await expect.poll(data).toBe('night');
    await expect
      .poll(() => page.evaluate(() => document.documentElement.dataset.lighting))
      .toBe('night');
  });

  test("a visitor's choice wins over the sun times", async ({ page }) => {
    await page.route('**/weather.json', (route) => route.fulfill({ status: 204 }));
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.locator('.hero-sun__toggle').click({ force: true });
    await expect
      .poll(() => page.evaluate(() => document.documentElement.dataset.lighting))
      .toBe('night');
    await page.unroute('**/weather.json');
    await openWith(page, { ...CLEAR, kod: 0 });
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => document.documentElement.dataset.lighting)).toBe('night');
  });

  test('a fixed look wins over the sun times', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('lighting-mode', 'noc'));
    await openWith(page, CLEAR);
    await expect(page.locator('.hero__weather')).toBeVisible();
    const html = () =>
      page.evaluate(() => ({
        lighting: document.documentElement.dataset.lighting,
        mode: document.documentElement.dataset.lightingMode,
        phase: document.documentElement.dataset.phase,
      }));
    expect(await html()).toEqual({ lighting: 'night', mode: 'noc', phase: 'day' });
  });

  test('the weather changes the look softly', async ({ page }) => {
    // the head's table says it is still day at 21:15, the real sunset (20:00) says it is night
    const at = Date.parse('2026-07-15T21:15:00+02:00');
    await page.addInitScript(() => {
      const w = window as unknown as { transitions: { before?: string; after?: string }[] };
      w.transitions = [];
      const original = document.startViewTransition?.bind(document);
      document.startViewTransition = ((cb?: () => void) => {
        const entry: { before?: string; after?: string } = {};
        w.transitions.push(entry);
        return original?.(() => {
          entry.before = document.documentElement.dataset.lighting;
          cb?.();
          entry.after = document.documentElement.dataset.lighting;
        });
      }) as typeof document.startViewTransition;
    });
    await page.clock.setFixedTime(new Date(at));
    await page.route('**/weather.json', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ...CLEAR,
          cas: at / 1000,
          zapad: Date.parse('2026-07-15T20:00:00+02:00') / 1000,
          den: false,
        }),
      }),
    );
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect
      .poll(() => page.evaluate(() => document.documentElement.dataset.lighting))
      .toBe('night');
    const transitions = await page.evaluate(
      () => (window as unknown as { transitions: unknown[] }).transitions,
    );
    expect(transitions).toEqual([{ before: 'day', after: 'night' }]);
  });

  test('a sun click survives a reload where the head table and the real sun disagree', async ({
    page,
  }) => {
    const at = Date.parse('2026-07-15T21:15:00+02:00');
    await page.clock.setFixedTime(new Date(at));
    await page.route('**/weather.json', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ...CLEAR,
          cas: at / 1000,
          zapad: Date.parse('2026-07-15T20:00:00+02:00') / 1000,
          den: false,
        }),
      }),
    );
    const lighting = () => page.evaluate(() => document.documentElement.dataset.lighting);
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect.poll(lighting).toBe('night');
    // while the soft change plays, the page does not take clicks
    await calm(page);
    await page.locator('.hero-sun__toggle').click({ force: true });
    await expect.poll(lighting).toBe('day');
    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.locator('.hero')).toHaveAttribute('data-weather-state', 'ok');
    await page.waitForTimeout(500);
    expect(await lighting()).toBe('day');
  });
});

test.describe('the seasons', () => {
  for (const [time, season] of [
    ['2026-10-15T12:00:00+02:00', 'autumn'],
    ['2026-01-15T12:00:00+01:00', 'winter'],
  ] as const) {
    test(`${season} changes the colours of the island only`, async ({ page }) => {
      const color = (selector: string) =>
        page
          .locator(selector)
          .first()
          .evaluate((el) => getComputedStyle(el).backgroundColor);
      await page.goto('/', { waitUntil: 'networkidle' });
      const summer = {
        leaf: await color('.hero-leaf .m__paper'),
        sheet: await color('.page-sheet'),
      };
      await page.clock.setFixedTime(new Date(time));
      await page.goto('/', { waitUntil: 'networkidle' });
      expect(await color('.hero-leaf .m__paper')).not.toBe(summer.leaf);
      expect(await color('.page-sheet')).toBe(summer.sheet);
    });
  }

  test('autumn drops leaves, summer does not', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page.locator('.hero-fall').filter({ visible: true })).toHaveCount(0);
    await page.clock.setFixedTime(new Date('2026-10-15T12:00:00+02:00'));
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page.locator('.hero-fall--near')).toBeVisible();
  });

  test('leaves fall in two layers, the far one smaller and slower, on a phone in one (review P7)', async ({
    page,
  }) => {
    await page.clock.setFixedTime(new Date('2026-10-15T12:00:00+02:00'));
    for (const [width, layers] of [
      [1440, 2],
      [390, 1],
    ] as const) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/', { waitUntil: 'networkidle' });
      await expect(page.locator('.hero-fall').filter({ visible: true })).toHaveCount(layers);
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });
    /** pixels a second, and the tile they fall in */
    const pace = (selector: string) =>
      page.locator(selector).evaluate((el) => {
        const tile = parseFloat(getComputedStyle(el).getPropertyValue('--hero-tile'));
        const duration = Number(el.getAnimations()[0]!.effect!.getComputedTiming().duration);
        return { tile, speed: tile / duration };
      });
    const far = await pace('.hero-fall--far');
    const near = await pace('.hero-fall--near');
    expect(far.tile).toBeLessThan(near.tile);
    expect(far.speed).toBeLessThan(near.speed);
  });

  test('winter lays snow on the beach', async ({ page }) => {
    const sand = () =>
      page
        .locator('.hero-beach .m__paper')
        .first()
        .evaluate((el) => {
          // a color-mix comes back in oklab: let a canvas say what it is in plain channels
          const context = document.createElement('canvas').getContext('2d')!;
          context.fillStyle = getComputedStyle(el).backgroundColor;
          context.fillRect(0, 0, 1, 1);
          const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
          return r! + g! + b!;
        });
    await page.goto('/', { waitUntil: 'networkidle' });
    const summer = await sand();
    await page.clock.setFixedTime(new Date('2026-01-15T12:00:00+01:00'));
    await page.goto('/', { waitUntil: 'networkidle' });
    expect(await sand()).toBeGreaterThan(summer + 40);
  });

  // review P16: a spring of its own, a lighter sky and blossom falling instead of leaves
  test('spring lightens the sky and drops blossom, not leaves', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });
    const summer = await channels(page, '.hero-sky .m__paper');
    await page.clock.setFixedTime(new Date('2026-04-15T12:00:00+02:00'));
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page.locator('html')).toHaveAttribute('data-season', 'spring');
    const spring = await channels(page, '.hero-sky .m__paper');
    expect(spring.reduce((a, b) => a + b)).toBeGreaterThan(summer.reduce((a, b) => a + b) + 10);
    await expect(page.locator('.hero-fall').filter({ visible: true })).toHaveCount(0);
    await expect(page.locator('.hero-petals').filter({ visible: true })).toHaveCount(2);
    const [r, , b] = await channels(page, '.hero-petals--near .m__paper');
    expect(r, 'blossom is pink').toBeGreaterThan(b!);
  });
});

/** the plain channels of a colour, which a color-mix gives back in oklab */
function channels(page: Page, selector: string) {
  return page
    .locator(selector)
    .first()
    .evaluate((el) => {
      const context = document.createElement('canvas').getContext('2d')!;
      context.fillStyle = getComputedStyle(el).backgroundColor;
      context.fillRect(0, 0, 1, 1);
      return [...context.getImageData(0, 0, 1, 1).data.slice(0, 3)];
    });
}

test.describe('the cost', () => {
  test('the browser never asks a third party', async ({ page }) => {
    const hosts = new Set<string>();
    page.on('request', (request) => hosts.add(new URL(request.url()).host));
    await openWith(page, CLEAR);
    const here = new URL(page.url()).host;
    expect([...hosts].filter((host) => host && host !== here)).toEqual([]);
  });

  test('weather moves nothing', async ({ page }) => {
    await page.addInitScript(() => {
      (window as unknown as { shift: number }).shift = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as unknown as { value: number }[]) {
          (window as unknown as { shift: number }).shift += entry.value;
        }
      }).observe({ type: 'layout-shift', buffered: true });
    });
    await page.setViewportSize({ width: 1440, height: 900 });
    await openWith(page, { ...CLEAR, kod: 61, oblacnost: 100 });
    await page.waitForTimeout(500);
    const shift = await page.evaluate(() => (window as unknown as { shift: number }).shift);
    expect(shift).toBeLessThanOrEqual(0.05);
  });

  // what falls for the season rests on a phone while the weather has a layer of its own. Rain and
  // snow are one layer each, and winter drops nothing of its own: its falling case is snow (P41)
  const rain = ['rain', 61, '.hero-rain--near'] as const;
  const snow = ['snow', 73, '.hero-snow--near'] as const;
  for (const [season, date, falling] of [
    ['summer', '2026-07-15T12:00:00+02:00', rain],
    ['autumn', '2026-10-15T12:00:00+02:00', rain],
    ['spring', '2026-04-15T12:00:00+02:00', rain],
    ['winter', '2026-01-15T12:00:00+01:00', snow],
  ] as const) {
    for (const [what, kod, layer] of [
      falling,
      ['fog', 45, '.hero-fog--near'],
      // the bolts flicker and the sky flashes: three layers more (the owner, 2026-11-10)
      ['a storm', 95, '.hero-cloud--near .hero-bolt'],
    ] as const) {
      test(`at most 25 moving layers in ${what} on a phone in ${season}`, async ({ page }) => {
        const at = Date.parse(date) / 1000;
        await page.clock.setFixedTime(new Date(date));
        await page.setViewportSize({ width: 390, height: 844 });
        await openWith(page, {
          ...CLEAR,
          kod,
          oblacnost: 100,
          cas: at,
          vychod: at - 6 * 3600,
          zapad: at + 7 * 3600,
        });
        await expect(page.locator(layer)).toBeVisible();
        const layers = await movingLayers(page);
        test.info().annotations.push({ type: 'moving layers', description: String(layers) });
        expect(layers).toBeLessThanOrEqual(25);
      });
    }
  }

  test('the file stays small', async () => {
    const sample = JSON.stringify(CLEAR);
    expect(gzipSync(sample).length).toBeLessThan(300);
  });
});

/** what the compositor moves on the first screen: running animations and promised transforms */
function movingLayers(page: Page) {
  return page.evaluate(() => {
    const moving = new Set<Element>();
    const first = document.querySelector('.first-screen')!;
    for (const a of first.getAnimations({ subtree: true })) {
      // the two fades of the intro (ADR 0035) run once in the first five seconds and are gone
      if ((a as CSSAnimation).animationName === 'hero-intro') continue;
      moving.add((a.effect as KeyframeEffect).target as Element);
    }
    for (const el of first.querySelectorAll('*')) {
      if (getComputedStyle(el).willChange.includes('transform')) moving.add(el);
    }
    return moving.size;
  });
}
