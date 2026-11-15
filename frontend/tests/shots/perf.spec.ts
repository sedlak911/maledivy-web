import type { Page } from '@playwright/test';
import { expect, test } from './base';
import { choose, openSettings } from './helpers';

/** a browser that says it is weak, and has not been told anything by the visitor */
const weakBrowser = (page: Page, choice: string | null = null) =>
  page.addInitScript((stored) => {
    Object.defineProperty(Navigator.prototype, 'deviceMemory', { get: () => 1 });
    Object.defineProperty(Navigator.prototype, 'hardwareConcurrency', { get: () => 2 });
    if (sessionStorage.getItem('choice-set')) return;
    sessionStorage.setItem('choice-set', '1');
    if (stored === null) localStorage.removeItem('motion-paused');
    else localStorage.setItem('motion-paused', stored);
  }, choice);

const html = (page: Page) => page.locator('html');

test.describe('a weak browser', () => {
  test('a weak browser stops the loops by itself', async ({ page }) => {
    await weakBrowser(page);
    await page.goto('/');
    await expect(html(page)).toHaveAttribute('data-motion', 'paused');
    await expect(html(page)).toHaveAttribute('data-motion-auto', /.*/);
    // nothing of it is remembered as the visitor's own choice
    expect(await page.evaluate(() => localStorage.getItem('motion-paused'))).toBeNull();
    // and the visitor can see that in the settings, and has the way to start them again
    const form = await openSettings(page);
    await expect(form.getByRole('radio', { name: 'Vypnuté' })).toBeChecked();
  });

  test('with ?debug the page notes why the loops stopped', async ({ page }) => {
    const seen: string[] = [];
    page.on('console', (message) => seen.push(message.text()));
    await weakBrowser(page);
    await page.goto('/?debug');
    await expect(html(page)).toHaveAttribute('data-motion-auto', /.*/);
    await expect
      .poll(() =>
        seen.some((text) => text.startsWith('[maledivy:motion] paused: the browser says')),
      )
      .toBe(true);
  });

  test('a weak browser builds the hero timeline once, without the parallax', async ({ page }) => {
    const seen: string[] = [];
    page.on('console', (message) => seen.push(message.text()));
    await weakBrowser(page);
    await page.goto('/?debug');
    await expect(html(page)).toHaveAttribute('data-motion-auto', /.*/);
    await page.waitForLoadState('networkidle');
    const built = seen.filter((text) => text.startsWith('[maledivy:hero] timeline built'));
    expect(built).toHaveLength(1);
    expect(built[0]).toMatch(/without the parallax$/);
  });

  test("the visitor's choice wins", async ({ page }) => {
    await weakBrowser(page, '0');
    await page.goto('/');
    await expect(html(page)).not.toHaveAttribute('data-motion', 'paused');
    await expect(html(page)).not.toHaveAttribute('data-motion-auto', /.*/);
    const form = await openSettings(page);
    await expect(form.getByRole('radio', { name: 'Zapnuté' })).toBeChecked();
  });

  test('starting them again is remembered, and stops the guessing', async ({ page }) => {
    await weakBrowser(page);
    await page.goto('/');
    await expect(html(page)).toHaveAttribute('data-motion-auto', /.*/);
    await choose(await openSettings(page), 'Zapnuté');
    await expect(html(page)).not.toHaveAttribute('data-motion', 'paused');
    await expect(html(page)).not.toHaveAttribute('data-motion-auto', /.*/);
    expect(await page.evaluate(() => localStorage.getItem('motion-paused'))).toBe('0');
    await page.reload();
    await expect(html(page)).not.toHaveAttribute('data-motion', 'paused');
    await expect(html(page)).not.toHaveAttribute('data-motion-auto', /.*/);
    const form = await openSettings(page);
    await expect(form.getByRole('radio', { name: 'Zapnuté' })).toBeChecked();
  });

  test('keeps the fade and drops the parallax', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await weakBrowser(page);
    await page.goto('/');
    // the front fades in the last steps of the track (review P34)
    await page.evaluate(() => {
      const first = document.querySelector('.first-screen')!;
      const end =
        first.getBoundingClientRect().bottom +
        window.scrollY +
        parseFloat(getComputedStyle(first).marginBlockEnd);
      window.scrollTo({ top: Math.round(end * 0.95), behavior: 'instant' });
    });
    await expect
      .poll(() =>
        page.evaluate(
          () => +getComputedStyle(document.querySelector('.hero-group--front')!).opacity,
        ),
      )
      .toBeLessThan(0.9);
    const palm = await page.evaluate(
      () => getComputedStyle(document.querySelector('.hero-palm--left')!).transform,
    );
    expect(['none', 'matrix(1, 0, 0, 1, 0, 0)']).toContain(palm);
  });

  // code review K9: the timeline built without the parallax is built again with it
  test('turning the animations on after an automatic pause brings the parallax back without a reload', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await weakBrowser(page);
    await page.goto('/');
    await expect(html(page)).toHaveAttribute('data-motion-auto', /.*/);
    await choose(await openSettings(page), 'Zapnuté');
    await expect(html(page)).not.toHaveAttribute('data-motion-auto', /.*/);
    await page.keyboard.press('Escape');
    // half way down the track the palms have swung well out of the window
    await page.evaluate(() => {
      const first = document.querySelector('.first-screen')!;
      const end =
        first.getBoundingClientRect().bottom +
        window.scrollY +
        parseFloat(getComputedStyle(first).marginBlockEnd);
      window.scrollTo({ top: Math.round(end * 0.5), behavior: 'instant' });
    });
    await expect
      .poll(() =>
        page.evaluate(
          () => getComputedStyle(document.querySelector('.hero-palm--left')!).transform,
        ),
      )
      .not.toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
  });
});

test.describe('frames that come too slowly', () => {
  test.use({ fixedClock: false });

  test('stop the loops and the parallax while the page is already running', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.addInitScript(() => {
      localStorage.removeItem('motion-paused');
      const frame = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = (callback) => {
        window.setTimeout(() => frame(callback), 50);
        return 0;
      };
    });
    await page.goto('/');
    await expect(html(page)).not.toHaveAttribute('data-motion-auto', /.*/);
    await expect(html(page)).toHaveAttribute('data-motion-auto', /.*/, { timeout: 15_000 });
    await expect(html(page)).toHaveAttribute('data-motion', 'paused');
    expect(await page.evaluate(() => localStorage.getItem('motion-paused'))).toBeNull();
    // what the frames measured stays, so a slow page can be told from a paused one (code review K1)
    expect(Number(await html(page).getAttribute('data-frame-ms'))).toBeGreaterThan(40);

    // the timeline was built again: the fade still follows the page, the layers stand still
    // the front fades in the last steps of the track (review P34)
    await page.evaluate(() => {
      const first = document.querySelector('.first-screen')!;
      const end =
        first.getBoundingClientRect().bottom +
        window.scrollY +
        parseFloat(getComputedStyle(first).marginBlockEnd);
      window.scrollTo({ top: Math.round(end * 0.95), behavior: 'instant' });
    });
    await expect
      .poll(() =>
        page.evaluate(
          () => +getComputedStyle(document.querySelector('.hero-group--front')!).opacity,
        ),
      )
      .toBeLessThan(0.9);
    const palm = await page.evaluate(
      () => getComputedStyle(document.querySelector('.hero-palm--left')!).transform,
    );
    expect(['none', 'matrix(1, 0, 0, 1, 0, 0)']).toContain(palm);

    // and the end of the track is still the end of the track
    await page.evaluate(() => window.scrollTo({ top: 2500, behavior: 'instant' }));
    await expect.poll(() => page.locator('.first-screen').getAttribute('data-hero-done')).toBe('');
  });
});

test.describe('a strong browser', () => {
  test('runs the loops', async ({ page }) => {
    await page.goto('/');
    await expect(html(page)).not.toHaveAttribute('data-motion', 'paused');
  });
});
