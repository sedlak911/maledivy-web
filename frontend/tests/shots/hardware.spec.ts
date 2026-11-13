import { expect, type Page, test } from './base';
import { cookieNoteClosed } from './helpers';
import { labPages } from '../../src/lab/index';

/**
 * What one section holds: figures with a real fastener plus hardware lying on its own. Plain tape
 * and washi are one kind ("tape"), spec § 4.4.
 */
function hardwareBudget(section: Element) {
  const perKind: Record<string, number> = {};
  const count = (kind: string) => {
    perKind[kind] = (perKind[kind] ?? 0) + 1;
  };
  for (const el of section.querySelectorAll('.m[class*="fastener-"]')) {
    const name = [...el.classList]
      .find((c) => c.startsWith('fastener-'))!
      .slice('fastener-'.length);
    if (name !== 'none') count(name === 'washi' ? 'tape' : name);
  }
  for (const el of section.querySelectorAll('.hw')) {
    if (el.closest('.m[class*="fastener-"]')) continue;
    count([...el.classList].find((c) => c.startsWith('hw-'))!.slice('hw-'.length));
  }
  return {
    kinds: Object.keys(perKind).sort(),
    pieces: Object.values(perKind).reduce((a, b) => a + b, 0),
    perKind,
  };
}

type Budget = ReturnType<typeof hardwareBudget>;

const budgetOf = (page: Page, selector: string) =>
  page.evaluate(
    `(${hardwareBudget.toString()})(document.querySelector(${JSON.stringify(selector)}))`,
  ) as Promise<Budget>;

/** Spec § 4.4: the non-paper things on the table. */
async function open(page: Page) {
  await page.goto('/lab/hardware', { waitUntil: 'networkidle' });
}

test('washi is a stronger tape: group α .7, tone mixed into the rice paper, printed', async ({
  page,
}) => {
  await open(page);
  const s = await page.evaluate(() => {
    const washi = document.querySelector('#washi .m__fastener--washi > .m__tape')!;
    const plain = document.querySelector(
      '#washi .m__fastener--tape:not(.m__fastener--washi) > .m__tape',
    )!;
    const prints = [...document.querySelectorAll('#washi .m__tape-print')];
    return {
      washiOpacity: getComputedStyle(washi).opacity,
      plainOpacity: getComputedStyle(plain).opacity,
      washiColor: getComputedStyle(washi).backgroundColor,
      plainColor: getComputedStyle(plain).backgroundColor,
      masks: prints.map((p) => getComputedStyle(p).maskImage),
      tones: prints.map((p) => getComputedStyle(p.parentElement!).backgroundColor),
      printColor: getComputedStyle(prints[0]).backgroundColor,
    };
  });
  expect(s.washiOpacity).toBe('0.7');
  expect(s.plainOpacity, 'plain tape does not change').toBe('0.55');
  expect(s.washiColor).not.toBe(s.plainColor);
  expect(s.masks.length).toBeGreaterThanOrEqual(3);
  for (const mask of s.masks) expect(mask).not.toBe('none');
  expect(new Set(s.masks).size, 'a page has a couple of rolls').toBeGreaterThanOrEqual(2);
  expect(new Set(s.masks).size, 'each tone its own print').toBe(new Set(s.tones).size);
  expect(s.printColor, 'the print is a darker tone').not.toBe(s.washiColor);
});

test('the tent band follows the photo edge, not the tape', async ({ page }) => {
  await open(page);
  const tapes = await page.evaluate(() =>
    [...document.querySelectorAll('#washi .m__fastener--tape')].map((wrap) => {
      const figure = wrap.closest('.m')!;
      const tape = wrap.querySelector('.m__tape')!;
      const band = getComputedStyle(tape, '::after');
      return {
        tapeRotate: parseFloat(getComputedStyle(figure).getPropertyValue('--tape-rotate')),
        bandRotate: parseFloat(band.rotate),
        band: band.backgroundImage,
        own: getComputedStyle(tape).backgroundImage,
      };
    }),
  );
  expect(tapes.length).toBeGreaterThanOrEqual(4);
  for (const t of tapes) {
    expect(
      Math.abs(t.bandRotate + t.tapeRotate),
      'the band turns back by the tape rotation',
    ).toBeLessThan(0.1);
    expect(t.band).toMatch(/46%.*50%.*54%.*58%/);
    expect(t.own, 'the tape itself no longer carries the band').toBe('none');
  }
});

test('the pin head is a dome lit from the light, its shadow falls away from it', async ({
  page,
}) => {
  await open(page);
  const s = await page.evaluate(() => {
    const read = (figure: Element) => ({
      figureRotate: parseFloat(getComputedStyle(figure).rotate) || 0,
      head: getComputedStyle(figure.querySelector('.hw-pin__head')!),
      needle: parseFloat(getComputedStyle(figure.querySelector('.hw-pin__needle')!).rotate),
      shadow: getComputedStyle(figure.querySelector('.hw-pin__shadow')!).translate,
    });
    const tilted = read(document.querySelector('#pins .fastener-pin.tilt-md')!);
    return {
      width: tilted.head.width,
      height: tilted.head.height,
      image: tilted.head.backgroundImage,
      radius: tilted.head.borderTopLeftRadius,
      shadow: tilted.shadow,
      bearing: tilted.needle + tilted.figureRotate,
      filter: tilted.head.filter,
    };
  });
  expect(s.width).toBe('12px');
  expect(s.height).toBe('12px');
  expect(s.image.match(/radial-gradient/g)).toHaveLength(2);
  expect(s.radius).toBe('999px');
  expect(s.shadow, 'L × 10 px away from the light').toBe('5.5px 8.5px');
  expect(s.bearing, 'on screen the needle shadow keeps the light, whatever the tilt').toBeCloseTo(
    57.1,
    0,
  );
  expect(s.filter, 'painted, no filter').toBe('none');
});

test('hardware flips with the light', async ({ page }) => {
  await open(page);
  const s = await page.evaluate(() => {
    const pin = (root: string) => {
      const q = (sel: string) => getComputedStyle(document.querySelector(`${root} ${sel}`)!);
      return {
        head: q('.fastener-pin.tilt-none .hw-pin__head').backgroundImage,
        needle: parseFloat(q('.fastener-pin.tilt-none .hw-pin__needle').rotate),
        shadow: q('.fastener-pin.tilt-none .hw-pin__shadow').translate,
      };
    };
    const clip = (root: string) => {
      const q = (sel: string) => getComputedStyle(document.querySelector(`${root} ${sel}`)!);
      return { gloss: q('.hw-clip--steel .hw-clip__gloss').translate };
    };
    const peg = (root: string) => {
      const left = document.querySelector(`${root} .m__peg-gloss--left`)!;
      const right = document.querySelector(`${root} .m__peg-gloss--right`)!;
      return {
        left: +getComputedStyle(left).strokeOpacity,
        right: +getComputedStyle(right).strokeOpacity,
      };
    };
    return {
      dayPin: pin('#pins'),
      flipPin: pin('#flip-fasteners'),
      dayClip: clip('#clips'),
      flipClip: clip('#flip-fasteners'),
      dayPeg: peg('#pegs'),
      flipPeg: peg('#flip-peg'),
    };
  });
  const at = (image: string) => parseFloat(image.match(/at ([\d.]+)%/)![1]);
  const x = (translate: string) => parseFloat(translate);
  expect(at(s.dayPin.head), 'the highlight sits toward the light').toBeCloseTo(37.9, 0);
  expect(at(s.flipPin.head)).toBeCloseTo(62.1, 0);
  expect(s.dayPin.needle).toBeCloseTo(57.1, 0);
  expect(s.flipPin.needle, 'the needle shadow mirrors').toBeCloseTo(122.9, 0);
  expect(x(s.dayPin.shadow)).toBeGreaterThan(0);
  expect(x(s.flipPin.shadow)).toBeLessThan(0);
  expect(x(s.dayClip.gloss), 'the gloss sits toward the light').toBeLessThan(0);
  expect(x(s.flipClip.gloss)).toBeGreaterThan(0);
  expect(s.dayPeg.left, 'the peg shines on its lit edge').toBeGreaterThan(0);
  expect(s.dayPeg.right).toBe(0);
  expect(s.flipPeg.left).toBe(0);
  expect(s.flipPeg.right).toBeGreaterThan(0);
});

test('hardware is inert', async ({ page }) => {
  await open(page);
  const s = await page.evaluate(() =>
    [...document.querySelectorAll('.hw, .m__fastener')].map((el) => {
      const c = getComputedStyle(el);
      return {
        pointer: c.pointerEvents,
        transition: c.transitionDuration,
        animation: c.animationName,
      };
    }),
  );
  expect(s.length).toBeGreaterThan(5);
  for (const piece of s) {
    expect(piece.pointer).toBe('none');
    expect(piece.transition).toBe('0s');
    expect(piece.animation).toBe('none');
  }
  const figure = page.locator('#pins .fastener-pin').first();
  const pin = figure.locator('.hw');
  await figure.scrollIntoViewIfNeeded();
  const before = await pin.boundingBox();
  await figure.hover();
  await page.waitForTimeout(100);
  expect(await pin.boundingBox(), 'on hover the pin stays where it is').toEqual(before);
});

test('a pin never covers the photo, even on a 140 px print', async ({ page }) => {
  await open(page);
  const overlap = await page
    .locator('#pins .fastener-pin')
    .first()
    .evaluate((el) => {
      (el as HTMLElement).style.inlineSize = '140px';
      (el as HTMLElement).style.rotate = '0deg';
      const head = el.querySelector('.hw-pin__head')!.getBoundingClientRect();
      const photo = el.querySelector('.m__photo')!.getBoundingClientRect();
      return head.bottom - photo.top;
    });
  expect(overlap).toBeLessThanOrEqual(2);
});

test('the clip is steel or PVC, one wire, gripping the paper edge', async ({ page }) => {
  await open(page);
  const s = await page.evaluate(() => {
    const steel = document.querySelector('#clips .hw-clip--steel')!;
    const pvc = document.querySelector('#clips .hw-clip:not(.hw-clip--steel)')!;
    return {
      steelBody: getComputedStyle(steel.querySelector('.hw-clip__body')!).stroke,
      pvcBody: getComputedStyle(pvc.querySelector('.hw-clip__body')!).stroke,
      bodyWidth: getComputedStyle(steel.querySelector('.hw-clip__body')!).strokeWidth,
      glossWidth: getComputedStyle(steel.querySelector('.hw-clip__gloss')!).strokeWidth,
      filter: getComputedStyle(steel).filter,
    };
  });
  expect(s.steelBody, 'metal-steel').toBe('rgb(168, 161, 150)');
  expect(s.pvcBody).not.toBe(s.steelBody);
  expect(s.bodyWidth).toBe('1.6px');
  expect(s.glossWidth).toBe('0.5px');
  expect(s.filter, 'lift 1').toContain('drop-shadow');
});

test('a clip on a sheet lies outside its scissor cut, so the loop above the edge shows', async ({
  page,
}) => {
  await open(page);
  const s = await page.evaluate(() => {
    const clip = document.querySelector('#clips .m-paper .hw-clip')!;
    const sheet = clip.closest('.m-paper')!;
    return {
      insideCut: clip.closest('.m__paper') !== null,
      above:
        sheet.querySelector('.m__paper')!.getBoundingClientRect().top -
        clip.getBoundingClientRect().top,
    };
  });
  expect(s.insideCut).toBe(false);
  expect(s.above, 'the loop stands 12 px above the edge').toBeGreaterThan(10);
});

test('standalone hardware stays out of the text flow, whatever order the CSS loads in', async ({
  page,
}) => {
  await open(page);
  await page.addStyleTag({
    content: '@layer components { .m__paper > * { position: relative; } }',
  });
  const position = await page
    .locator('#pins .m-paper .hw-pin')
    .evaluate((el) => getComputedStyle(el).position);
  expect(position).toBe('absolute');
});

test('the needle shadow ends in the head shadow, the highlight is round', async ({ page }) => {
  await open(page);
  const s = await page.evaluate(() => {
    const figure = document.querySelector('#pins .fastener-pin.tilt-none')!;
    return {
      needle: getComputedStyle(figure.querySelector('.hw-pin__needle')!).width,
      head: getComputedStyle(figure.querySelector('.hw-pin__head')!).backgroundImage,
    };
  });
  expect(s.needle).toBe('10px');
  expect(s.head).toMatch(/1\.5px at/);
});

test('washi prints are crisp and do not stitch the tent band', async ({ page }) => {
  await open(page);
  const s = await page.evaluate(() => {
    const css = (print: string) => {
      const el = document.createElement('span');
      el.className = `m__tape-print m__tape-print--${print}`;
      document.querySelector('#washi .m__tape')!.append(el);
      return getComputedStyle(el);
    };
    return {
      dotsSize: css('dots').maskSize,
      dotsPosition: css('dots').maskPosition,
      wavesPosition: css('waves').maskPosition,
      stripes: css('stripes').maskImage,
    };
  });
  expect(s.dotsSize).toBe('8px 8px');
  expect(s.dotsPosition, 'no row of dots on the band').toContain('calc(50% + 4px)');
  expect(s.wavesPosition, 'cut symmetrically').toContain('50%');
  expect(s.stripes, 'soft stops, no stair steps').toContain('1.7px');
});

test('the counter itself rejects too much hardware', async ({ page }) => {
  const figure = (kind: string) => `<figure class="m fastener-${kind}"></figure>`;
  await page.setContent(
    `<section id="a">${figure('tape')}${figure('washi')}${figure('pin')}<span class="hw hw-clip"></span>${figure('none')}</section>
     <section id="b">${figure('peg').repeat(7)}</section>
     <section id="c"><figure class="m fastener-pin"><span class="hw hw-pin"></span></figure></section>`,
  );
  const a = await budgetOf(page, '#a');
  expect(a.kinds, 'tape and washi are one kind, none is no kind').toEqual(['clip', 'pin', 'tape']);
  expect(a.pieces).toBe(4);
  expect((await budgetOf(page, '#b')).pieces).toBe(7);
  expect((await budgetOf(page, '#c')).pieces, 'a pin on a print is one piece').toBe(1);
});

for (const lab of Object.keys(labPages)) {
  test(`lab/${lab}: every section keeps to 2 kinds and 6 pieces, 4 pins, 3 clips, 12 px from controls`, async ({
    page,
  }) => {
    await page.goto(`/lab/${lab}`, { waitUntil: 'networkidle' });
    const ids = await page
      .locator('.lab__section')
      .evaluateAll((sections) => sections.map((s) => s.id));
    for (const id of ids) {
      const budget = await budgetOf(page, `#${id}`);
      expect(budget.kinds.length, `#${id}: ${budget.kinds}`).toBeLessThanOrEqual(2);
      expect(budget.pieces, `#${id}`).toBeLessThanOrEqual(6);
      expect(budget.perKind.pin ?? 0, `#${id}`).toBeLessThanOrEqual(4);
      expect(budget.perKind.clip ?? 0, `#${id}`).toBeLessThanOrEqual(3);
    }
    const nearest = await page.evaluate(() => {
      let min = Infinity;
      for (const section of document.querySelectorAll('.lab__section')) {
        const controls = [...section.querySelectorAll('a, button, input, select, textarea')];
        for (const piece of section.querySelectorAll('.hw, .m__fastener')) {
          const p = piece.getBoundingClientRect();
          for (const control of controls) {
            // the print's own link lies under its own fastener: not a foreign control
            if (control.matches('.m__link') && control.parentElement!.contains(piece)) continue;
            const c = control.getBoundingClientRect();
            const dx = Math.max(c.left - p.right, p.left - c.right, 0);
            const dy = Math.max(c.top - p.bottom, p.top - c.bottom, 0);
            min = Math.min(min, Math.hypot(dx, dy));
          }
        }
      }
      return min;
    });
    expect(nearest, 'hardware keeps 12 px from every control').toBeGreaterThanOrEqual(12);
  });
}

/**
 * The same budget on a real page, where nothing but the screen divides the hardware. The board's
 * filter puts other pieces side by side, so each of its views is a page of its own here.
 */
const SCREENS: {
  path: string;
  label: string;
  clock?: string;
  filter?: 'akce' | 'fotky' | 'clanek';
}[] = [
  { path: '/', label: '/' },
  { path: '/pro-rodice/', label: '/pro-rodice/' },
  // the block of camp days visible: the clock inside the lab's sample dates (12.-26. 7. 2027)
  {
    path: '/lab/behem-tabora/',
    label: '/lab/behem-tabora/ on a camp day',
    clock: '2027-07-15T10:00:00+02:00',
  },
  { path: '/aktuality/', label: '/aktuality/' },
  // an album of 48 photos: each spread keeps two strips of tape at most (lib/album.ts)
  { path: '/lab/album/', label: '/lab/album/' },
  { path: '/galerie/tabor-2026/', label: '/galerie/tabor-2026/' },
  // the shelf: boards and covers, and no hardware on them
  { path: '/galerie/', label: '/galerie/' },
  { path: '/lab/police/', label: '/lab/police/' },
  // the quick viewer of those 48 photos: prints glued on the sheet, no tape on any of them
  { path: '/lab/prohlizec/', label: '/lab/prohlizec/' },
  // the cinema: a hall of paper alone, nothing holds anything there
  { path: '/lab/kino/', label: '/lab/kino/' },
  { path: '/galerie/tabor-2026/kino/', label: '/galerie/tabor-2026/kino/' },
  ...(['akce', 'fotky', 'clanek'] as const).map((filter) => ({
    path: '/aktuality/',
    label: `/aktuality/ showing ${filter}`,
    filter,
  })),
];
for (const { path, label, clock, filter } of SCREENS) {
  test(`${label}: every screen keeps to 2 kinds, 6 pieces and 4 pins, 12 px from controls`, async ({
    page,
  }) => {
    // the cookie note is fixed to the window, not laid out on the page: the page passes under it
    // as it passes under the bar, and its button is no neighbour of a pin (it brings no hardware
    // of its own, the test below)
    await cookieNoteClosed(page);
    if (clock) await page.clock.setFixedTime(new Date(clock));
    await page.goto(path, { waitUntil: 'networkidle' });
    if (clock) await expect(page.locator('#behem-tabora')).toBeVisible();
    if (filter) {
      await page
        .locator('.board__tag')
        .filter({ has: page.locator(`input[value="${filter}"]`) })
        .click();
      await expect(page.locator(`.board__item[data-kind="${filter}"]`).first()).toBeVisible();
      await expect(page.locator(`.board__item:not([data-kind="${filter}"])`).first()).toBeHidden();
    }
    const s = await page.evaluate(() => {
      const pieces: { kind: string; top: number; bottom: number }[] = [];
      const add = (kind: string, el: Element) => {
        // a piece the filter has put away is on no screen
        if (el.getClientRects().length === 0) return;
        const r = el.getBoundingClientRect();
        pieces.push({ kind, top: r.top + scrollY, bottom: r.bottom + scrollY });
      };
      for (const el of document.querySelectorAll('.m[class*="fastener-"]')) {
        const name = [...el.classList]
          .find((c) => c.startsWith('fastener-'))!
          .slice('fastener-'.length);
        if (name !== 'none')
          add(name === 'washi' ? 'tape' : name, el.querySelector('.m__fastener') ?? el);
      }
      for (const el of document.querySelectorAll('.hw')) {
        if (!el.closest('.m[class*="fastener-"]'))
          add([...el.classList].find((c) => c.startsWith('hw-'))!.slice('hw-'.length), el);
      }
      // a fastener of its own, in a paper's hardware slot or beside a card: the paper tape of a
      // note, the tape of a quote. A print's fastener is counted with the print above
      for (const el of document.querySelectorAll('.m__fastener')) {
        if (el.closest('.m[class*="fastener-"]') || el.matches('.hw')) continue;
        const kind = [...el.classList]
          .find((c) => /^m__fastener--(tape|peg|pin|clip)$/.test(c))
          ?.slice('m__fastener--'.length);
        add(kind ?? 'unknown', el);
      }

      const over: string[] = [];
      for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 2) {
        const on = pieces.filter((p) => p.bottom > y && p.top < y + innerHeight);
        const kinds = new Set(on.map((p) => p.kind));
        const pins = on.filter((p) => p.kind === 'pin').length;
        if (on.length > 6 || kinds.size > 2 || pins > 4)
          over.push(`${y}: ${on.length} pieces of ${[...kinds].join(' ')}, ${pins} pins`);
      }

      let nearest = Infinity;
      const controls = [
        ...document.querySelectorAll('a, button, input, select, textarea, summary'),
      ];
      for (const piece of document.querySelectorAll('.hw, .m__fastener')) {
        const p = piece.getBoundingClientRect();
        if (!p.width) continue;
        for (const control of controls) {
          if (control.matches('.m__link') && control.parentElement!.contains(piece)) continue;
          const c = control.getBoundingClientRect();
          if (!c.width) continue;
          const dx = Math.max(c.left - p.right, p.left - c.right, 0);
          const dy = Math.max(c.top - p.bottom, p.top - c.bottom, 0);
          nearest = Math.min(nearest, Math.hypot(dx, dy));
        }
      }
      // hardware is never the sun's yellow (a tape's tone sits on the strip or on its group)
      const sun = [...document.querySelectorAll('.hw, .m__fastener')].filter((el) =>
        (
          el.closest('[style*="--tape-color"], [style*="--paper-sun"]')?.getAttribute('style') ?? ''
        ).includes('--paper-sun'),
      ).length;
      return { count: pieces.length, over, nearest, sun };
    });
    expect(s.over).toEqual([]);
    expect(s.sun, 'never sun').toBe(0);
    expect(s.nearest, 'hardware keeps 12 px from every control').toBeGreaterThanOrEqual(12);
  });
}

// plan 6A, Review Focus 4: the cookie note is a board, a label and a paper lamp, nothing that holds
test('the cookie note brings no hardware', async ({ page }) => {
  for (const path of ['/', '/kontakty/', '/galerie/tabor-2026/']) {
    await page.goto(path, { waitUntil: 'networkidle' });
    if (path === '/') await page.keyboard.press('Shift');
    const note = page.locator('.cookie-note');
    await expect(note, path).toBeVisible();
    const s = await budgetOf(page, '.cookie-note');
    expect(s.pieces, path).toBe(0);
    await expect(note.locator('.hw, .m__fastener, .m__tape'), path).toHaveCount(0);
  }
});

test('the desk composition reads as a desk, not a stationery shop', async ({ page }) => {
  await open(page);
  const budget = await budgetOf(page, '#composition');
  expect(budget.kinds, 'exactly two kinds').toEqual(['clip', 'tape']);
  const s = await page.evaluate(() => {
    const section = document.querySelector('#composition')!;
    return {
      prints: section.querySelectorAll('.m-instax').length,
      letters: section.querySelectorAll('.m-paper').length,
      controls: section.querySelectorAll('a, button').length,
      sun: [...section.querySelectorAll('.hw, .m__fastener, .m__tape')].filter((el) =>
        (el.closest('[style]')?.getAttribute('style') ?? '').includes('--paper-sun'),
      ).length,
    };
  });
  expect(s.prints).toBeGreaterThanOrEqual(2);
  expect(s.letters).toBeGreaterThanOrEqual(1);
  expect(s.controls, 'a control to keep clear of').toBeGreaterThanOrEqual(1);
  expect(s.sun, 'never sun').toBe(0);
});
