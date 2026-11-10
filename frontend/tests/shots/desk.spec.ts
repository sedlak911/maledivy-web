import sharp from 'sharp';
import { expect, type Page, test } from './base';

/**
 * The page lies on a kids' table (ADR 0012, DESIGN.md § Stůl a předměty): drawing paper drawn from
 * tokens (ADR 0013), a lamp over it at night, and the table slides up between the sea and the beach.
 */
const NIGHT = '2026-07-15T23:30:00';
const PAPER_TABLE = [0xf8, 0xee, 0xd6];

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
  test('the table is drawing paper in the colour of paper-table', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-1440', 'the margin beside the sheet is widest');
    await page.goto('/o-nas/', { waitUntil: 'networkidle' });
    // the paper's formation under its relief, on the body and on the desk alike (ADR 0013)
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
    const sheet = (await page.locator('.desk .sheet').first().boundingBox())!;
    // the bare table: what the page lays on it is not the table
    await page.addStyleTag({ content: '.desk__item { visibility: hidden !important; }' });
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

  test('at night the table is smooth under the lamp, its relief off', async ({
    page,
  }, testInfo) => {
    // the owner, 2026-11-10: the lit flanks of the relief read as leather on the dark table
    test.skip(testInfo.project.name !== 'desktop-1440', 'a token, the same on every window');
    await page.clock.setFixedTime(new Date(NIGHT));
    await page.goto('/o-nas/', { waitUntil: 'networkidle' });
    await expect(page.locator('html')).toHaveAttribute('data-lighting', 'night');
    const opacity = await page.evaluate(() =>
      [document.body, document.querySelector('.desk')!].flatMap((el) =>
        ['::before', '::after'].map((pseudo) => +getComputedStyle(el, pseudo).opacity),
      ),
    );
    expect(opacity).toEqual([0, 0, 0, 0]);
    // the formation stays: the night table is still paper
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundImage)).toContain(
      'formation-1024',
    );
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
});

test.describe('where the desk ends', () => {
  test('the sheet still lies on the table where the page ends', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-1440', 'the shadow under a 72 rem sheet');
    await page.goto('/o-nas/', { waitUntil: 'networkidle' });
    const sheet = page.locator('.desk .sheet').last();
    await sheet.evaluate((el) => el.scrollIntoView({ block: 'end', behavior: 'instant' }));
    await page.evaluate(() => window.scrollBy({ top: 200, behavior: 'instant' }));
    const box = (await sheet.boundingBox())!;
    const below = { x: box.x + 120, y: box.y + box.height + 2, width: box.width - 240, height: 6 };
    const shaded = luminance(await meanColour(page, below));
    await page.addStyleTag({ content: '.sheet { box-shadow: none !important; }' });
    const bare = luminance(await meanColour(page, below));
    expect(
      bare - shaded,
      `the shadow under the sheet: ${shaded} with, ${bare} without`,
    ).toBeGreaterThanOrEqual(2);
  });

  test('at night the lamp lights the table down to the footer', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-1440', 'one window is enough for the light');
    await page.clock.setFixedTime(new Date(NIGHT));
    await page.goto('/o-nas/', { waitUntil: 'networkidle' });
    await expect(page.locator('html')).toHaveAttribute('data-lighting', 'night');
    const sheet = page.locator('.desk .sheet').last();
    await sheet.evaluate((el) => el.scrollIntoView({ block: 'end', behavior: 'instant' }));
    await page.evaluate(() => window.scrollBy({ top: 200, behavior: 'instant' }));
    // the footer's waves rise into the air above it: what lies under them is the table
    await page.addStyleTag({ content: '.site-footer { visibility: hidden !important; }' });
    const box = (await sheet.boundingBox())!;
    // the bare table in both margins, just above and just below the sheet's end: the lamp darkens
    // the side away from the light most, so a seam shows there first
    const width = page.viewportSize()!.width;
    for (const x of [16, width - 64]) {
      const at = (dy: number) => ({ x, y: box.y + box.height + dy, width: 48, height: 24 });
      const above = luminance(await meanColour(page, at(-40)));
      const below = luminance(await meanColour(page, at(16)));
      expect(
        Math.abs(above - below),
        `no seam in the wood at x ${x}: ${above} above, ${below} below`,
      ).toBeLessThanOrEqual(3);
    }
  });
});

test.describe('the desk on the page with the hero', () => {
  /** the scene keeps its pointer-events off; to ask what is painted on top it has to be hittable */
  const hittable = (page: Page) =>
    page.addStyleTag({
      content: '.hero-group, .hero-group * { pointer-events: auto !important; }',
    });

  /** the margins left and right of the sheet at the height y: the table, and only the table */
  async function marginsAreTable(page: Page, y: number) {
    const width = page.viewportSize()!.width;
    const patches = [
      { x: 2, y, width: 10, height: 40 },
      { x: width - 12, y, width: 10, height: 40 },
    ];
    const seen = await page.evaluate(
      (points) =>
        points.map(([x, y]) => {
          const el = document.elementFromPoint(x, y);
          return {
            desk: Boolean(el?.closest('.desk')),
            scene: Boolean(el?.closest('.hero-group')),
            sheet: Boolean(el?.closest('.sheet')),
          };
        }),
      patches.map((p) => [p.x + 5, p.y + 20]),
    );
    // below 72 rem the sheet spans the window and the margins are its own: still the desk's
    for (const s of seen)
      expect({ desk: s.desk, scene: s.scene }).toEqual({ desk: true, scene: false });
    const withScene = await Promise.all(patches.map((p) => meanColour(page, p)));
    await page.addStyleTag({ content: '.hero-group { visibility: hidden !important; }' });
    const withoutScene = await Promise.all(patches.map((p) => meanColour(page, p)));
    withScene.forEach((mean, k) => {
      for (let c = 0; c < 3; c++) {
        expect(
          Math.abs(mean[c] - withoutScene[k][c]),
          `nothing of the scene shows`,
        ).toBeLessThanOrEqual(2);
        // the light's falloff and the grain move the table off its token, the sky is far off it
        if (!seen[k].sheet)
          expect(
            Math.abs(mean[c] - PAPER_TABLE[c]),
            `table, not sky: ${mean.map(Math.round)}`,
          ).toBeLessThanOrEqual(16);
      }
    });
  }

  test('the desk rises between the sea and the beach', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-1440', 'one window is enough for the order');
    await page.goto('/', { waitUntil: 'networkidle' });
    await scrollTo(page, (await trackEnd(page)) * 0.3);
    await hittable(page);
    const order = await page.evaluate(() => {
      const desk = document.querySelector('.desk')!.getBoundingClientRect();
      const stack = document.elementsFromPoint(innerWidth / 2, desk.top + 4);
      const at = (selector: string) => stack.findIndex((el) => el.closest(selector));
      return { beach: at('.hero-beach'), desk: at('.desk'), sea: at('.hero-sea') };
    });
    expect(order.beach, 'the beach is there').toBeGreaterThanOrEqual(0);
    expect(order.beach, 'the beach lies over the desk').toBeLessThan(order.desk);
    expect(order.desk, 'the desk lies over the sea').toBeLessThan(order.sea);
  });

  test('once up, the desk covers the whole scene', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await scrollTo(page, (await trackEnd(page)) + 10);
    await freeze(page);
    await marginsAreTable(page, page.viewportSize()!.height / 2);
  });

  test('after a jump the desk already covers the scene', async ({ page }) => {
    await page.goto('/#galerie', { waitUntil: 'domcontentloaded' });
    const anchor = (await page.locator('#galerie').boundingBox())!;
    const y = Math.min(Math.max(anchor.y + 40, 100), page.viewportSize()!.height - 60);
    await marginsAreTable(page, y);
  });
});

for (const [name, setup] of [
  ['reduced motion', { reducedMotion: 'reduce' as const, javaScriptEnabled: true }],
  ['no script', { reducedMotion: 'no-preference' as const, javaScriptEnabled: false }],
] as const) {
  test.describe(`without motion (${name})`, () => {
    test.use({ javaScriptEnabled: setup.javaScriptEnabled });

    test('without motion the desk simply follows the island', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: setup.reducedMotion });
      await page.goto('/', { waitUntil: 'networkidle' });
      await expect(page.locator('html')).not.toHaveClass(/hero-anim/);
      await expect(page.locator('.hero-group--front')).not.toHaveCSS('position', 'fixed');
      await expect(page.locator('.hero-group--back')).not.toHaveCSS('position', 'fixed');
      const first = (await page.locator('.first-screen').boundingBox())!;
      const desk = (await page.locator('.desk').boundingBox())!;
      expect(
        Math.abs(desk.y - (first.y + first.height)),
        'the beach ends on the edge',
      ).toBeLessThanOrEqual(2);
    });
  });
}

test.describe('the things on the table', () => {
  test('items are inert', async ({ page }) => {
    await page.goto('/lab/desk/', { waitUntil: 'networkidle' });
    const items = await page.locator('.desk-item').evaluateAll((els) =>
      els.map((el) => ({
        hidden: el.getAttribute('aria-hidden'),
        pointer: getComputedStyle(el).pointerEvents,
        moving: el.getAnimations({ subtree: true }).length,
        transitions: [el, ...el.querySelectorAll('*')].filter((part) =>
          getComputedStyle(part)
            .transitionDuration.split(',')
            .some((d) => parseFloat(d) > 0),
        ).length,
      })),
    );
    expect(items.length).toBeGreaterThanOrEqual(16);
    for (const item of items)
      expect(item).toEqual({ hidden: 'true', pointer: 'none', moving: 0, transitions: 0 });
  });

  test('items turn with the light', async ({ page }) => {
    await page.goto('/lab/desk/', { waitUntil: 'networkidle' });
    /** on screen, where the shade and the gloss of each item lie */
    const at = () =>
      page.locator('#desk-items .desk-item:not(.desk-item--stamp-print)').evaluateAll((els) =>
        els.map((el) => {
          const centre = (sel: string) => {
            const r = el.querySelector(sel)!.getBoundingClientRect();
            return r.left + r.width / 2;
          };
          return { shade: centre('.desk-item__shade'), gloss: centre('.desk-item__gloss') };
        }),
      );
    const phase = (p: string) =>
      page.evaluate((value) => document.documentElement.setAttribute('data-phase', value), p);
    // the light stands at --light-x 0.08 in the morning and at 0.92 in the evening
    await phase('morning');
    const morning = await at();
    await phase('evening');
    const evening = await at();
    expect(morning.length, 'every kind but the print, twice').toBeGreaterThanOrEqual(14);
    morning.forEach((m, k) => {
      expect(
        m.shade - evening[k].shade,
        `item ${k}: the shade falls away from the light`,
      ).toBeGreaterThan(0);
      expect(m.gloss - evening[k].gloss, `item ${k}: the gloss faces the light`).toBeLessThan(0);
    });
  });

  test('their shadow is the static lift 2', async ({ page }) => {
    await page.goto('/lab/desk/', { waitUntil: 'networkidle' });
    const s = await page.evaluate(() => {
      const probe = document.createElement('span');
      probe.style.filter = 'var(--lift-2)';
      const section = document.querySelector('#desk-items')!;
      section.append(probe);
      const lift2 = getComputedStyle(probe).filter;
      probe.remove();
      const filters = [...section.querySelectorAll('.desk-item')].map((el) => ({
        print: el.classList.contains('desk-item--stamp-print'),
        filter: getComputedStyle(el).filter,
      }));
      return { lift2, filters };
    });
    expect(s.lift2).toContain('drop-shadow');
    for (const f of s.filters) expect(f.filter).toBe(f.print ? 'none' : s.lift2);
  });
});

/** every page of the menu, the application and the 404 (DESIGN.md § Stůl a předměty) */
const DESK_PAGES = [
  '/',
  '/tabor/2027/',
  '/aktuality/',
  '/galerie/',
  '/o-nas/',
  '/kontakty/',
  '/ke-stazeni/',
  '/pro-rodice/',
  '/prihlaska/',
  '/neexistuje/',
];

test.describe('where the things lie', () => {
  for (const path of DESK_PAGES) {
    test(`desk items never touch text, controls or pieces on ${path}`, async ({
      page,
    }, testInfo) => {
      await page.goto(path, { waitUntil: 'networkidle' });
      const items = await page.locator('.desk-item').count();
      // a phone has no margin to spare: nothing lies there (see 'on a phone they only peek')
      if (testInfo.project.name !== 'mobile-390')
        expect(items, 'the page lays its things').toBeGreaterThanOrEqual(2);
      const touches = await page.evaluate(() => {
        const main = document.querySelector('main')!;
        type R = { left: number; right: number; top: number; bottom: number };
        const things: R[] = [...document.querySelectorAll('.desk-item svg')]
          .map((el) => el.getBoundingClientRect())
          .filter((r) => r.width > 0 && r.height > 0);
        const words: { rect: R; text: string }[] = [];
        const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
        const range = document.createRange();
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          if (!node.textContent?.trim()) continue;
          range.selectNodeContents(node);
          for (const rect of range.getClientRects()) {
            if (rect.width >= 1 && rect.height >= 1)
              words.push({ rect, text: node.textContent.trim().slice(0, 40) });
          }
        }
        const GAP = 12;
        const controls = [
          ...main.querySelectorAll(
            'a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])',
          ),
        ]
          .map((el) => el.getBoundingClientRect())
          .filter((r) => r.width > 0 && r.height > 0)
          .map((r) => ({
            rect: {
              left: r.left - GAP,
              right: r.right + GAP,
              top: r.top - GAP,
              bottom: r.bottom + GAP,
            },
            text: 'a control',
          }));
        // a palm leaf off the sheet's edge, a photo, a card: the things on the table lie beside
        // them with a little air between, never on them (the hero's scene is not on the table)
        const AIR = 4;
        const decorations = [...main.querySelectorAll('.m, img, picture, svg')]
          .filter((el) => !el.closest('.desk__item, .first-screen'))
          .map((el) => ({ r: el.getBoundingClientRect(), text: `a piece: ${el.className}` }))
          .filter(({ r }) => r.width > 0 && r.height > 0)
          .map(({ r, text }) => ({
            rect: {
              left: r.left - AIR,
              right: r.right + AIR,
              top: r.top - AIR,
              bottom: r.bottom + AIR,
            },
            text,
          }));
        const meet = (a: R, b: R) =>
          a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        return things.flatMap((thing) =>
          [...words, ...controls, ...decorations]
            .filter((other) => meet(thing, other.rect))
            .map((other) => other.text),
        );
      });
      expect(touches).toEqual([]);
    });
  }

  test('a screen holds at most four', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    const counts = await page.evaluate(async () => {
      const seen: number[] = [];
      for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 2) {
        window.scrollTo({ top: y, behavior: 'instant' });
        await new Promise(requestAnimationFrame);
        seen.push(
          [...document.querySelectorAll('.desk-item svg')]
            .map((el) => el.getBoundingClientRect())
            .filter((r) => r.width > 0 && r.bottom > 0 && r.top < innerHeight).length,
        );
      }
      return seen;
    });
    expect(Math.max(...counts)).toBeLessThanOrEqual(4);
  });

  test('on a phone they only peek', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile-390', 'a phone');
    for (const path of DESK_PAGES) {
      await page.goto(path, { waitUntil: 'networkidle' });
      const s = await page.evaluate(() => {
        const probe = document.createElement('div');
        probe.style.inlineSize = 'var(--sheet-pad-inline)';
        document.body.append(probe);
        const pad = probe.getBoundingClientRect().width;
        probe.remove();
        const shown = [...document.querySelectorAll('.desk-item svg')].map((el) => {
          const r = el.getBoundingClientRect();
          return Math.max(0, Math.min(r.right, innerWidth) - Math.max(r.left, 0));
        });
        return { pad, shown };
      });
      for (const width of s.shown) expect(width, path).toBeLessThanOrEqual(s.pad - 8);
    }
  });
});
