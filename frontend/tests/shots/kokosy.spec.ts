import { expect, test, type Page } from './base';
import { content, cs, open, plain } from './site-fixtures';
import { MORSE } from '../../src/lib/morse';
import { routes } from '../../src/lib/routes';

/**
 * /kokosy/ (ADR 0050): the camp's ten tests, their training at home and the two ciphers. The page is
 * whole without a script; with it the ticks stay in the browser and a child's own message is written
 * in both ciphers, played and blinked with the torch.
 */
const data = content('kokosy').main as {
  kokosy: { id: string; nazev: string; trenink?: string }[];
  uzly: { nazev: string; kroky: string[] }[];
};
const t = cs.kokosy;
const PATH = routes.coconuts;

/** what each letter shows: its signs as `.` and `-`, and the letter itself */
const written = (page: Page) =>
  page.locator('[data-cipher-out] > li').evaluateAll((rows) =>
    rows.map((row) => ({
      code: [...row.querySelectorAll('i')]
        .map((sign) => (sign.classList.contains('dash') ? '-' : '.'))
        .join(''),
      letter: row.querySelector('b')?.textContent ?? ' ',
    })),
  );

test.describe('the ten coconuts', () => {
  test('ten nuts with a box each, and the way to what can be trained', async ({ page }) => {
    await open(page, PATH);
    await expect(page.locator('main h1')).toHaveText(t.nazev);
    const nuts = page.locator('.nut');
    await expect(nuts).toHaveCount(10);
    for (const { nazev, trenink } of data.kokosy) {
      const box = page.getByRole('checkbox', { name: `${t.umim} ${nazev}` });
      await expect(box).toBeVisible();
      if (!trenink) continue;
      const link = page.getByRole('link', { name: `${t.trenovat} ${nazev}` });
      await expect(link).toHaveAttribute('href', `#${trenink}`);
      await expect(page.locator(`#${trenink} h2`)).toHaveText(nazev);
    }
  });

  test('a ticked nut is cracked open and stays so after a reload', async ({ page }) => {
    await open(page, PATH);
    const state = page.locator('[data-nuts-state]');
    await expect(state).toHaveText('Umíš 0 z 10');
    const nut = page.locator('.nut').filter({ hasText: 'Kokos uzlů' });
    const flesh = nut.locator('.nut__open');
    await expect(flesh).toHaveCSS('opacity', '0');
    await nut.getByRole('checkbox').check();
    await expect(flesh).toHaveCSS('opacity', '1');
    await expect(state).toHaveText('Umíš 1 z 10');
    await page.reload();
    await expect(nut.getByRole('checkbox')).toBeChecked();
    await expect(state).toHaveText('Umíš 1 z 10');
    for (const box of await page.getByRole('checkbox').all()) await box.check();
    await expect(state).toHaveText(t.hotovo);
    await page.getByRole('button', { name: t.znovu }).click();
    await expect(state).toHaveText('Umíš 0 z 10');
    await expect(page.locator('.nut input:checked')).toHaveCount(0);
  });
});

test.describe('the ciphers', () => {
  test('a message of one’s own stands in both of them', async ({ page }) => {
    await open(page, PATH);
    const input = page.getByLabel(t.sifra);
    await expect(input).toHaveValue(t.vzor);
    await input.fill('Chata čeká!');
    expect(await written(page)).toEqual([
      { code: MORSE.CH, letter: 'CH' },
      { code: MORSE.A, letter: 'A' },
      { code: MORSE.T, letter: 'T' },
      { code: MORSE.A, letter: 'A' },
      { code: '', letter: ' ' },
      { code: MORSE.C, letter: 'C' },
      { code: MORSE.E, letter: 'E' },
      { code: MORSE.K, letter: 'K' },
      { code: MORSE.A, letter: 'A' },
    ]);
    // the cross: CH is the third letter of its cell, A the first
    const dots = page.locator('[data-cipher-out] circle');
    await expect(dots.nth(0)).toHaveAttribute('cx', '23');
    await expect(dots.nth(1)).toHaveAttribute('cx', '7');
    // nothing to play, nothing to press
    await input.fill('123');
    await expect(page.locator('[data-cipher-out] > li')).toHaveCount(0);
    const button = page.getByRole('button', { name: t.prehrat });
    await expect(button).toBeDisabled();
    // and it looks so: pale, and it stays on the paper under a pointer
    await expect(button).toHaveCSS('opacity', '0.55');
    await button.hover({ force: true });
    await expect(button).toHaveCSS('translate', /^(?:none|0px)$/);
  });

  test('playing goes sign by sign with the light of the torch, and ends by itself', async ({
    page,
  }) => {
    await open(page, PATH);
    await page.getByLabel(t.sifra).fill('et');
    const lamp = page.locator('.lamp');
    const sounding = page.locator('[data-cipher-out] i[data-on]');
    await expect(lamp).not.toHaveAttribute('data-lit');
    await page.evaluate(() => {
      const seen: string[] = [];
      Object.assign(window, { seen });
      const lamp = document.querySelector('.lamp')!;
      new MutationObserver(() => seen.push(lamp.hasAttribute('data-lit') ? 'on' : 'off')).observe(
        lamp,
        { attributes: true, attributeFilter: ['data-lit'] },
      );
    });
    await page.getByRole('button', { name: t.prehrat }).click();
    await expect(sounding).toHaveCount(1);
    await expect(page.getByRole('button', { name: t.zastavit })).toBeVisible();
    // E is one dot, T one dash: twice on, twice off
    await expect(page.getByRole('button', { name: t.prehrat })).toBeVisible({ timeout: 10_000 });
    await expect(sounding).toHaveCount(0);
    expect(await page.evaluate(() => (window as unknown as { seen: string[] }).seen)).toEqual([
      'on',
      'off',
      'on',
      'off',
    ]);
  });

  test('the button stops it, and so does another message', async ({ page }) => {
    await open(page, PATH);
    const input = page.getByLabel(t.sifra);
    const sounding = page.locator('[data-cipher-out] i[data-on]');
    for (const stop of [
      () => page.getByRole('button', { name: t.zastavit }).click(),
      () => input.fill('ahoj ahoj'),
    ]) {
      await input.fill('ooo ooo');
      await page.getByRole('button', { name: t.prehrat }).click();
      await expect(sounding).toHaveCount(1);
      await stop();
      await expect(sounding).toHaveCount(0);
      await expect(page.locator('.lamp')).not.toHaveAttribute('data-lit');
      await expect(page.getByRole('button', { name: t.prehrat })).toBeVisible();
    }
  });

  test('with motion turned off nothing blinks, the signs still go by', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, PATH);
    await page.getByRole('button', { name: t.prehrat }).click();
    await expect(page.locator('[data-cipher-out] i[data-on]')).toHaveCount(1);
    await expect(page.locator('.lamp')).not.toHaveAttribute('data-lit');
  });
});

test.describe('without a script', () => {
  test.use({ javaScriptEnabled: false });

  test('the page is whole: the example, the book of letters, every step', async ({ page }) => {
    await page.goto(PATH);
    await expect(page.locator('[data-cipher-example]')).toBeVisible();
    await expect(
      page.locator('[data-cipher-field], [data-cipher-play], [data-nuts-bar]'),
    ).toHaveCount(3);
    for (const part of ['field', 'play'])
      await expect(page.locator(`[data-cipher-${part}]`)).toBeHidden();
    await expect(page.locator('[data-nuts-bar]')).toBeHidden();
    // and what no script will show takes no room
    for (const part of ['[data-nuts-bar]', '[data-cipher-field]', '[data-cipher-play]'])
      expect(await page.locator(part).evaluate((el) => el.getClientRects().length), part).toBe(0);
    await page.goto(routes.packing);
    const bar = page.locator('[data-packing-bar]');
    expect(await bar.evaluate((el) => el.getClientRects().length), 'the packing bar').toBe(0);
    await page.goto(PATH);
    await expect(page.locator('.morse-book li')).toHaveCount(27);
    const steps = data.uzly.flatMap(({ kroky }) => kroky);
    await expect(page.locator('.knots__steps li')).toHaveCount(steps.length);
    expect((await page.locator('.knots__steps .body').allTextContents()).map(plain)).toEqual(steps);
  });
});

// on a slow line the script comes seconds after the words: the packing list jumped 205 px down under
// the reader's thumb, 0.066 of layout shift (make perf, 2026-12-26)
for (const [path, bar, below] of [
  [routes.packing, '[data-packing-bar]', '.packing__piles'],
  [PATH, '[data-nuts-bar]', '.nuts__row'],
  [PATH, '[data-cipher-field]', '.cipher__letters'],
  [PATH, '[data-cipher-play]', '.cipher__books'],
] as const) {
  test(`nothing moves when the script of the page comes: ${path} ${below}`, async ({ page }) => {
    const top = () =>
      page.locator(below).evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    const scripts = '**/_astro/*.js';
    await page.route(scripts, (route) =>
      route.fulfill({ contentType: 'text/javascript', body: '' }),
    );
    await open(page, path);
    await expect(page.locator(bar)).toBeHidden();
    const before = await top();
    await page.unroute(scripts);
    await open(page, path);
    await expect(page.locator(bar)).toBeVisible();
    expect(Math.abs((await top()) - before)).toBeLessThanOrEqual(1);
  });
}

test('nothing sticks out and nothing lies over its neighbour at any width', async ({ page }) => {
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await open(page, PATH);
    await page.getByLabel(t.sifra).fill('Schází nám chléb a čaj');
    const out = await page.evaluate(() => {
      const right = document.querySelector('.sheet')!.getBoundingClientRect().right;
      const wide = [...document.querySelectorAll('.sheet .m-paper--sheet, .sheet .motif')]
        .filter((el) => !el.closest('.page-head') && el.getBoundingClientRect().right > right)
        .map((el) => el.className);
      // the words of the code book keep clear of its signs
      const rows = [...document.querySelectorAll('.morse-book li')].filter((row) => {
        const signs = row.querySelector('.signs')!.getBoundingClientRect();
        const word = row.querySelector('.morse-book__word')!.getBoundingClientRect();
        return signs.right > word.left;
      });
      return { wide, rows: rows.map((row) => row.textContent), page: document.body.scrollWidth };
    });
    expect(out, `at ${width}`).toEqual({ wide: [], rows: [], page: width });
  }
});
