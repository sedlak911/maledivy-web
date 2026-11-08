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
