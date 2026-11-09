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

test.describe('the top of the sea', () => {
  // the owner's horizontal line: a repeating mask sampled across its own edge paints the tile's
  // opaque foot along the top of the strip, in the empty sky well above the waterline. It shows on
  // an ordinary monitor and hardly at all at 2×, where the rest of this suite runs
  test.use({ deviceScaleFactor: 1 });

  for (const y of [0, 1700]) {
    test(`no line of sea runs above the waterline at scroll ${y}`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto('/', { waitUntil: 'networkidle' });
      await page.addStyleTag({
        content: `html, body { background: rgb(255 255 255) !important; }
          body::before, body::after, .sheet, .site-nav, .notice-bar, .hero__over, .hero-sky,
          .hero-sun, .hero-clouds, .hero-group--front { visibility: hidden !important; }`,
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
        a.currentTime = restart;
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

  test('the near ones are bigger and faster, and no two share a speed', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const read = (selector: string) =>
      page.locator(selector).evaluateAll((clouds) =>
        clouds.map((cloud) => ({
          width: cloud.getBoundingClientRect().width,
          duration: Number(cloud.getAnimations()[0]!.effect!.getComputedTiming().duration),
        })),
      );
    const near = await read('.hero-cloud--near');
    const far = await read('.hero-cloud--far');
    expect(Math.min(...near.map((c) => c.width))).toBeGreaterThan(
      Math.max(...far.map((c) => c.width)),
    );
    expect(Math.max(...near.map((c) => c.duration))).toBeLessThan(
      Math.min(...far.map((c) => c.duration)),
    );
    const all = [...near, ...far].map((c) => c.duration);
    expect(new Set(all).size).toBe(all.length);
  });

  test('the logo lies between the far ones and the near ones', async ({ page }) => {
    await open(page);
    const z = (selector: string) =>
      page.locator(selector).evaluate((el) => Number(getComputedStyle(el).zIndex));
    await expect(page.locator('.hero-group--back .hero-cloud--far').first()).toBeAttached();
    await expect(page.locator('.hero-group--front .hero-cloud--near').first()).toBeAttached();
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

  test('the front fades slowly, over more than a third of the track', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const opacity = () =>
      page.locator('.hero-group--front').evaluate((el) => Number(getComputedStyle(el).opacity));
    const between: number[] = [];
    for (const fraction of [0.1, 0.25, 0.35, 0.45, 0.55, 0.62, 0.75]) {
      await scrollTrack(page, fraction);
      await page.waitForTimeout(900);
      between.push(await opacity());
    }
    expect(between[0], 'whole at the start').toBe(1);
    expect(between.at(-1), 'gone before the sheet is up').toBe(0);
    const fading = between.filter((value) => value > 0.02 && value < 0.98);
    expect(fading.length, `${between}`).toBeGreaterThanOrEqual(4);
    expect([...between].sort((a, b) => b - a)).toEqual(between);
  });

  test('nothing of the front lies over the sheet at the end', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await scrollTrack(page, 1);
    await page.waitForTimeout(800);
    await expect(page.locator('.hero-group--front')).toBeHidden();
  });
});
