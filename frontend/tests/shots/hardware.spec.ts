import { expect, type Page, test } from '@playwright/test';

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
      printColor: getComputedStyle(prints[0]).backgroundColor,
    };
  });
  expect(s.washiOpacity).toBe('0.7');
  expect(s.plainOpacity, 'plain tape does not change').toBe('0.55');
  expect(s.washiColor).not.toBe(s.plainColor);
  expect(s.masks.length).toBeGreaterThanOrEqual(3);
  for (const mask of s.masks) expect(mask).not.toBe('none');
  expect(new Set(s.masks).size, 'dots, stripes, waves').toBe(3);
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

test('the clip is steel or PVC and its inner loop stops at the paper edge', async ({ page }) => {
  await open(page);
  const s = await page.evaluate(() => {
    const steel = document.querySelector('#clips .hw-clip--steel')!;
    const pvc = document.querySelector('#clips .hw-clip:not(.hw-clip--steel)')!;
    const rect = steel.querySelector('clipPath rect')!;
    return {
      steelBody: getComputedStyle(steel.querySelector('.hw-clip__body')!).stroke,
      pvcBody: getComputedStyle(pvc.querySelector('.hw-clip__body')!).stroke,
      bodyWidth: getComputedStyle(steel.querySelector('.hw-clip__body')!).strokeWidth,
      glossWidth: getComputedStyle(steel.querySelector('.hw-clip__gloss')!).strokeWidth,
      inner: getComputedStyle(steel.querySelector('.hw-clip__inner')!).clipPath,
      rectBottom: rect.getAttribute('height'),
      filter: getComputedStyle(steel).filter,
    };
  });
  expect(s.steelBody, 'metal-steel').toBe('rgb(168, 161, 150)');
  expect(s.pvcBody).not.toBe(s.steelBody);
  expect(s.bodyWidth).toBe('1.6px');
  expect(s.glossWidth).toBe('0.5px');
  expect(s.inner).toContain('url(');
  expect(s.rectBottom, 'the paper edge lies at y 12').toBe('12');
  expect(s.filter, 'lift 1').toContain('drop-shadow');
});
