import sharp from 'sharp';
import { expect, type Page, test } from './base';
import { SEA_BACK, SEA_FRONT, seaProfile, SEA_TILE } from '../../tools/generate-edges';

/**
 * What the collage shows and how it leaves, after the owner's review (DESIGN.md § Motion): clouds
 * in depth, a sun on the side the shadows fall from, a sea and a sky that stay.
 */
async function open(page: Page, path = '/') {
  await page.goto(path, { waitUntil: 'networkidle' });
}

/**
 * Where the hero's track ends, as hero.ts reckons it: the sheet's top edge passes under the bars,
 * the page's own scroll padding below the window's top (more while the notice is open)
 */
const trackEnd = (page: Page) =>
  page.evaluate(() => {
    const first = document.querySelector('.first-screen')!;
    const margin = parseFloat(getComputedStyle(first).marginBlockEnd);
    const bars =
      parseFloat(getComputedStyle(document.documentElement).scrollPaddingBlockStart) || 0;
    return Math.floor(first.getBoundingClientRect().bottom + window.scrollY + margin - bars);
  });

async function scrollTrack(page: Page, fraction: number) {
  const end = await trackEnd(page);
  await page.evaluate(
    (top) => window.scrollTo({ top, behavior: 'instant' }),
    Math.round(end * fraction),
  );
}

test.describe('the top of the sea', () => {
  // the owner's horizontal line: a repeating mask sampled across its own edge paints the tile's
  // opaque foot along the top of the strip, in the empty sky well above the waterline. It shows on
  // an ordinary monitor and hardly at all at 2×, where the rest of this suite runs. Everything but
  // the sea is hidden; without the year under it (P8) the title reaches down to the horizon
  test.use({ deviceScaleFactor: 1 });

  for (const y of [0, 1700]) {
    test(`no line of sea runs above the waterline at scroll ${y}`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto('/', { waitUntil: 'networkidle' });
      await page.addStyleTag({
        content: `html, body { background: rgb(255 255 255) !important; }
          body::before, body::after, .page-sheet, .site-nav, .notice-bar, .hero__title, .hero__over,
          .hero-sky, .hero-sun, .hero-clouds, .hero-group--front, .hero-group--weather {
            visibility: hidden !important;
          }`,
      });
      await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
      await page.waitForTimeout(1300);
      const top = await page.evaluate(
        () => document.querySelector('.hero-sea__track--back')!.getBoundingClientRect().top,
      );
      const clip = { x: 0, y: Math.floor(top) - 4, width: 1440, height: 16 };
      const { data, info } = await sharp(await page.screenshot({ clip }))
        .removeAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
      let darkest = 255;
      for (let i = 0; i < data.length; i += info.channels) darkest = Math.min(darkest, data[i]!);
      expect(darkest).toBeGreaterThanOrEqual(250);
    });
  }
});

test.describe('after the graphic review', () => {
  const box = (page: Page, selector: string) =>
    page.evaluate((sel) => {
      const r = document.querySelector(sel)!.getBoundingClientRect();
      return { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
    }, selector);
  const paper = (page: Page, selector: string) =>
    page.evaluate(
      (sel) => getComputedStyle(document.querySelector(sel)!).backgroundColor,
      selector,
    );
  const SAND = '.hero-beach > .m > .m__lift > .m__paper';

  for (const [width, height] of [
    [1440, 900],
    [1470, 734],
    [1024, 1366],
    [390, 844],
  ] as const) {
    test(`clouds only graze the title at ${width}×${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      const m = await page.evaluate(() => {
        const logo = document.querySelector('.logo--hero')!.getBoundingClientRect();
        return [...document.querySelectorAll('.hero-cloud--near')]
          .filter((cloud) => getComputedStyle(cloud).display !== 'none')
          .map((cloud) => {
            const r = cloud.getBoundingClientRect();
            return (
              Math.max(0, Math.min(r.bottom, logo.bottom) - Math.max(r.top, logo.top)) / logo.height
            );
          });
      });
      expect(m.length).toBeGreaterThan(0);
      // the sample's word pushes the title up; the production page has more room still
      for (const share of m) expect(share).toBeLessThanOrEqual(0.5);
    });

    test(`the sun keeps off the title at ${width}×${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      const sun = await box(page, '.hero-sun');
      const logo = await box(page, '.logo--hero');
      const apart =
        sun.right <= logo.left ||
        sun.left >= logo.right ||
        sun.bottom <= logo.top ||
        sun.top >= logo.bottom;
      expect(apart).toBe(true);
    });
  }

  test('at the first look no cloud lies over the title', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const m = await page.evaluate(() => {
      const logo = document.querySelector('.logo--hero')!.getBoundingClientRect();
      return [...document.querySelectorAll('.hero-cloud--near')].filter((cloud) => {
        const r = cloud.getBoundingClientRect();
        return r.right > logo.left && r.left < logo.right;
      }).length;
    });
    expect(m).toBe(0);
  });

  for (const [width, height] of [
    [1440, 900],
    [1024, 1366],
  ] as const) {
    test(`the trunk does not slice the tent at ${width}×${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      const trunk = await box(page, '.hero-palm--left .hero-palm__trunk');
      const tent = await box(page, '.hero-camp__tent');
      expect(tent.left).toBeGreaterThanOrEqual(trunk.right);
    });
  }

  test('in the evening the sun goes down behind the sea, clear of the palm', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.clock.setFixedTime(new Date('2026-07-15T20:15:00+02:00'));
    await open(page);
    await expect(page.locator('html')).toHaveAttribute('data-phase', 'evening');
    const sun = await box(page, '.hero-sun');
    const sea = await box(page, '.hero-sea');
    expect(sun.top).toBeLessThan(sea.top);
    expect(sun.bottom).toBeGreaterThan(sea.top);
    const palm = await box(page, '.hero-palm--right');
    expect(sun.right + 0.3 * (sun.right - sun.left)).toBeLessThanOrEqual(palm.left);
  });

  test('evening and night reach the foreground too', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const colours = async (iso: string) => {
      await page.clock.setFixedTime(new Date(iso));
      await open(page);
      return [
        await paper(page, SAND),
        await paper(page, '.hero-sea__track--front .m__paper'),
        await paper(page, '.hero-palm--left .hero-palm__trunk .m__paper'),
      ];
    };
    const noon = await colours('2026-07-15T12:00:00+02:00');
    const evening = await colours('2026-07-15T20:15:00+02:00');
    for (const [i, colour] of evening.entries()) expect(colour).not.toBe(noon[i]);
  });

  test('a full sky hides the sun and greys the clouds, the sea and the sand', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, '/lab/hero/');
    const clear = await paper(page, SAND);
    const white = await paper(page, '.hero-cloud > .m > .m__lift > .m__paper');
    await open(page, '/lab/hero/?pocasi=zatazeno');
    await expect(page.locator('.hero')).toHaveAttribute('data-overcast', '');
    expect(await paper(page, SAND)).not.toBe(clear);
    expect(await paper(page, '.hero-cloud > .m > .m__lift > .m__paper')).not.toBe(white);
    const opacity = await page.evaluate(
      () => +getComputedStyle(document.querySelector('.hero-sun__fall')!).opacity,
    );
    await expect
      .poll(() =>
        page.evaluate(() => +getComputedStyle(document.querySelector('.hero-sun__fall')!).opacity),
      )
      .toBe(0);
    expect(opacity).toBeLessThanOrEqual(1);
  });

  test('a bolt is yellow, and a storm is darker than rain', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, '/lab/hero/?pocasi=dest');
    const rain = await paper(page, SAND);
    await open(page, '/lab/hero/?pocasi=bourka');
    expect(await paper(page, SAND)).not.toBe(rain);
    const [bolt, sun] = await page.evaluate(() => {
      const probe = document.createElement('div');
      probe.style.backgroundColor = 'var(--paper-sun)';
      document.querySelector('.hero')!.append(probe);
      const colours = [
        getComputedStyle(document.querySelector('.hero-bolt .m__paper')!).backgroundColor,
        getComputedStyle(probe).backgroundColor,
      ];
      probe.remove();
      return colours;
    });
    expect(bolt).toBe(sun);
  });

  // review P12: the bolts come out of the clouds and light the sky round them, like the fire, more
  test('a bolt hangs from a cloud and lights the sky round it', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, '/lab/hero/?pocasi=bourka');
    const bolts = page.locator('.hero-bolt').filter({ visible: true });
    await expect(bolts).toHaveCount(2);
    for (const bolt of await bolts.all()) {
      const r = await bolt.evaluate((el) => {
        const cloud = el.closest('.hero-cloud')!;
        const glow = cloud.querySelector('.hero-storm__glow')!;
        return {
          cloud: cloud.getBoundingClientRect().toJSON() as DOMRect,
          bolt: el.getBoundingClientRect().toJSON() as DOMRect,
          glow: glow.getBoundingClientRect().toJSON() as DOMRect,
          strength: +getComputedStyle(glow).opacity,
        };
      });
      // out of the underside, most of it below, under the middle of the cloud, whatever its cut
      expect(r.bolt.top).toBeLessThan(r.cloud.bottom);
      expect(r.bolt.bottom - r.cloud.bottom).toBeGreaterThanOrEqual(0.5 * r.bolt.height);
      expect(r.bolt.height).toBeGreaterThanOrEqual(40);
      const middle = r.cloud.left + r.cloud.width / 2;
      expect(Math.abs(r.bolt.left + r.bolt.width / 2 - middle)).toBeLessThan(r.cloud.width / 4);
      // a round light far wider than the bolt, reaching well down, no wider than the cloud: it
      // leaves the window with it
      expect(r.glow.width).toBeGreaterThanOrEqual(3 * r.bolt.width);
      expect(r.glow.bottom - r.cloud.bottom).toBeGreaterThanOrEqual(0.5 * r.cloud.width);
      expect(r.glow.height / r.glow.width).toBeLessThanOrEqual(1.5);
      expect(r.glow.left).toBeGreaterThanOrEqual(r.cloud.left - 1);
      expect(r.glow.right).toBeLessThanOrEqual(r.cloud.right + 1);
      expect(r.strength).toBeGreaterThan(0.5);
    }
    // a plain rain has none
    await open(page, '/lab/hero/?pocasi=dest');
    await expect(page.locator('.hero-bolt').filter({ visible: true })).toHaveCount(0);
  });

  /** opacity of each bolt and of the sky's flash every 10 ms over one storm, and which bolt is near */
  const storm = (page: Page) =>
    page.evaluate(() => {
      const bolts = [...document.querySelectorAll<HTMLElement>('.hero-storm')].filter(
        (el) => getComputedStyle(el).display !== 'none',
      );
      const pieces = [...bolts, document.querySelector('.hero-flash')!];
      const animations = pieces.map((el) => el.getAnimations()[0]);
      if (animations.some((a) => !a)) return null;
      for (const a of animations) a!.pause();
      const rows: number[][] = [];
      for (let t = 0; t <= 9000; t += 10) {
        for (const a of animations) a!.currentTime = t;
        rows.push(pieces.map((el) => +getComputedStyle(el).opacity));
      }
      const near = bolts.map((el) => el.closest('.hero-cloud--near') !== null);
      return { rows, near };
    });
  /** when a series of opacities lights up (crosses half way going up), in ms */
  const flashesOf = (series: number[]) =>
    series.flatMap((v, i) => (i > 0 && series[i - 1]! < 0.5 && v >= 0.5 ? [i * 10] : []));
  /** the most flashes in any one second */
  const perSecond = (times: number[]) =>
    Math.max(0, ...times.map((t) => times.filter((u) => u >= t && u < t + 1000).length));

  // the owner, 2026-11-10: lightning flickers, twice quickly, then a little longer, and is gone; a
  // while later a bolt from another cloud. Its light is on the whole background: a big bolt
  test('a bolt flickers twice quickly, a third time longer, then is gone', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, '/lab/hero/?pocasi=bourka');
    await expect(page.locator('.hero-cloud--near .hero-bolt')).toBeVisible();
    const seen = await storm(page);
    expect(seen, 'both bolts and the sky have their flicker').not.toBeNull();
    const { rows, near } = seen!;
    expect(near).toHaveLength(2);
    for (const bolt of [0, 1]) {
      const series = rows.map((row) => row[bolt]!);
      const times = flashesOf(series);
      expect(times, `bolt ${bolt}`).toHaveLength(3);
      expect(times[2]! - times[0]!, 'all three within a second').toBeLessThan(1000);
      const lit = (from: number) => {
        let i = from / 10;
        while (series[i]! >= 0.5) i++;
        return i * 10 - from;
      };
      expect(lit(times[2]!), 'the third the longest').toBeGreaterThan(2 * lit(times[0]!));
      expect(series.filter((v) => v > 0.05).length * 10, 'dark the rest of the storm').toBeLessThan(
        1000,
      );
    }
    const first = (bolt: number) => flashesOf(rows.map((row) => row[bolt]!))[0]!;
    const nearOne = near.indexOf(true);
    expect(first(nearOne), 'the near bolt first').toBeLessThan(100);
    expect(Math.abs(first(1 - nearOne) - first(nearOne) - 4500), 'half a storm later').toBeLessThan(
      50,
    );
    // the sky lights with every flash of either bolt
    const sky = rows.map((row) => row[2]!);
    expect(flashesOf(sky)).toHaveLength(6);
    for (const row of rows)
      if (Math.max(row[0]!, row[1]!) > 0.9) expect(row[2]).toBeGreaterThan(0.5);
    // WCAG 2.3.1: never more than three flashes in any one second
    expect(perSecond(flashesOf(sky))).toBeLessThanOrEqual(3);
  });

  test('paused, the bolts hang still and the sky does not flash', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, '/lab/hero/?pocasi=bourka');
    await expect(page.locator('.hero-cloud--near .hero-bolt')).toBeVisible();
    await page.getByRole('button', { name: 'Zastavit animace' }).click();
    await expect(page.getByRole('button', { name: 'Spustit animace' })).toBeVisible();
    const still = await page.evaluate(() => ({
      bolts: [...document.querySelectorAll<HTMLElement>('.hero-storm')]
        .filter((el) => getComputedStyle(el).display !== 'none')
        .map((el) => ({
          moving: el.getAnimations().length,
          opacity: +getComputedStyle(el).opacity,
        })),
      sky: +getComputedStyle(document.querySelector('.hero-flash')!).opacity,
    }));
    expect(still.bolts).toEqual([
      { moving: 0, opacity: 1 },
      { moving: 0, opacity: 1 },
    ]);
    expect(still.sky).toBe(0);
  });

  test('a sample of the sky keeps the time of day the page has', async ({ page }) => {
    // the sample reading says is_day; a sky is not a time of day (code review K10)
    await page.route('**/weather.json', (route) => route.fulfill({ status: 204 }));
    await page.clock.setFixedTime(new Date('2026-07-15T23:30:00+02:00'));
    await open(page, '/lab/hero/?pocasi=snih');
    await expect(page.locator('.hero')).toHaveAttribute('data-weather', 'snih');
    await expect(page.locator('html')).toHaveAttribute('data-phase', 'night');
    await expect(page.locator('html')).toHaveAttribute('data-lighting', 'night');
  });

  test('the address chooses the light and a weak browser too, as the scene panel does', async ({
    page,
  }) => {
    await page.route('**/weather.json', (route) => route.fulfill({ status: 204 }));
    await open(page, '/lab/hero/?faze=evening&svetlo=night&slaby=1');
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-phase', 'evening');
    await expect(html).toHaveAttribute('data-lighting', 'night');
    await expect(html).toHaveAttribute('data-motion', 'paused');
    await expect(html).toHaveAttribute('data-motion-auto', /.*/);
  });

  test('fog lies thick over the water, and the sky goes with it', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, '/lab/hero/?pocasi=mlha');
    await expect(page.locator('.hero')).toHaveAttribute('data-overcast', '');
    const opacity = await page.evaluate(
      () => +getComputedStyle(document.querySelector('.hero-fog--near')!).opacity,
    );
    expect(opacity).toBeGreaterThanOrEqual(0.75);
  });

  // review P18: one more band of fog in front, over the palms and the tent, which still show
  test('fog has a band in front too, over the palms and the tent', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, '/lab/hero/?pocasi=mlha');
    const fore = page.locator('.hero-fog--fore');
    await expect(fore).toBeVisible();
    const at = await page.evaluate(() => {
      // hit testing finds what the hero keeps out of the pointer's way only if it may
      const style = document.createElement('style');
      style.textContent = '.hero, .hero * { pointer-events: auto !important; }';
      document.head.append(style);
      /** where the fog and a piece are in the stack at the foot of the piece, the top first */
      const over = (selector: string) => {
        const box = document.querySelector(selector)!.getBoundingClientRect();
        const y = Math.min(box.bottom, window.innerHeight) - 6;
        const stack = document.elementsFromPoint(box.left + box.width / 2, y);
        return {
          fog: stack.findIndex((el) => el.closest('.hero-fog--fore')),
          piece: stack.findIndex((el) => el.closest(selector)),
        };
      };
      return { tent: over('.hero-camp__tent'), palm: over('.hero-palm--left .hero-palm__trunk') };
    });
    for (const [name, { fog, piece }] of Object.entries(at)) {
      expect(fog, name).toBeGreaterThanOrEqual(0);
      expect(piece, name).toBeGreaterThan(fog);
    }
    const opacity = await fore.evaluate((el) => +getComputedStyle(el).opacity);
    expect(opacity, 'a veil: the camp shows through').toBeLessThanOrEqual(0.6);
    expect(opacity).toBeGreaterThanOrEqual(0.3);
  });

  // review P31: the sky behind the sea and the sun is a deeper blue, and its paper's fibre shows
  test('the sky is a deeper blue, and the fibre of its paper shows', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await page.addStyleTag({
      content: `.hero-sky ~ *, .hero-group--front, .hero-group--weather, .hero__content, .hero__corner, .site-nav,
        .first-screen__notice, .hero-sky__tint, .hero-sky__grey, .hero-stars {
        visibility: hidden !important; }`,
    });
    const png = await page.screenshot({
      clip: { x: 500, y: 120, width: 400, height: 200 },
      scale: 'css',
    });
    const { data } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    let [r, g, b, sum, squares] = [0, 0, 0, 0, 0];
    const n = data.length / 3;
    for (let i = 0; i < data.length; i += 3) {
      const light = 0.2126 * data[i]! + 0.7152 * data[i + 1]! + 0.0722 * data[i + 2]!;
      [r, g, b, sum, squares] = [
        r + data[i]!,
        g + data[i + 1]!,
        b + data[i + 2]!,
        sum + light,
        squares + light * light,
      ];
    }
    const mean = sum / n;
    const [high, low] = [Math.max(r, g, b) / n, Math.min(r, g, b) / n];
    expect((high - low) / high, 'a deeper blue than the pale paper sky').toBeGreaterThanOrEqual(
      0.25,
    );
    expect(b / n, 'blue').toBeGreaterThan(r / n + 30);
    expect(Math.sqrt(squares / n - mean * mean), 'the fibre shows').toBeGreaterThanOrEqual(3.5);
    expect(mean, 'still light behind the black logo').toBeGreaterThan(160);
  });

  test('a coconut is darker than the trunk, and the crown hides the top of the trunk', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const nut = await paper(page, '.hero-palm--left .hero-palm__coconut .m__paper');
    const trunk = await paper(page, '.hero-palm--left .hero-palm__trunk .m__paper');
    expect(nut).not.toBe(trunk);
    const hub = await box(page, '.hero-palm--left .hero-palm__hub');
    const crown = await box(page, '.hero-palm--left .hero-palm__crown');
    expect(Math.abs((hub.left + hub.right) / 2 - crown.left)).toBeLessThan(4);
    expect(Math.abs((hub.top + hub.bottom) / 2 - crown.top)).toBeLessThan(6);
    // the second coconut touches the trunk from either palm
    for (const side of ['left', 'right']) {
      const [one, two] = await page.evaluate(
        (s) =>
          [...document.querySelectorAll(`.hero-palm--${s} .hero-palm__coconut`)].map((el) => {
            const r = el.getBoundingClientRect();
            return { left: r.left, right: r.right };
          }),
        side,
      );
      expect(Math.max(one!.left, two!.left)).toBeLessThan(Math.min(one!.right, two!.right) + 12);
    }
  });

  test('the pause is a small tag, not a third main button', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    await expect(page.locator('.hero__motion .paper-button')).toHaveCount(0);
    await expect(page.locator('.hero__motion .m-paper')).toHaveCount(1);
    const m = await page.evaluate(() => {
      const tag = document.querySelector('.hero__motion .m__paper')!.getBoundingClientRect();
      const main = document.querySelector('.hero__actions .paper-button')!.getBoundingClientRect();
      const button = document.querySelector('.hero__motion button')!.getBoundingClientRect();
      return { tag: tag.height, main: main.height, button: button.height };
    });
    expect(m.button).toBeGreaterThanOrEqual(44);
    expect(m.tag).toBeLessThan(m.main);
  });
});

test.describe('the clouds', () => {
  test('are born and die outside the window', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const edges = await page.locator('.hero-cloud').evaluateAll((clouds) =>
      clouds.map((cloud) => {
        const a = cloud.getAnimations()[0]!;
        a.pause();
        // the delay is negative, so one crossing ends and the next begins at delay + duration
        const { delay, duration } = a.effect!.getComputedTiming();
        const restart = Number(delay) + Number(duration);
        // half a millisecond past it: right on the boundary a rounding error may still be the end
        a.currentTime = restart + 0.5;
        const start = cloud.getBoundingClientRect().right;
        a.currentTime = restart - 1;
        const end = cloud.getBoundingClientRect().left;
        return { start, end };
      }),
    );
    expect(edges.length).toBeGreaterThan(0);
    // its shade sticks out by 2 % of the width and its shadow by a few pixels more
    for (const { start, end } of edges) {
      expect(start).toBeLessThan(-40);
      expect(end).toBeGreaterThan(1440 + 40);
    }
  });

  test('a cloud is one piece of paper, never doubled (review P11)', async ({ page }) => {
    await open(page);
    const pieces = await page
      .locator('.hero-cloud')
      // its own paper: a storm's bolt hangs from it as a piece of its own (review P12)
      .evaluateAll((clouds) => clouds.map((cloud) => cloud.querySelectorAll(':scope > .m').length));
    expect(pieces.length).toBeGreaterThan(0);
    expect(new Set(pieces)).toEqual(new Set([1]));
  });

  test('the sky has clouds of four cuts, the near ones flat (review P11)', async ({ page }) => {
    await open(page);
    // the cut shows in the piece's proportions, read from the style so the weather's count of
    // clouds does not matter
    const clouds = await page.locator('.hero-cloud').evaluateAll((clouds) =>
      clouds.map((cloud) => ({
        near: cloud.classList.contains('hero-cloud--near'),
        ratio: parseFloat(getComputedStyle(cloud.querySelector('.m-paper--shape')!).aspectRatio),
      })),
    );
    expect(new Set(clouds.map((c) => c.ratio.toFixed(2))).size).toBe(4);
    for (const cloud of clouds.filter((c) => c.near)) expect(cloud.ratio).toBeGreaterThan(2);
  });

  // the owner, 2026-11-10: clouds came out right next to each other (far apart does no harm)
  for (const [width, height] of [
    [1440, 900],
    [1024, 1366],
    [768, 1024],
  ] as const) {
    test(`clouds of a kind never close up on each other at ${width}×${height}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      await page.evaluate(() =>
        document.getAnimations().forEach((a) => {
          if ((a as CSSAnimation).animationName === 'hero-cloud-drift') a.pause();
        }),
      );
      const smallest = { near: Infinity, far: Infinity };
      // the far ones take 140 s to cross
      for (let s = 0; s <= 150; s += 5) {
        const gaps = await page.evaluate((ahead) => {
          const out: Record<string, number> = {};
          for (const a of document.getAnimations()) {
            if ((a as CSSAnimation).animationName !== 'hero-cloud-drift') continue;
            const start = Number((a as CSSAnimation & { start?: number }).start ?? a.currentTime);
            (a as CSSAnimation & { start?: number }).start = start;
            a.currentTime = start + ahead * 1000;
          }
          for (const kind of ['near', 'far']) {
            const boxes = [...document.querySelectorAll(`.hero-cloud--${kind}`)]
              .map((c) => c.getBoundingClientRect())
              .filter((r) => r.width > 0 && r.right > 0 && r.left < innerWidth)
              .sort((a, b) => a.left - b.left);
            out[kind] = Math.min(
              Infinity,
              ...boxes.slice(1).map((b, i) => b.left - boxes[i]!.right),
            );
          }
          return out;
        }, s);
        smallest.near = Math.min(smallest.near, gaps.near!);
        smallest.far = Math.min(smallest.far, gaps.far!);
      }
      expect(smallest.near, 'near').toBeGreaterThanOrEqual(160);
      expect(smallest.far, 'far').toBeGreaterThanOrEqual(100);
    });
  }

  // one crossing for a kind (lib/hero-scene.ts): a bigger one covers a longer way in the same time
  test('the near ones are bigger and faster, and so is the bigger of a kind', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const read = (selector: string) =>
      page.locator(selector).evaluateAll((clouds) =>
        clouds.map((cloud) => {
          const drift = cloud.getAnimations()[0]!;
          const { delay, duration } = drift.effect!.getComputedTiming();
          // a third into a crossing, past any wait off the edge: no wrap within the second
          drift.pause();
          drift.currentTime = Number(delay) + 1.3 * Number(duration);
          const at = cloud.getBoundingClientRect().left;
          drift.currentTime = Number(drift.currentTime) + 1000;
          return {
            width: cloud.getBoundingClientRect().width,
            speed: cloud.getBoundingClientRect().left - at,
          };
        }),
      );
    const near = await read('.hero-cloud--near');
    const far = await read('.hero-cloud--far');
    expect(Math.min(...near.map((c) => c.width))).toBeGreaterThan(
      Math.max(...far.map((c) => c.width)),
    );
    expect(Math.min(...near.map((c) => c.speed))).toBeGreaterThan(
      Math.max(...far.map((c) => c.speed)),
    );
    for (const kind of [near, far]) {
      const speeds = [...kind].sort((a, b) => a.width - b.width).map((c) => c.speed);
      expect([...speeds].sort((a, b) => a - b)).toEqual(speeds);
    }
  });

  // the owner, 2026-11-10 (review P7, P8): the logo in front of every cloud, and what falls goes
  // round it, the far layer behind and the near one in front; the sun always at the back
  for (const [pocasi, fall] of [
    ['dest', 'rain'],
    ['snih', 'snow'],
  ] as const) {
    test(`the logo lies in front of every cloud, in the middle of the ${fall} and the leaves`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await open(page, `/lab/hero/?pocasi=${pocasi}`);
      const at = await page.evaluate((fall) => {
        document.documentElement.dataset.season = 'autumn';
        // hit testing finds what the hero keeps out of the pointer's way only if it may
        const style = document.createElement('style');
        style.textContent = '.hero, .hero * { pointer-events: auto !important; }';
        document.head.append(style);
        for (const animation of document.getAnimations()) animation.pause();
        const logo = document.querySelector('.hero__title')!.getBoundingClientRect();
        const x = logo.left + logo.width / 2;
        const y = logo.top + logo.height / 2;
        // a cloud of each kind and the sun brought over the middle of the logo: only the order counts
        for (const selector of [
          '.hero-cloud--near:not([hidden])',
          '.hero-cloud--far:not([hidden])',
          '.hero-sun',
        ]) {
          const el = document.querySelector<HTMLElement>(selector)!;
          el.style.animation = 'none';
          el.style.translate = 'none';
          const box = el.getBoundingClientRect();
          el.style.translate = `${x - box.left - box.width / 2}px ${y - box.top - box.height / 2}px`;
        }
        const stack = document.elementsFromPoint(x, y);
        const pieces = {
          logo: '.hero__title',
          nearFall: `.hero-${fall}--near`,
          nearLeaves: '.hero-fall--near',
          farFall: `.hero-${fall}--far`,
          farLeaves: '.hero-fall--far',
          nearCloud: '.hero-cloud--near',
          farCloud: '.hero-cloud--far',
          sun: '.hero-sun',
        };
        // the first in the list is the one on top
        return Object.fromEntries(
          Object.entries(pieces).map(([name, selector]) => [
            name,
            stack.findIndex((el) => el.closest(selector)),
          ]),
        );
      }, fall);
      for (const [name, index] of Object.entries(at)) expect(index, name).toBeGreaterThanOrEqual(0);
      for (const front of [at.nearFall!, at.nearLeaves!]) expect(front).toBeLessThan(at.logo!);
      for (const behind of [at.nearCloud!, at.farCloud!, at.farFall!, at.farLeaves!]) {
        expect(behind).toBeGreaterThan(at.logo!);
        expect(behind).toBeLessThan(at.sun!);
      }
    });
  }

  test('the slogan and the buttons lie over the whole scene', async ({ page }) => {
    await open(page);
    const z = (selector: string) =>
      page.locator(selector).evaluate((el) => Number(getComputedStyle(el).zIndex));
    expect(await z('.hero__title')).toBeGreaterThan(await z('.hero-group--back'));
    expect(await z('.hero__title')).toBeLessThan(await z('.hero-group--front'));
    expect(await z('.hero__actions')).toBeGreaterThan(await z('.hero-group--front'));
    expect(await z('.hero__slogan')).toBeGreaterThan(await z('.hero-group--front'));
  });
});

test.describe('the logo', () => {
  test('is cut from black paper and lies on the sky, with no board', async ({ page }) => {
    await open(page);
    const logo = page.locator('h1 .logo--hero');
    await expect(logo).toHaveAttribute('role', 'img');
    await expect(logo).toHaveAttribute('aria-label', 'Dětský tábor Maledivy');
    await expect(logo.locator('.m-cardboard')).toHaveCount(0);
    await expect(page.locator('h1 .m-cardboard')).toHaveCount(0);
  });

  test('keeps its proportions on every screen', async ({ page }) => {
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [1440, 900],
    ] as const) {
      await page.setViewportSize({ width, height });
      await open(page);
      const box = (await page.locator('h1 .logo--hero').boundingBox())!;
      expect(box.width).toBeLessThanOrEqual(width - 32);
      expect(Math.abs(box.width / box.height - 3.2)).toBeLessThan(0.1);
    }
  });
});

test.describe('the palm', () => {
  for (const side of ['left', 'right']) {
    test(`the ${side} crown grows out of the top of the trunk`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await open(page);
      const [crown, trunk] = await page.evaluate((s) => {
        const box = (selector: string) => {
          const r = document.querySelector(selector)!.getBoundingClientRect();
          return { x: r.left, y: r.top, width: r.width, height: r.height };
        };
        return [
          box(`.hero-palm--${s} .hero-palm__crown`),
          box(`.hero-palm--${s} .hero-palm__trunk`),
        ];
      }, side);
      // the first 4 % of the trunk's height, and over the middle of its top end
      expect(crown!.y).toBeGreaterThanOrEqual(trunk!.y);
      expect(crown!.y).toBeLessThanOrEqual(trunk!.y + trunk!.height * 0.04);
      expect(Math.abs(crown!.x - (trunk!.x + trunk!.width / 2))).toBeLessThan(trunk!.width * 0.08);
    });
  }

  test('does not answer a tap', async ({ page }) => {
    await open(page);
    const events = await page
      .locator('.hero-palm *')
      .evaluateAll((parts) => parts.map((part) => getComputedStyle(part).pointerEvents));
    expect(new Set(events)).toEqual(new Set(['none']));
  });
});

test.describe('the sea and what floats on it', () => {
  test('the back sea always shows between the sky and the front sea', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const [sea, front] = await page.evaluate(() => [
      document.querySelector('.hero-sea__bob')!.getBoundingClientRect().height,
      document.querySelector('.hero-sea__track--front')!.getBoundingClientRect().height,
    ]);
    const back = seaProfile(SEA_BACK.seed, SEA_BACK.crest, SEA_BACK.gain);
    const ahead = seaProfile(SEA_FRONT.seed, SEA_FRONT.crest, SEA_FRONT.gain);
    const lowestBack = (Math.max(...back) / SEA_TILE.height) * sea!;
    const highestFront = sea! - front! + (Math.min(...ahead) / SEA_TILE.height) * front!;
    expect(highestFront - lowestBack).toBeGreaterThan(8);
  });

  for (const [what, path, selector] of [
    ['boat', '/', '.hero-boat'],
    ['ship', '/', '.hero-prop'],
  ] as const) {
    test(`the ${what} sits in the water, whatever the wave does`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await open(page, path);
      const [boat, track] = await page.evaluate((s) => {
        const rect = (sel: string) => {
          const r = document.querySelector(sel)!.getBoundingClientRect();
          return { bottom: r.bottom, top: r.top, height: r.height };
        };
        return [rect(s), rect('.hero-sea__track--front')];
      }, selector);
      const ahead = seaProfile(SEA_FRONT.seed, SEA_FRONT.crest, SEA_FRONT.gain);
      const lowestWater = track!.top + (Math.max(...ahead) / SEA_TILE.height) * track!.height;
      expect(boat!.bottom).toBeGreaterThanOrEqual(lowestWater);
      // and its sail still rises above the highest crest
      const highestWater = track!.top + (Math.min(...ahead) / SEA_TILE.height) * track!.height;
      expect(boat!.top).toBeLessThan(highestWater - boat!.height / 3);
    });

    // review P15: it bobs on the waves, up and down and rocking a little, and never leaves the water
    test(`the ${what} rides the waves, and never hangs in the air`, async ({ page }) => {
      for (const [width, height] of [
        [1440, 900],
        [1024, 1366],
        [820, 1180],
      ] as const) {
        await page.setViewportSize({ width, height });
        await open(page, path);
        const ride = await page.evaluate((s) => {
          const el = document.querySelector<HTMLElement>(s)!;
          const track = document.querySelector<HTMLElement>('.hero-sea__track--front')!;
          const animation = el.getAnimations()[0];
          if (!animation) return null;
          animation.pause();
          const loop = Number(animation.effect!.getComputedTiming().duration);
          return {
            // the boxes as laid out, in the one box that holds both, whatever moves them
            box: { top: el.offsetTop, height: el.offsetHeight, width: el.offsetWidth },
            track: { top: track.offsetTop, height: track.offsetHeight },
            steps: Array.from({ length: 25 }, (_, i) => {
              animation.currentTime = (loop * i) / 24;
              const style = getComputedStyle(el);
              const y =
                style.translate === 'none' ? 0 : parseFloat(style.translate.split(' ')[1] ?? '0');
              const angle = style.rotate === 'none' ? 0 : parseFloat(style.rotate);
              return { y, angle };
            }),
          };
        }, selector);
        expect(ride, 'it has a ride of its own').not.toBeNull();
        const { box, track, steps } = ride!;
        const ys = steps.map((s) => s.y);
        expect(Math.max(...ys) - Math.min(...ys), 'up and down').toBeGreaterThanOrEqual(4);
        expect(
          Math.max(...steps.map((s) => Math.abs(s.angle))),
          'and rocking',
        ).toBeGreaterThanOrEqual(1);
        const ahead = seaProfile(SEA_FRONT.seed, SEA_FRONT.crest, SEA_FRONT.gain);
        const lowestWater = track.top + (Math.max(...ahead) / SEA_TILE.height) * track.height;
        const highestWater = track.top + (Math.min(...ahead) / SEA_TILE.height) * track.height;
        for (const { y, angle } of steps) {
          // the end of the hull a tilt lifts; the top of the mast is on the middle line, a tilt round
          // the waterline hardly moves it up or down
          const tilt = (box.width / 2) * Math.abs(Math.sin((angle * Math.PI) / 180));
          expect(
            box.top + box.height + y - tilt,
            `hull at ${width}: ${y}px, ${angle}°`,
          ).toBeGreaterThanOrEqual(lowestWater);
          expect(box.top + y, `sail at ${width}: ${y}px, ${angle}°`).toBeLessThan(
            highestWater - box.height / 3,
          );
        }
      }
    });
  }

  test('the boat lies between the two tones', async ({ page }) => {
    await open(page);
    const order = await page
      .locator('.hero-sea__bob > *')
      .evaluateAll((parts) => parts.map((part) => part.className));
    expect(order[0]).toContain('hero-sea__track--back');
    expect(order[1]).toContain('hero-boat');
    expect(order.at(-1)).toContain('hero-sea__track--front');
  });

  /** the colour a piece of paper is cut from, as sRGB 0–1, whatever form the browser keeps it in */
  const paperOf = (page: Page, selector: string) =>
    page.locator(`${selector} > .m__lift > .m__paper`).evaluate((paper) => {
      const ctx = document.createElement('canvas').getContext('2d')!;
      ctx.fillStyle = getComputedStyle(paper).backgroundColor;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b] = [...ctx.getImageData(0, 0, 1, 1).data].map((c) => c / 255);
      const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
      return { r: r!, g: g!, b: b!, y: 0.2126 * lin(r!) + 0.7152 * lin(g!) + 0.0722 * lin(b!) };
    });
  /** round holes in a cut-out, where the paper under it shows through as a cannon's mouth */
  const ports = (page: Page, selector: string) =>
    page.locator(`${selector} > .m__lift > .m__paper`).evaluate((paper) => {
      const mask = decodeURIComponent(getComputedStyle(paper).maskImage);
      return (mask.match(/a[\d.]+ [\d.]+ 0 1 0/g) ?? []).length / 2;
    });

  // review P14: the year's ship as the owner described it, the teaser the landing always carries
  test("the year's ship has a black hull, brown masts, black torn sails and cannons", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    expect((await paperOf(page, '.hero-prop__hull')).y).toBeLessThan(0.03);
    expect((await paperOf(page, '.hero-prop__sail')).y).toBeLessThan(0.03);
    const mast = await paperOf(page, '.hero-prop__rigging');
    expect(mast.r).toBeGreaterThan(mast.b + 0.15);
    expect(mast.y).toBeGreaterThan(0.05);
    expect(mast.y).toBeLessThan(0.25);
    expect(await ports(page, '.hero-prop__rigging')).toBeGreaterThanOrEqual(4);
    expect(await ports(page, '.hero-prop__hull')).toBe(0);
  });

  // review P14: a teaser nobody sees is none; on a laptop the left palm hid a quarter of the ship
  test("the year's ship sails clear of the palms on a laptop", async ({ page }) => {
    const pixels = async (clip: { x: number; y: number; width: number; height: number }) =>
      sharp(await page.screenshot({ clip }))
        .removeAlpha()
        .raw()
        .toBuffer();
    for (const [width, height] of [
      [1280, 800],
      [1440, 900],
    ] as const) {
      await page.setViewportSize({ width, height });
      await open(page);
      await page.evaluate(() => {
        for (const animation of document.getAnimations()) animation.pause();
      });
      const box = (await page.locator('.hero-prop').boundingBox())!;
      const clip = {
        x: Math.round(box.x),
        y: Math.round(box.y),
        width: Math.round(box.width),
        height: Math.round(box.height),
      };
      const hide = async (selector: string) => {
        const tag = await page.addStyleTag({
          content: `${selector} { visibility: hidden !important; }`,
        });
        return () => tag.evaluate((el) => (el as HTMLStyleElement).remove());
      };
      const showPalms = await hide('.hero-palm');
      const ship = await pixels(clip);
      const showShip = await hide('.hero-prop');
      const sea = await pixels(clip);
      await showPalms();
      await showShip();
      const seen = await pixels(clip);
      const differs = (a: Buffer, b: Buffer, i: number) =>
        Math.abs(a[i]! - b[i]!) +
          Math.abs(a[i + 1]! - b[i + 1]!) +
          Math.abs(a[i + 2]! - b[i + 2]!) >
        30;
      let cut = 0;
      let hidden = 0;
      for (let i = 0; i < ship.length; i += 3) {
        if (!differs(ship, sea, i)) continue;
        cut++;
        if (differs(ship, seen, i)) hidden++;
      }
      expect(hidden / cut, `${width}`).toBeLessThan(0.15);
    }
  });

  test('by night the ship stays black, and its sails catch a little of the moon', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await page.evaluate(() => (document.documentElement.dataset.lighting = 'night'));
    const hull = await paperOf(page, '.hero-prop__hull');
    const sail = await paperOf(page, '.hero-prop__sail');
    expect(hull.y).toBeLessThan(0.03);
    expect(sail.y).toBeGreaterThan(hull.y);
    expect(sail.y).toBeLessThan(0.15);
  });

  test('the other boat is a merchant: light sails, cargo, no cannons', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    expect((await paperOf(page, '.hero-boat__sail')).y).toBeGreaterThan(0.75);
    await expect(page.locator('.hero-boat__cargo')).toHaveCount(1);
    for (const piece of ['.hero-boat__hull', '.hero-boat__sail', '.hero-boat__cargo']) {
      expect(await ports(page, piece), piece).toBe(0);
      expect((await paperOf(page, piece)).y, piece).toBeGreaterThan(0.05);
    }
  });
});

test.describe('the camp', () => {
  test('stands on the sand on a large screen', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const pieces = ['.hero-camp__tent', '.hero-camp__fire'];
    for (const selector of pieces) {
      const box = (await page.locator(selector).boundingBox())!;
      // the surface of the beach lies about 70 % down its box, and the feet are below it
      const beach = (await page.locator('.hero-beach').boundingBox())!;
      expect(box.y + box.height, selector).toBeGreaterThan(beach.y + beach.height * 0.72);
      expect(box.y + box.height, selector).toBeLessThan(900);
    }
  });

  test('a flame moves only what the compositor can', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const properties = await page.locator('.hero-camp__flame').evaluate((flame) =>
      flame
        .getAnimations()
        .flatMap((a) => (a.effect as KeyframeEffect).getKeyframes())
        .flatMap((frame) => Object.keys(frame))
        .filter((key) => !['offset', 'computedOffset', 'easing', 'composite'].includes(key)),
    );
    expect(properties.length).toBeGreaterThan(0);
    for (const property of properties) expect(['rotate', 'scale']).toContain(property);
  });
});

test.describe('a phone', () => {
  test('has fewer pieces: three clouds, one palm, no camp and no boat', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    const visible = (selector: string) => page.locator(selector).filter({ visible: true }).count();
    expect(await visible('.hero-cloud')).toBe(3);
    expect(await visible('.hero-palm')).toBe(1);
    expect(await visible('.hero-camp')).toBe(0);
    expect(await visible('.hero-boat')).toBe(0);
  });
});

test.describe('the sun', () => {
  test('stands on the side the shadows fall from', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const { x, dx, lightX } = await page.locator('.hero-sun').evaluate((sun) => {
      const box = sun.getBoundingClientRect();
      const root = getComputedStyle(document.documentElement);
      return {
        x: (box.left + box.width / 2) / innerWidth,
        dx: parseFloat(root.getPropertyValue('--light-dx')),
        lightX: parseFloat(root.getPropertyValue('--light-x')),
      };
    });
    expect(dx, 'by day the shadows fall to the right').toBeGreaterThan(0);
    expect(x, 'so the sun is on the left').toBeLessThan(0.4);
    expect(Math.abs(x - lightX), 'where the gloss says it is').toBeLessThan(0.1);
  });

  test('glows, without a filter', async ({ page }) => {
    await open(page);
    const glow = await page.locator('.hero-sun__glow').evaluate((el) => {
      const style = getComputedStyle(el);
      return { image: style.backgroundImage, filter: style.filter };
    });
    expect(glow.image).toContain('radial-gradient');
    expect(glow.filter).toBe('none');
  });
});

test.describe('the way out', () => {
  test('sky, sea and sun stay behind the sheet', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await scrollTrack(page, 1);
    await page.waitForTimeout(800);
    const back = await page.locator('.hero-group--back').evaluate((el) => {
      const style = getComputedStyle(el);
      return { visibility: style.visibility, opacity: style.opacity, position: style.position };
    });
    expect(back).toEqual({ visibility: 'visible', opacity: '1', position: 'fixed' });
    // the sky at the side of the sheet, far down the page
    await page.evaluate(() => window.scrollTo({ top: 2000, behavior: 'instant' }));
    const sky = await page.locator('.hero-sky').boundingBox();
    expect(sky!.y).toBeLessThanOrEqual(0);
    expect(sky!.y + sky!.height).toBeGreaterThanOrEqual(900);
  });

  test('the front stays whole while the big sheet comes up, and the beach slides out of the window', async ({
    page,
  }) => {
    // as on the old page (review P34): the page rises from behind the beach, nothing melts early
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const read = () =>
      page.evaluate(() => ({
        opacity: Number(getComputedStyle(document.querySelector('.hero-group--front')!).opacity),
        beachTop: document.querySelector('.hero-beach')!.getBoundingClientRect().top,
      }));
    const seen: { opacity: number; beachTop: number }[] = [];
    for (const fraction of [0.1, 0.35, 0.62, 0.75]) {
      await scrollTrack(page, fraction);
      await page.waitForTimeout(900);
      seen.push(await read());
    }
    expect(
      seen.map((s) => s.opacity),
      'whole until three quarters of the track',
    ).toEqual([1, 1, 1, 1]);
    const tops = seen.map((s) => s.beachTop);
    expect(
      [...tops].sort((x, y) => x - y),
      `${tops}`,
    ).toEqual(tops);
    expect(tops.at(-1)!, 'the beach is almost out at the bottom').toBeGreaterThanOrEqual(
      0.75 * 900,
    );
  });

  test('the fog in front goes down with the beach, off the sheet coming up', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, '/lab/hero/?pocasi=mlha');
    const tops = () =>
      page.evaluate(() => ({
        fog: document.querySelector('.hero-fog--fore')!.getBoundingClientRect().top,
        beach: document.querySelector('.hero-beach')!.getBoundingClientRect().top,
      }));
    const start = await tops();
    await scrollTrack(page, 0.62);
    await page.waitForTimeout(900);
    const end = await tops();
    expect(end.beach - start.beach, 'the beach is on its way out').toBeGreaterThan(50);
    expect(end.fog - start.fog).toBeGreaterThanOrEqual(0.9 * (end.beach - start.beach));
  });

  test('nothing of the front lies over the sheet at the end', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await scrollTrack(page, 1);
    await page.waitForTimeout(800);
    await expect(page.locator('.hero-group--front')).toBeHidden();
  });
});
