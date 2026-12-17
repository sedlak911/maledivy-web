import sharp from 'sharp';
import { expect, test, type ConsoleMessage, type Page, type Response } from './base';
import { labPages } from '../../src/lab/index';

/**
 * One full-page screenshot per lab page per viewport into lab-shots/, and a hard failure on any
 * console error or 404 — a missing mask or texture renders an invisible element, not an error.
 */
const shots: [name: string, path: string][] = [
  ...Object.keys(labPages).map((name): [string, string] => [name, `/lab/${name}`]),
  // the real pages, so a reviewer judges them the same way
  ['site-landing', '/'],
  ['site-rodice', '/pro-rodice/'],
  ['site-kontakty', '/kontakty/'],
  ['site-o-nas', '/o-nas/'],
  ['site-ke-stazeni', '/ke-stazeni/'],
  // a draft, so only the lab build has it (plan 6A, decision 3)
  ['site-ochrana', '/ochrana-osobnich-udaju/'],
  ['site-prihlaska', '/prihlaska/'],
  ['site-tabor', '/tabor/2027/'],
  ['site-aktuality', '/aktuality/'],
  ['site-galerie', '/galerie/'],
  ['site-galerie-2026', '/galerie/tabor-2026/'],
];

for (const [page, path] of shots) {
  test(`${path} renders without console errors or missing assets`, async ({
    page: browser,
  }, testInfo) => {
    // a crop per section: lab/sections has many, each with its fixtures
    test.setTimeout(90_000);
    const errors: string[] = [];
    const missing: string[] = [];
    browser.on('console', (msg: ConsoleMessage) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    browser.on('response', (res: Response) => {
      if (res.status() >= 400) missing.push(`${res.status()} ${res.url()}`);
    });

    await browser.goto(path, { waitUntil: 'networkidle' });
    await browser.evaluate(() => document.fonts.ready);
    await browser.waitForTimeout(250);
    const overflow = await browser.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, 'no horizontal overflow (tilted pieces stay inside)').toBeLessThanOrEqual(0);

    // Z16: a two-value --paper-pad is read only on a cut-out sheet; on a torn, deckle or pinking
    // edge the padding is then lost
    const lost = await browser.evaluate(
      () =>
        [
          ...document.querySelectorAll(
            '.m-paper--sheet:is(.edge-torn, .edge-deckle, .edge-pinking) > .m__lift > .m__paper',
          ),
        ].filter((el) => {
          // NoticeBar deliberately pads its row so the torn top fits under the navigation.
          const row = el.querySelector(':scope > .notice-bar__row');
          return !(parseFloat(getComputedStyle(row ?? el).paddingTop) > 0);
        }).length,
    );
    expect(
      lost,
      `${path}: a torn, deckle or pinking sheet lost its padding (a --paper-pad of two values?)`,
    ).toBe(0);

    await browser.screenshot({
      path: `lab-shots/${page}-${testInfo.project.name}.png`,
      fullPage: true,
    });

    // one crop per section so a reviewer can judge detail at device resolution
    const sections = browser.locator('section[id]');
    // a lazy photo far down the page would come out as its dark placeholder
    await browser.evaluate(() =>
      Promise.all(
        [...document.images].map((img) => {
          img.loading = 'eager';
          return img.decode().catch(() => undefined);
        }),
      ),
    );
    for (let i = 0; i < (await sections.count()); i++) {
      const section = sections.nth(i);
      const id = await section.getAttribute('id');
      // 24 px of air around the section so tilted pieces and their shadows are not clipped
      const box = (await section.boundingBox())!;
      await browser.screenshot({
        path: `lab-shots/sections/${page}-${id}-${testInfo.project.name}.png`,
        fullPage: true,
        clip: {
          x: Math.max(0, box.x - 24),
          y: Math.max(0, box.y - 24),
          width: box.width + 48,
          height: box.height + 48,
        },
      });
    }

    expect(missing, 'missing assets').toEqual([]);
    expect(errors, 'console errors').toEqual([]);
  });
}

/**
 * A material nested in another material must not inherit the outer one's lift, shadow or grain
 * (review 2026-11-08: descendant selectors leaked lift-4 onto an inner Paper).
 */
test('nested material keeps its own lift and grain', async ({ page }) => {
  await page.goto('/lab/paper', { waitUntil: 'networkidle' });
  const outer = page.locator('.lab-nested-outer');
  const inner = page.locator('.lab-nested-inner');
  await expect(inner).toHaveCount(1);

  const styles = await page.evaluate(() => {
    const read = (sel: string, pseudo?: string) => {
      const el = document.querySelector(sel);
      if (!el) throw new Error(`missing ${sel}`);
      return getComputedStyle(el, pseudo);
    };
    return {
      outerLiftFilter: read('.lab-nested-outer > .m__lift').filter,
      innerLiftFilter: read('.lab-nested-inner > .m__lift').filter,
      innerGrain: read('.lab-nested-inner > .m__lift > .m__paper', '::before').backgroundImage,
    };
  });
  await expect(outer).toBeVisible();
  expect(styles.innerLiftFilter, 'inner sheet casts its own, smaller shadow').toContain(
    'drop-shadow',
  );
  expect(styles.innerLiftFilter, 'inner sheet uses its own lift').not.toBe(styles.outerLiftFilter);
  expect(styles.innerGrain, 'inner paper uses paper grain, not cardboard').toContain('grain-1024');
});

/** Sheets are clipped by their scissor polygon and every lift, even 0, casts something. */
test('cut sheets are clipped and lift 0 keeps an edge', async ({ page }) => {
  await page.goto('/lab/paper', { waitUntil: 'networkidle' });
  const styles = await page.evaluate(() => {
    const sheet = document.querySelector('.m-paper--sheet.edge-cut > .m__lift > .m__paper')!;
    const lift0 = document.querySelector('.m-paper.lift-0:not(.rip__under) > .m__lift')!;
    const torn = document.querySelector('.m-paper--sheet.edge-torn > .m__lift > .m__rim')!;
    return {
      clip: getComputedStyle(sheet).clipPath,
      lift0: getComputedStyle(lift0).filter,
      shadowOnPaper: getComputedStyle(sheet).boxShadow,
      rimMask: getComputedStyle(torn).maskImage,
    };
  });
  expect(styles.clip.startsWith('polygon(')).toBe(true);
  expect(styles.lift0).toContain('drop-shadow');
  expect(styles.shadowOnPaper, 'shadow lives on .m__lift, not the clipped paper').toBe('none');
  expect(styles.rimMask).toContain('torn-rim');
});

/** Strips are 1920 px and never tile or shrink: no seam, no compressed tear on small cards. */
test('torn strips are laid once at natural size and cardboard faces follow the cut', async ({
  page,
}) => {
  await page.goto('/lab/paper', { waitUntil: 'networkidle' });
  const s = await page.evaluate(() => {
    const torn = document.querySelector('.m-paper--sheet.edge-torn > .m__lift > .m__paper')!;
    const face = document.querySelector('.m-cardboard--sheet > .m__lift > .m__edge-left')!;
    return {
      repeat: getComputedStyle(torn).maskRepeat,
      size: getComputedStyle(torn).maskSize,
      position: getComputedStyle(torn).maskPosition,
      face: getComputedStyle(face).clipPath,
    };
  });
  // review 4: two full-width sheets shared one tear; strips now repeat every 1920 px and each
  // sheet starts its strip at its own seeded phase
  expect(s.repeat).toBe('repeat-x, no-repeat, repeat-x');
  expect(s.size).toContain('1920px');
  expect(s.size).not.toContain('max(');
  expect(s.position).toMatch(/^-?\d+px 0(px|%)?, 0(px|%)? 16px, -?\d+px 100%$/);
  expect(s.face.startsWith('polygon(')).toBe(true);
  expect(s.face).not.toBe('polygon(100% 0px, 100% calc(100% - 5px), 0px 100%, 0px 5px)');
});

/** The button uses the material shadow system; the tape is washi with torn short ends. */
test('button lift and washi tape follow the material rules', async ({ page }) => {
  await page.goto('/lab/paper', { waitUntil: 'networkidle' });
  const s = await page.evaluate(() => {
    const lift = document.querySelector('.paper-button--primary > .paper-button__lift')!;
    const tape = document.querySelector('.m__fastener--tape > .m__tape')!;
    const wrap = document.querySelector('.m__fastener--tape')!;
    return {
      liftFilter: getComputedStyle(lift).filter,
      before: getComputedStyle(document.querySelector('.paper-button--primary')!, '::before')
        .content,
      tapeMask: getComputedStyle(tape).maskImage,
      tapeShadow: getComputedStyle(wrap).filter,
      tapeColor: getComputedStyle(tape).backgroundColor,
      tapeOpacity: getComputedStyle(tape).opacity,
      tapeBackground: getComputedStyle(tape).backgroundImage,
      tapeBand: getComputedStyle(tape, '::after').backgroundImage,
      tapeTexture: getComputedStyle(tape, '::before').backgroundImage,
      tapeBlend: getComputedStyle(tape, '::before').mixBlendMode,
      tapeFibre: getComputedStyle(tape, '::before').opacity,
      tapeRotate: getComputedStyle(wrap).rotate,
      tapeInset: getComputedStyle(tape).boxShadow,
    };
  });
  expect(s.liftFilter).toContain('drop-shadow');
  expect(s.before, 'no blurred ::before shadow any more').toBe('none');
  expect(s.tapeMask, 'one whole tape mask, not three pieces').toMatch(
    /^url\([^,]*tape-[123]\.svg[^,]*\)$/,
  );
  expect(s.tapeShadow, 'no drop-shadow through translucent tape (it went grey)').toBe('none');
  // review 6: a near-white veil vanished on cream and white; washi has a pigment (rice paper)
  expect(s.tapeColor, 'tape colour is opaque; the group carries the transparency').toBe(
    'rgb(233, 222, 196)',
  );
  expect(s.tapeOpacity, 'see-through as a group, so the fibre blends before compositing').toBe(
    '0.55',
  );
  expect(s.tapeFibre, 'fibre strong enough to show through').toBe('0.35');
  expect(s.tapeRotate).not.toBe('-3deg');
  expect(s.tapeBackground, 'no opaque texture layer inside the tape').not.toContain('url(');
  expect(s.tapeBand, 'only the translucent tent band over the photo edge').toMatch(
    /linear-gradient\(.*46%.*50%.*54%.*58%/,
  );
  expect(s.tapeTexture).toContain('fibre');
  expect(s.tapeBlend).toBe('hard-light');
  expect(s.tapeInset).toContain('inset');
});

/** Review 3: a card on navy needs a deeper shadow. ADR 0016 took the lamp's falloff off the page. */
test('shadows deepen inside dark paper, and the big sheet carries no light falloff', async ({
  page,
}) => {
  await page.goto('/lab/paper', { waitUntil: 'networkidle' });
  const s = await page.evaluate(() => {
    const inner = document.querySelector('.lab-collage__card > .m__lift')!;
    const outer = document.querySelector('.lab-collage .rip__under > .m__lift')!;
    return {
      sheet: getComputedStyle(document.body).backgroundImage,
      innerFilter: getComputedStyle(inner).filter,
      outerFilter: getComputedStyle(outer).filter,
    };
  });
  expect(s.sheet, 'no lamp over the big sheet').not.toContain('radial-gradient');
  expect(s.innerFilter, 'alpha .26 × 1.6').toMatch(/rgba\(18, 14, 12, 0\.41[0-9]?\)/);
  expect(s.outerFilter, 'the hole in the big sheet casts nothing outward').toBe('none');
});

/** Review 3: cardboard flute, GoPro glass, instax gloss band and the secondary thread. */
test('object details: arches on the flute, flat glass, one gloss band, warm thread', async ({
  page,
}) => {
  await page.goto('/lab/paper', { waitUntil: 'networkidle' });
  const s = await page.evaluate(() => {
    const css = (sel: string, pseudo?: string) =>
      getComputedStyle(document.querySelector(sel)!, pseudo);
    // strokes serialise in oklab; a canvas converts any colour to sRGB bytes
    const rgb = (v: string) => {
      const ctx = document.createElement('canvas').getContext('2d')!;
      ctx.fillStyle = v;
      ctx.fillRect(0, 0, 1, 1);
      return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3);
    };
    const primary = rgb(css('.paper-button--primary .paper-button__stitch > rect').stroke);
    const secondary = rgb(css('.paper-button--secondary .paper-button__stitch > rect').stroke);
    return {
      left: css('.m-cardboard--sheet > .m__lift > .m__edge-left').backgroundImage,
      bottom: css('.m-cardboard--sheet > .m__lift > .m__edge-bottom').backgroundImage,
      frameCoat: css('.m-instax > .m__lift > .m__frame', '::after').backgroundImage,
      printCoat: css('.m-instax > .m__lift > .m__frame > .m__photo', '::after').backgroundImage,
      printHairline: css('.m-instax > .m__lift > .m__frame > .m__photo', '::after').boxShadow,
      primary,
      secondary,
    };
  });
  expect(s.left.match(/repeating-linear-gradient/g)?.length, 'irregular layer lines').toBe(2);
  expect(s.bottom).toContain('flute.svg');
  expect(s.frameCoat, 'the gloss band crosses the frame').toMatch(
    /linear-gradient\((calc\(|[\d.]+deg)/,
  );
  expect(s.printCoat, 'the print carries no second band').toBe('none');
  expect(s.printHairline).toContain('0.5px');
  // the secondary thread is warm (toward wood), not grey: red − blue ≥ 40
  expect(s.secondary[0] - s.secondary[2]).toBeGreaterThanOrEqual(40);
  expect(s.primary.join()).not.toBe(s.secondary.join());
  // the primary thread is brown (toward wood), not mustard/olive: R > G + 35
  expect(s.primary[0] - s.primary[1]).toBeGreaterThanOrEqual(35);
});

/** Review 6: the "real objects" layer — tape visible on cream, caption off the photo, screens with glass. */
test('tape shows on the cream table, the caption clears the photo, screens sit under glass', async ({
  page,
}, testInfo) => {
  await page.goto('/lab/paper', { waitUntil: 'networkidle' });
  const tape = page.locator('.lab__row .m-instax .m__fastener--tape > .m__tape').first();
  await tape.scrollIntoViewIfNeeded();
  const box = (await tape.boundingBox())!;
  const luma = async (x: number, y: number) => {
    const shot = await page.screenshot({ clip: { x, y, width: 3, height: 2 } });
    const { data } = await sharp(shot).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    let sum = 0;
    for (let i = 0; i < data.length; i += 3)
      sum += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    return sum / (data.length / 3);
  };
  // the upper part of the tape lies over the bare table; 40 px to the left is table alone. The tape
  // and the print both lean by their seeds, so measure between the tape's top edge at its middle
  // and the top of the print's box, whatever those leans are
  const print = (await tape.evaluate((el) => {
    const r = el.closest('.m-instax')!.getBoundingClientRect();
    return { top: r.top, tapeHeight: (el as HTMLElement).offsetHeight };
  })) as { top: number; tapeHeight: number };
  const tapeTop = box.y + (box.height - print.tapeHeight) / 2;
  const overTable = (tapeTop + print.top) / 2 - 1;
  // against the same spot with the tape hidden: the table's formation and relief vary along a row,
  // so the very spot under the tape is the fair comparison
  const onTape = await luma(box.x + box.width / 2, overTable);
  await tape.evaluate((el) => ((el as HTMLElement).style.visibility = 'hidden'));
  const table = await luma(box.x + box.width / 2, overTable);
  await tape.evaluate((el) => ((el as HTMLElement).style.visibility = ''));
  expect(Math.abs(onTape - table), 'tape over the table must read (ΔL ≥ 4)').toBeGreaterThanOrEqual(
    4,
  );

  const s = await page.evaluate(() => {
    const rect = (el: Element) => el.getBoundingClientRect();
    const prints = [...document.querySelectorAll('.m-instax')];
    const captionGaps = prints.map((p) => {
      const photo = rect(p.querySelector('.m__photo')!);
      const caption = rect(p.querySelector('.m__caption')!);
      return caption.top - photo.bottom;
    });
    const coats = prints.map(
      (p) => getComputedStyle(p.querySelector('.m__frame')!, '::after').backgroundImage,
    );
    const drone = document.querySelector('.m-drone .m__photo')!;
    const card = rect(document.querySelector('.lab-collage__card')!);
    const photo = rect(document.querySelector('.lab-collage__photo')!);
    const overlapX = Math.min(card.right, photo.right) - Math.max(card.left, photo.left);
    const overlapY = Math.min(card.bottom, photo.bottom) - Math.max(card.top, photo.top);
    return {
      captionGaps,
      coats,
      droneGlass: getComputedStyle(document.querySelector('.m-drone__phone')!, '::after')
        .backgroundImage,
      droneLip: getComputedStyle(drone, '::after').boxShadow,
      goproGlass: getComputedStyle(document.querySelector('.m-gopro__panel')!, '::after')
        .backgroundImage,
      overlap: Math.min(overlapX, overlapY),
    };
  });
  for (const gap of s.captionGaps)
    expect(gap, 'caption never touches the photo').toBeGreaterThanOrEqual(1);
  expect(new Set(s.coats).size, 'no two prints share the same gloss band').toBe(s.coats.length);
  expect(s.droneGlass, 'one hotspot over the whole front of the phone').toContain(
    'radial-gradient',
  );
  expect(s.droneLip).toContain('inset');
  expect(s.goproGlass, 'one hotspot over the whole panel').toContain('radial-gradient');
  expect(
    s.overlap,
    `collage photo overlaps the card (${testInfo.project.name})`,
  ).toBeGreaterThanOrEqual(24);
});

/** Review 5: the only yellow on the page is never covered; tape must not grey the table. */
test('the collage photo keeps clear of the CTA and tape only lightens what it covers', async ({
  page,
}) => {
  await page.goto('/lab/paper', { waitUntil: 'networkidle' });
  const gap = await page.evaluate(() => {
    const photo = document.querySelector('.lab-collage__photo')!.getBoundingClientRect();
    const cta = document.querySelector('.lab-collage__card .paper-button')!.getBoundingClientRect();
    const horizontal = Math.max(cta.left - photo.right, photo.left - cta.right);
    const vertical = Math.max(cta.top - photo.bottom, photo.top - cta.bottom);
    return Math.max(horizontal, vertical);
  });
  expect(gap, '≥ 12 px between the photo and the CTA').toBeGreaterThanOrEqual(12);

  // tape over the plain table: take a tiny crop of the test instax's tape and of the table beside it
  const tape = page.locator('.lab-collage__photo .m__tape');
  await tape.scrollIntoViewIfNeeded();
  const box = (await tape.boundingBox())!;
  const shot = await page.screenshot({
    clip: { x: box.x + box.width * 0.3, y: box.y + box.height * 0.3, width: 4, height: 2 },
  });
  const { data } = await sharp(shot).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const luma = (i: number) => 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
  let sum = 0;
  for (let i = 0; i < data.length; i += 3) sum += luma(i);
  const tapeL = sum / (data.length / 3);
  // the collage tape lies over the navy sheet (L ≈ 25) and the gloss frame; over navy it must be
  // clearly lighter — rice-paper pigment at .55 lands near L 58 (review 6)
  expect(tapeL).toBeGreaterThan(45);
});

/** Owner: a whole Instax shines, not just its window. The band's colour is the frame's colour. */
test('the gloss band shows on the white frame too, as one hard edge', async ({ page }) => {
  await page.goto('/lab/hardware', { waitUntil: 'networkidle' });
  const figure = page.locator('#pegs .fastener-peg.tilt-none').first();
  await figure.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const frame = (await figure.locator('.m__lift > .m__frame').boundingBox())!;
  const steepest = async (clip: { x: number; y: number; width: number; height: number }) => {
    const shot = await page.screenshot({ clip });
    const { data, info } = await sharp(shot)
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const along = info.width > info.height;
    const n = along ? info.width : info.height;
    const m = along ? info.height : info.width;
    const levels: number[] = [];
    for (let a = 0; a < n; a++) {
      let sum = 0;
      for (let b = 0; b < m; b++) {
        const i = (along ? b * info.width + a : a * info.width + b) * 3;
        sum += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
      }
      levels.push(sum / m);
    }
    let step = 0;
    for (let a = 4; a < n; a++) step = Math.max(step, Math.abs(levels[a] - levels[a - 4]));
    return step;
  };
  const inset = frame.width * 0.02;
  const border = frame.width * 0.03;
  const steps = [
    // the chin, the two sides
    await steepest({
      x: frame.x + inset,
      y: frame.y + frame.height * 0.9,
      width: frame.width - 2 * inset,
      height: border,
    }),
    await steepest({
      x: frame.x + inset,
      y: frame.y + inset,
      width: border,
      height: frame.height - 2 * inset,
    }),
    await steepest({
      x: frame.x + frame.width - inset - border,
      y: frame.y + inset,
      width: border,
      height: frame.height - 2 * inset,
    }),
  ];
  expect(
    Math.max(...steps),
    'the band has a visible edge on the white (.5 without it)',
  ).toBeGreaterThan(2);
});

/**
 * A row or column of luminance leaving a piece: how far the first few pixels past its edge sit below
 * the same surface further out. Scans from inside the piece, so a tilted edge is found wherever it is.
 */
async function shadowDepth(
  page: Page,
  from: { x: number; y: number },
  axis: 'x' | 'y',
  surfaceBelow: number,
) {
  const length = 70;
  const shot = await page.screenshot({
    clip:
      axis === 'x'
        ? { x: from.x, y: from.y, width: length, height: 6 }
        : { x: from.x, y: from.y, width: 6, height: length },
  });
  const { data, info } = await sharp(shot)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  // the projects render at 2× DPR: walk device pixels, read the offsets in CSS px
  const [along, across] = axis === 'x' ? [info.width, info.height] : [info.height, info.width];
  const scale = along / length;
  const levels: number[] = [];
  for (let a = 0; a < along; a++) {
    let sum = 0;
    for (let b = 0; b < across; b++) {
      const i = (axis === 'x' ? b * info.width + a : a * info.width + b) * 3;
      sum += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    }
    levels.push(sum / across);
  }
  const edge = levels.findIndex((l) => l < surfaceBelow);
  const mean = (xs: number[]) => xs.reduce((sum, l) => sum + l, 0) / xs.length;
  const band = (from: number, to: number) =>
    mean(levels.slice(edge + from * scale, edge + to * scale));
  // 1 px past the anti-aliased edge, against the plain surface 25 px further out
  return band(1, 6) - band(25, 35);
}

test('what lies on dark paper throws a shadow that reads on it, and the table keeps its own', async ({
  page,
}) => {
  test.skip((page.viewportSize()?.width ?? 0) < 720, 'on a phone the card fills the hole');
  await page.goto('/lab/paper', { waitUntil: 'networkidle' });
  const g = await page.evaluate(() => {
    // whole on screen: a clip past the viewport comes back shorter than asked
    document
      .querySelector('.lab-collage')!
      .scrollIntoView({ block: 'center', behavior: 'instant' });
    const box = (sel: string) => document.querySelector(sel)!.getBoundingClientRect().toJSON();
    return {
      card: box('.lab-collage__card > .m__lift > .m__paper'),
      photo: box('.lab-collage__photo > .m__lift > .m__frame'),
      hole: box('.lab-collage .rip__hole'),
    };
  });
  const card = await shadowDepth(page, { x: g.card.left + 120, y: g.card.bottom - 30 }, 'y', 100);
  const photo = await shadowDepth(page, { x: g.photo.right - 16, y: g.hole.top + 120 }, 'x', 100);
  const table = await shadowDepth(page, { x: g.photo.left + 90, y: g.hole.bottom + 6 }, 'y', 225);
  expect(card, 'the card throws a shadow on navy (−4.4 with the warm shade)').toBeLessThan(-6);
  expect(photo, 'the print throws a shadow on navy too').toBeLessThan(-6);
  expect(table, 'the same print on the table looks as it did').toBeLessThan(-14);
  expect(table).toBeGreaterThan(-55);
});

/** Review 3: the same tile at the same offset on every piece looked stamped; plastics match. */
test('grain is registered per piece and both plastics share one fine-speckle recipe', async ({
  page,
}) => {
  await page.goto('/lab/paper', { waitUntil: 'networkidle' });
  const s = await page.evaluate(() => {
    const papers = [...document.querySelectorAll('.m-paper--sheet > .m__lift > .m__paper')].slice(
      0,
      6,
    );
    const positions = papers.map((p) => getComputedStyle(p, '::before').backgroundPosition);
    const drone = getComputedStyle(document.querySelector('.m-drone__body')!, '::before');
    const gopro = getComputedStyle(document.querySelector('.m-gopro__case')!, '::before');
    return {
      positions,
      drone: {
        image: drone.backgroundImage,
        opacity: drone.opacity,
        frame: getComputedStyle(document.querySelector('.m-drone__body')!).backgroundImage,
      },
      gopro: {
        image: gopro.backgroundImage,
        opacity: gopro.opacity,
        frame: getComputedStyle(document.querySelector('.m-gopro__case')!).backgroundImage,
      },
    };
  });
  expect(new Set(s.positions).size, 'six sheets, six grain offsets').toBe(6);
  for (const device of [s.drone, s.gopro]) {
    expect(device.image).toContain('plastic-1024');
    expect(device.image, 'the blended layer carries only speckle').not.toContain('linear-gradient');
    expect(device.frame, 'light falloff is a normal layer on the frame').toContain(
      'linear-gradient',
    );
    expect(device.opacity).toBe('0.25');
  }
});

/** Devices are graphite plastic, not brown paper; the instax print has rounded film corners. */
test('photo objects use the plastic tokens and film corners', async ({ page }) => {
  await page.goto('/lab/paper', { waitUntil: 'networkidle' });
  const s = await page.evaluate(() => {
    const probe = (v: string) => {
      const el = document.createElement('i');
      el.style.color = v;
      document.body.append(el);
      const c = getComputedStyle(el).color;
      el.remove();
      return c;
    };
    const gopro = document.querySelector('.m-gopro__case')!;
    const drone = document.querySelector('.m-drone__phone')!;
    const body = document.querySelector('.m-drone__body')!;
    const instax = document.querySelector('.m-instax > .m__lift > .m__frame')!;
    const print = document.querySelector('.m-instax > .m__lift > .m__frame > .m__photo')!;
    return {
      gopro: getComputedStyle(gopro).backgroundColor,
      drone: getComputedStyle(drone).backgroundColor,
      body: getComputedStyle(body).backgroundColor,
      graphite: probe('var(--color-plastic-graphite)'),
      graphiteDark: probe('var(--color-plastic-graphite-dark)'),
      gloss: probe('var(--paper-gloss)'),
      instaxRadius: getComputedStyle(instax).borderTopLeftRadius,
      printBg: getComputedStyle(print).backgroundColor,
      printHairline: getComputedStyle(print, '::after').boxShadow,
    };
  });
  expect(s.gopro).toBe(s.graphite);
  expect(s.drone).toBe(s.graphiteDark);
  expect(s.body).toBe(s.graphite);
  expect(s.instaxRadius, 'instax film corners are 8 px (DESIGN.md § Shapes)').toBe('8px');
  expect(s.printBg, 'the print window is gloss white, not ink').toBe(s.gloss);
  expect(s.printHairline, 'the hairline sits above the image').toContain('inset');
});

/** No text is hyphenated by the browser: "Krá-lově" and "dtmale-divy@" cost more than a ragged edge. */
test('nothing is hyphenated by the browser and swatch labels sit on the table', async ({
  page,
}) => {
  await page.goto('/lab/paper', { waitUntil: 'networkidle' });
  const s = await page.evaluate(() => ({
    html: getComputedStyle(document.documentElement).hyphens,
    body: getComputedStyle(document.querySelector('.body')!).hyphens,
    note: getComputedStyle(document.querySelector('.note')!).hyphens,
    swatchText: document.querySelector('.lab__swatch > .m__lift > .m__paper')!.textContent!.trim(),
    labelsWithDots: [...document.querySelectorAll('.lab__label')].filter((l) =>
      l.textContent!.includes(' · '),
    ).length,
  }));
  expect(s.html).toBe('manual');
  expect(s.body).toBe('manual');
  expect(s.note).toBe('manual');
  expect(s.swatchText).toBe('');
  expect(s.labelsWithDots).toBe(0);
});

/** Cascade layers must be declared before any component CSS, or base `a { color }` wins. */
test('404 button keeps its own ink over the base link colour', async ({ page }, testInfo) => {
  await page.goto('/404.html', { waitUntil: 'networkidle' });
  // review 6: two buttons placed by hand never share a lean
  const leans = await page.evaluate(() =>
    [...document.querySelectorAll('.not-found__actions .paper-button')].map((b) =>
      Math.sign(parseFloat(getComputedStyle(b).rotate)),
    ),
  );
  expect(leans.length).toBe(2);
  expect(leans[0]).not.toBe(leans[1]);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `lab-shots/404-${testInfo.project.name}.png`, fullPage: true });
  const colours = await page.evaluate(() => {
    const btn = document.querySelector('.paper-button--primary') as HTMLElement;
    const probe = document.createElement('span');
    probe.style.color = 'var(--color-on-cta)';
    document.body.append(probe);
    const expected = getComputedStyle(probe).color;
    probe.remove();
    return { actual: getComputedStyle(btn).color, expected };
  });
  expect(colours.actual).toBe(colours.expected);
});

/** 404: a cream sheet hanging over the corner of a kraft board, Czech typography baked in. */
test('404 is a sheet overhanging a kraft board with non-breaking Czech prepositions', async ({
  page,
}) => {
  await page.goto('/404.html', { waitUntil: 'networkidle' });
  const s = await page.evaluate(() => {
    const probe = (v: string) => {
      const el = document.createElement('i');
      el.style.color = v;
      document.body.append(el);
      const c = getComputedStyle(el).color;
      el.remove();
      return c;
    };
    const base = document.querySelector('.not-found__base > .m__lift > .m__paper')!;
    const sheet = document.querySelector('.not-found__base .m-paper') as HTMLElement;
    const h1 = document.querySelector('.not-found h1')!;
    const space = document.createElement('i');
    space.style.marginBottom = 'var(--space-s)';
    space.style.marginTop = 'var(--space-m)';
    document.body.append(space);
    const spaceS = getComputedStyle(space).marginBottom;
    const spaceM = getComputedStyle(space).marginTop;
    space.remove();
    return {
      baseColor: getComputedStyle(base).backgroundColor,
      kraft: probe('var(--paper-kraft)'),
      basePadding: getComputedStyle(base).padding,
      sheetTranslate: getComputedStyle(sheet).translate,
      h1Gap: getComputedStyle(h1.parentElement!).rowGap,
      spaceS,
      spaceM,
      sheetLift: sheet.classList.contains('lift-2'),
      copy: document.querySelector('.not-found p.body')!.textContent ?? '',
    };
  });
  expect(s.baseColor).toBe(s.kraft);
  // review 3: flush with the board it read as a notepad; now inset with its own lift 2
  expect(s.basePadding).toBe(s.spaceM);
  expect(s.sheetTranslate, 'equal inset, a hand nudge of 2 px').toBe('2px -2px');
  expect(s.sheetLift).toBe(true);
  expect(s.h1Gap).toBe(s.spaceS);
  expect(s.copy, 'one-letter prepositions bind to the next word').toMatch(/\u00a0/);
  expect(s.copy).not.toMatch(/ [vszkoiuaVSZKOIUA] /);
});

/** Torn, deckle and pinking sheets drop the box-shadow (it would show the rectangle), so the
 *  lift must come back as a drop-shadow on the static wrapper. */
test('edged sheets still cast a shadow', async ({ page }) => {
  await page.goto('/lab/paper', { waitUntil: 'networkidle' });
  const filters = await page.evaluate(() =>
    ['torn', 'deckle', 'pinking'].map((edge) => {
      const el = document.querySelector(`.m-paper--sheet.edge-${edge} > .m__lift`);
      return el ? getComputedStyle(el).filter : 'missing';
    }),
  );
  for (const f of filters) expect(f).toMatch(/drop-shadow/);
});

/** Spec § 4.2: a scope that moves the light re-aims every shadow, face and glare under it. */
test('a scope that moves the light flips every shadow, face and glare', async ({ page }) => {
  await page.goto('/lab/paper', { waitUntil: 'networkidle' });
  const r = await page.evaluate(() => {
    const flip = document.querySelector('#light-flip')!;
    const face = (root: ParentNode, side: 'left' | 'bottom') =>
      getComputedStyle(root.querySelector(`.m-cardboard > .m__lift > .m__edge-${side}`)!).filter;
    const normal = document.querySelector('#materials')!;
    const lift = getComputedStyle(flip.querySelector('.m-paper > .m__lift')!).filter;
    const panel = (root: ParentNode) =>
      getComputedStyle(root.querySelector('.m-gopro__panel')!, '::after').backgroundImage;
    const glare = panel(flip);
    const dayGlare = panel(normal);
    // the band's on-screen bearing: the gradient angle inside the frame plus the print's tilt
    const gloss = (root: ParentNode) => {
      const print = root.querySelector('.m-instax')!;
      const img = getComputedStyle(print.querySelector('.m__frame')!, '::after').backgroundImage;
      return +img.match(/(-?[\d.]+)deg/)![1] + parseFloat(getComputedStyle(print).rotate || '0');
    };
    return {
      dayGloss: gloss(normal),
      flippedGloss: gloss(flip),
      flippedLeft: face(flip, 'left'),
      dayLeft: face(normal, 'left'),
      flippedBottom: face(flip, 'bottom'),
      dayBottom: face(normal, 'bottom'),
      lift,
      glare,
      dayGlare,
    };
  });
  const brightness = (f: string) => +f.match(/brightness\(([\d.]+)\)/)![1];
  // light from the upper right: the left face turns away from it (0.89 → 0.67); the bottom face
  // still looks away from a light that is above (0.61 in both)
  expect(brightness(r.flippedLeft)).toBeCloseTo(0.67, 2);
  expect(brightness(r.dayLeft)).toBeCloseTo(0.89, 2);
  expect(brightness(r.flippedBottom)).toBeCloseTo(brightness(r.dayBottom), 2);
  expect(r.lift, 'ambient shadow thrown to the left').toMatch(
    /drop-shadow\(rgba\(60, 38, 20, [\d.]+\) -[\d.]+px [\d.]+px/,
  );
  expect(r.glare, 'the panel hotspot sits under the light').toContain('radial-gradient');
  expect(r.glare, 'and moves with it').not.toBe(r.dayGlare);
  // the gloss band is a reflection of the one light: a light from the other side mirrors it
  // (−θ), it does not rotate it (review: 125° became −169° instead of −125°)
  expect(Math.abs(r.dayGloss + r.flippedGloss)).toBeLessThan(0.5);
});

/** ADR 0016: the page is one big sheet of cream recycled paper, and nothing lies under it. */
test('the page is one big sheet: paper-cream, the speckle tile at text strength, no relief', async ({
  page,
}) => {
  await page.goto('/lab/paper', { waitUntil: 'networkidle' });
  const s = await page.evaluate(() => ({
    color: getComputedStyle(document.body).backgroundColor,
    image: getComputedStyle(document.body).backgroundImage,
    before: getComputedStyle(document.body, '::before').content,
    after: getComputedStyle(document.body, '::after').content,
  }));
  expect(s.color).toBe('rgb(251, 243, 224)');
  expect(s.image).toContain('speckle-1024.webp');
  expect(s.image).not.toContain('formation-1024');
  expect(s.before, 'no relief over the page').toBe('none');
  expect(s.after).toBe('none');

  // a bare 64×64 patch of the sheet in the top-right corner (the header is left-aligned)
  const vw = page.viewportSize()!.width;
  const shot = await page.screenshot({ clip: { x: vw - 72, y: 8, width: 64, height: 64 } });
  const { data } = await sharp(shot).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const L: number[] = [];
  for (let i = 0; i < data.length; i += 3)
    L.push(0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]);
  const mean = L.reduce((a, b) => a + b) / L.length;
  const cream = 0.2126 * 251 + 0.7152 * 243 + 0.0722 * 224;
  expect(Math.abs(mean - cream), 'hard-light keeps the token colour').toBeLessThan(3);
  // and it is speckled: a fleck stands a few levels off the paper, where grain alone never does
  expect(mean - Math.min(...L), 'a dark fleck').toBeGreaterThanOrEqual(5);
});

/** Spec § 4.3: a shadow is cast by the step down to the piece beneath, not by the height above the table. */
test('a note on a board casts a one-step shadow, a photo on the table casts its full lift', async ({
  page,
}) => {
  await page.goto('/lab/paper', { waitUntil: 'networkidle' });
  const f = await page.evaluate(() => ({
    note: getComputedStyle(document.querySelector('.lab-nested-inner > .m__lift')!).filter,
    noteClasses: document.querySelector('.lab-nested-inner')!.className,
    photo: getComputedStyle(document.querySelector('.lab-collage__photo > .m__lift > .m__frame')!)
      .boxShadow,
    photoClasses: document.querySelector('.lab-collage__photo')!.className,
  }));
  expect(f.noteClasses).toMatch(/\blift-5\b/);
  expect(f.noteClasses).toMatch(/\bcast-1\b/);
  expect(f.note, 'Δ1 over the board: 2 px throw').toMatch(/1\.1px 1\.7px/); // 2 × (.55, .85)
  expect(f.photoClasses).toMatch(/\bcast-3\b/);
  expect(f.photo, 'lift 3 to the table: 7 px throw').toMatch(/3\.85px 5\.95px/);
});

/** Spec § 4.3: the rip's lit top edge shades the paper under it; its bottom edge shows the table's rim. */
test('the rip shades its lit edge inward and shows a pale rim on the far edge', async ({
  page,
}) => {
  await page.goto('/lab/paper', { waitUntil: 'networkidle' });
  const rip = page.locator('.lab-collage > .rip__hole');
  await rip.scrollIntoViewIfNeeded();
  const s = await page.evaluate(() => {
    const css = (sel: string) => getComputedStyle(document.querySelector(sel)!);
    const rgb = (v: string) => {
      const ctx = document.createElement('canvas').getContext('2d')!;
      ctx.fillStyle = v;
      ctx.fillRect(0, 0, 1, 1);
      return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3);
    };
    return {
      nearMask: css('.lab-collage .rip__shade--near').maskImage,
      nearColor: css('.lab-collage .rip__shade--near').backgroundColor,
      farMask: css('.lab-collage .rip__shade--far').maskImage,
      rimMask: css('.lab-collage .rip__rim').maskImage,
      rimPosition: css('.lab-collage .rip__rim').maskPosition,
      rimColor: rgb(css('.lab-collage .rip__rim').backgroundColor),
      paperRim: rgb('#FFFBF2'),
      table: rgb('#FBF3E0'),
      underMask: css('.lab-collage .rip__under > .m__lift > .m__paper').maskPosition,
      inset: css('.lab-collage .rip__under > .m__lift > .m__paper').boxShadow,
      // the over slot lies on the table: gain 1 (ambient .24), not the hole's 1.6
      overShadow: css('.lab-collage__photo > .m__lift > .m__frame').boxShadow,
      lightNear: (() => {
        const hole = document.querySelector('.lab-collage .rip__hole')!;
        hole.classList.remove('on-dark');
        const v = css('.lab-collage .rip__shade--near').backgroundColor;
        hole.classList.add('on-dark');
        return v;
      })(),
      hole: document.querySelector('.lab-collage .rip__hole')!.getBoundingClientRect().toJSON(),
      photo: document.querySelector('.lab-collage__photo')!.getBoundingClientRect().toJSON(),
      vw: document.documentElement.clientWidth,
    };
  });
  expect(s.overShadow, 'one shade for table and navy').toMatch(/rgba\(18, 14, 12, 0\.24[67]/);
  expect(s.lightNear, 'spec: ≤ .25 on light paper').toBe('rgba(60, 38, 20, 0.25)');
  // the hole is full-bleed: a tear across the whole table, its ends never on screen
  expect(s.hole.left).toBeLessThanOrEqual(0);
  expect(s.hole.right).toBeGreaterThanOrEqual(s.vw);
  // the photo lies across the bottom edge, well clear of the top tear (review: edges kissed)
  expect(s.photo.top).toBeGreaterThanOrEqual(s.hole.top + 24);
  expect(s.photo.bottom).toBeGreaterThan(s.hole.bottom);
  expect(s.nearMask).toContain('rip-shade-near-top');
  expect(s.nearColor).toBe('rgba(18, 14, 12, 0.4)');
  expect(s.farMask).toContain('rip-shade-far-top');
  expect(s.rimMask).toContain('rip-rim-bottom');
  // the bands start at the same phase as the strips that cut the hole
  expect(s.rimPosition.split(' ')[0]).toBe(s.underMask.split(',')[0].trim().split(' ')[0]);
  // rim colour sits between paper-rim and the big sheet's paper-cream, closer to the rim
  for (let k = 0; k < 3; k++) {
    expect(s.rimColor[k]).toBeLessThanOrEqual(Math.max(s.paperRim[k], s.table[k]) + 1);
    expect(s.rimColor[k]).toBeGreaterThanOrEqual(Math.min(s.paperRim[k], s.table[k]) - 1);
  }
  expect(s.inset).toContain('inset');

  // pixels: the bands darken the navy just under the top tear and nothing deeper in the hole.
  // Measured against the same frame with the bands hidden, so grain, card shadow, the tear's
  // anti-aliasing and the inner shadow cancel out. Table, card and edge pixels are excluded by
  // the luminance filter (navy is L ≈ 57 ± grain).
  const box = (await rip.boundingBox())!;
  const navyMean = async (y: number) => {
    const shot = await page.screenshot({
      clip: { x: box.x + 8, y, width: box.width - 16, height: 16 },
    });
    const { data } = await sharp(shot).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    let sum = 0;
    let n = 0;
    for (let i = 0; i < data.length; i += 3) {
      const l = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
      if (l < 90) {
        sum += l;
        n++;
      }
    }
    return { mean: sum / n, n };
  };
  const withBands = { top: await navyMean(box.y + 1), deeper: await navyMean(box.y + 32) };
  await page.addStyleTag({ content: '.rip__shade { visibility: hidden !important; }' });
  const without = { top: await navyMean(box.y + 1), deeper: await navyMean(box.y + 32) };
  expect(withBands.top.n, 'navy shows between the tear and the card').toBeGreaterThan(200);
  // the bands fall off linearly from the edge (.40 → 0 over ≈ 3 px, .14 → 0 over ≈ 14 px), so the
  // mean over the 16 px band moves about one level; the edge itself stays at .40
  expect(withBands.top.mean, 'the crescents darken the paper under the lit edge').toBeLessThan(
    without.top.mean - 1,
  );
  expect(
    Math.abs(withBands.deeper.mean - without.deeper.mean),
    'the far crescent stays within 30 px',
  ).toBeLessThan(0.5);

  // the rim: the table's pale fibre along the lit bottom edge lightens the bottom band
  const allMean = async (y: number) => {
    const shot = await page.screenshot({
      clip: { x: box.x + 8, y, width: box.width - 16, height: 16 },
    });
    const { data } = await sharp(shot).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    let sum = 0;
    for (let i = 0; i < data.length; i += 3)
      sum += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    return sum / (data.length / 3);
  };
  const rimOn = await allMean(box.y + box.height - 17);
  await page.addStyleTag({ content: '.rip__rim { visibility: hidden !important; }' });
  const rimOff = await allMean(box.y + box.height - 17);
  expect(rimOn, 'the rim shows along the bottom tear').toBeGreaterThan(rimOff + 0.3);
});

/** Spec § 4.3: a folded corner shows the paper's back; washi tape tents over the photo's edge. */
test('the dog-ear shows the back of the paper and the tape bridges the photo edge', async ({
  page,
}) => {
  await page.goto('/lab/paper', { waitUntil: 'networkidle' });
  const sheet = page.locator('.lab-dog-ear');
  await sheet.scrollIntoViewIfNeeded();
  const s = await page.evaluate(() => {
    const el = document.querySelector('.lab-dog-ear')!;
    const lift = el.querySelector('.m__lift')!;
    return {
      clip: getComputedStyle(el.querySelector('.m__paper')!).clipPath,
      flap: getComputedStyle(lift, '::after').clipPath,
      flapImage: getComputedStyle(lift, '::after').backgroundImage,
      flapSize: getComputedStyle(lift, '::after').backgroundSize,
      flapRepeat: getComputedStyle(lift, '::after').backgroundRepeat,
      tip: getComputedStyle(lift, '::before').translate,
      tipImage: getComputedStyle(lift, '::before').backgroundImage,
      tape: getComputedStyle(document.querySelector('.m__fastener--tape > .m__tape')!, '::after')
        .backgroundImage,
    };
  });
  expect(s.clip, 'the corner is cut along the chord').toContain('calc(100% - 22px)');
  expect(s.flap).toContain('polygon(');
  expect(s.flapImage).toContain('linear-gradient');
  // the gradient runs across the 18 px flap from the fold to the tip, not across the sheet
  expect(s.flapImage).toMatch(/to (left top|top left)/);
  for (const size of s.flapSize.split(', ')) expect(size).toBe('22px 22px');
  for (const repeat of s.flapRepeat.split(', ')) expect(repeat).toBe('no-repeat');
  expect(s.flapImage.match(/linear-gradient/g)?.length, 'fold, crease, two raw edges').toBe(4);
  expect(s.tipImage, 'the tip shadow fades away from the tip').toContain('linear-gradient');
  expect(s.tip, 'tip shadow thrown along the light: 2 × (.55, .85)').toBe('1.1px 1.7px');
  expect(s.tape, 'tent band 46–58 %').toMatch(/linear-gradient\(.*46%.*50%.*54%.*58%/);

  // the flap is the paper's back: shaded at the fold (.12) and lit toward the tip (.25). The face
  // carries grain (±3 levels), so the proof is the gradient's direction inside the flap itself
  const box = (await sheet.boundingBox())!;
  const L = async (x: number, y: number, size: number) => {
    const half = size / 2;
    const shot = await page.screenshot({
      clip: { x: x - half, y: y - half, width: size, height: size },
    });
    const { data } = await sharp(shot).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    let sum = 0;
    for (let i = 0; i < data.length; i += 3)
      sum += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    return sum / (data.length / 3);
  };
  const tip = await L(box.x + box.width - 20, box.y + box.height - 20, 4); // 2 px from the apex
  const fold = await L(box.x + box.width - 13, box.y + box.height - 13, 2); // past the crease
  expect(tip, 'the tip is lit, the fold shaded').toBeGreaterThan(fold + 4);
});

/** Phase A leftovers: the sheet relief must not tint the text, the table relief must keep its colour. */
test('the sheet relief paints under the text', async ({ page }) => {
  await page.goto('/lab/paper', { waitUntil: 'networkidle' });
  const s = await page.evaluate(() => {
    const paper = document.querySelector('.m-paper--relief > .m__lift > .m__paper')!;
    return {
      isolation: getComputedStyle(paper).isolation,
      zIndex: getComputedStyle(paper, '::after').zIndex,
    };
  });
  expect(s.isolation).toBe('isolate');
  expect(s.zIndex).toBe('-1');
});

/**
 * Plan 5A, task 4: a classic 10 × 15 print. The window keeps the picture's own shape (a near 3 : 2
 * is printed at 3 : 2, within 2 %), one even border runs round it at 4 % of the print's shorter
 * side, there is no chin, and the caption is written on the page under the print.
 */
test("a classic print has one even border and its picture's shape", async ({ page }) => {
  await page.goto('/lab/paper', { waitUntil: 'networkidle' });
  const prints = await page.locator('#classic .m-instax--classic').evaluateAll(async (els) => {
    await Promise.all(
      els.map((fig) => {
        const img = fig.querySelector('img')!;
        img.loading = 'eager';
        return img.decode().catch(() => undefined);
      }),
    );
    return els.map((fig) => {
      // measured upright: the tilt would widen every box
      (fig as HTMLElement).style.rotate = '0deg';
      const rect = (sel: string) => fig.querySelector(sel)!.getBoundingClientRect();
      const frame = rect('.m__frame');
      const photo = rect('.m__photo');
      const img = fig.querySelector('img')!;
      const caption = fig.querySelector('.m__caption')?.getBoundingClientRect();
      const layer = getComputedStyle(fig, '::before');
      const out = {
        insets: [
          photo.left - frame.left,
          photo.top - frame.top,
          frame.right - photo.right,
          frame.bottom - photo.bottom,
        ],
        shorter: Math.min(frame.width, frame.height),
        window: photo.width / photo.height,
        picture: img.naturalWidth / img.naturalHeight,
        captionGap: caption ? caption.top - frame.bottom : 0,
        link: fig.classList.contains('is-link'),
        layerHeight: parseFloat(layer.height),
        linkHeight: fig.querySelector('.m__link')?.getBoundingClientRect().height ?? 0,
        frameHeight: frame.height,
      };
      (fig as HTMLElement).style.rotate = '';
      return out;
    });
  });
  expect(prints.length, 'landscape and portrait, each filter').toBeGreaterThanOrEqual(8);
  for (const [i, p] of prints.entries()) {
    for (const inset of p.insets)
      expect(inset, `print ${i}: one even border, 4 % of the shorter side`).toBeCloseTo(
        0.04 * p.shorter,
        0,
      );
    expect(Math.abs(p.window / p.picture - 1), `print ${i}: the picture's own shape`).toBeLessThan(
      0.02,
    );
    expect(p.captionGap, `print ${i}: the caption lies under the print`).toBeGreaterThanOrEqual(0);
    if (p.link) {
      // the shadow layers and the link are the print, not the caption written under it
      expect(p.layerHeight, `print ${i}`).toBeCloseTo(p.frameHeight, 0);
      expect(p.linkHeight, `print ${i}`).toBeCloseTo(p.frameHeight, 0);
    }
  }
  expect(prints.some((p) => p.link)).toBe(true);
});

/** Plan 5A, ruling 5: a filter is a static CSS filter on the picture, never on the frame or its
 *  lacquer, and never animated. */
test('the filter never moves', async ({ page }) => {
  await page.goto('/lab/paper', { waitUntil: 'networkidle' });
  const FILTERS: Record<string, string> = {
    zadny: 'none',
    teply: 'sepia(0.3) saturate(1.1)',
    vybledly: 'contrast(0.88) saturate(0.7) brightness(1.06)',
    cb: 'grayscale(1) contrast(1.08)',
  };
  const read = () =>
    page.locator('#classic .m-instax--classic').evaluateAll((els) =>
      els.map((fig) => {
        const photo = fig.querySelector('.m__photo')!;
        const frame = fig.querySelector('.m__frame')!;
        const img = photo.querySelector('img')!;
        const filtr =
          [...photo.classList].find((c) => c.startsWith('m__photo--'))?.slice(10) ?? 'zadny';
        // what could carry the filter into motion: a transition of filter, or of all, that takes time
        const moving = [fig, frame, photo, photo.querySelector('picture'), img].flatMap((el) => {
          if (!el) return [];
          const css = getComputedStyle(el);
          const durations = css.transitionDuration.split(', ').map(parseFloat);
          return css.transitionProperty
            .split(', ')
            .filter((p, i) => /^(all|filter)$/.test(p) && durations[i % durations.length]! > 0);
        });
        return {
          filtr,
          img: getComputedStyle(img).filter,
          figure: getComputedStyle(fig).filter,
          frame: getComputedStyle(frame).filter,
          coat: getComputedStyle(frame, '::after').filter,
          photo: getComputedStyle(photo).filter,
          moving,
        };
      }),
    );
  const rest = await read();
  expect(new Set(rest.map((p) => p.filtr))).toEqual(new Set(Object.keys(FILTERS)));
  for (const p of rest) {
    expect(p.img, p.filtr).toBe(FILTERS[p.filtr]);
    expect([p.figure, p.frame, p.coat, p.photo], `${p.filtr}: on the picture only`).toEqual([
      'none',
      'none',
      'none',
      'none',
    ]);
    expect(p.moving, `${p.filtr}: no transition of the filter`).toEqual([]);
  }
  // a linked print grows on hover; its picture keeps the very same filter
  const linked = page.locator('#classic .m-instax--classic.is-link:has(.m__photo--cb)').first();
  await linked.scrollIntoViewIfNeeded();
  await linked.locator('.m__link').hover();
  await page.waitForTimeout(300);
  expect(await linked.locator('img').evaluate((img) => getComputedStyle(img).filter)).toBe(
    FILTERS.cb,
  );
});
