import { expect, test, type ConsoleMessage, type Response } from '@playwright/test';
import { labPages } from '../../src/lab/index';

/**
 * One full-page screenshot per lab page per viewport into lab-shots/, and a hard failure on any
 * console error or 404 — a missing mask or texture renders an invisible element, not an error.
 */
for (const page of Object.keys(labPages)) {
  test(`lab/${page} renders without console errors or missing assets`, async ({
    page: browser,
  }, testInfo) => {
    const errors: string[] = [];
    const missing: string[] = [];
    browser.on('console', (msg: ConsoleMessage) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    browser.on('response', (res: Response) => {
      if (res.status() >= 400) missing.push(`${res.status()} ${res.url()}`);
    });

    await browser.goto(`/lab/${page}`, { waitUntil: 'networkidle' });
    await browser.evaluate(() => document.fonts.ready);
    await browser.waitForTimeout(250);

    await browser.screenshot({
      path: `lab-shots/${page}-${testInfo.project.name}.png`,
      fullPage: true,
    });

    // one crop per section so a reviewer can judge detail at device resolution
    const sections = browser.locator('section[id]');
    for (let i = 0; i < (await sections.count()); i++) {
      const section = sections.nth(i);
      const id = await section.getAttribute('id');
      await section.screenshot({
        path: `lab-shots/sections/${page}-${id}-${testInfo.project.name}.png`,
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
      outerPaperShadow: read('.lab-nested-outer > .m__lift > .m__paper').boxShadow,
      innerPaperShadow: read('.lab-nested-inner > .m__lift > .m__paper').boxShadow,
      innerLiftFilter: read('.lab-nested-inner > .m__lift').filter,
      innerGrain: read('.lab-nested-inner > .m__lift > .m__paper', '::before').backgroundImage,
    };
  });
  await expect(outer).toBeVisible();
  expect(styles.innerPaperShadow, 'inner sheet uses its own lift').not.toBe(
    styles.outerPaperShadow,
  );
  expect(styles.innerLiftFilter, 'inner lift wrapper carries no inherited drop-shadow').toBe(
    'none',
  );
  expect(styles.innerGrain, 'inner paper uses paper grain, not cardboard').toContain('grain-1024');
});

/** Cascade layers must be declared before any component CSS, or base `a { color }` wins. */
test('404 button keeps its own ink over the base link colour', async ({ page }, testInfo) => {
  await page.goto('/404.html', { waitUntil: 'networkidle' });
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
