import type { Page } from '@playwright/test';
import { expect, test } from './base';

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
    // and the visitor can see that, and has the way to start them again
    await expect(page.locator('.hero__motion button')).toHaveText('Spustit animace');
  });

  test("the visitor's choice wins", async ({ page }) => {
    await weakBrowser(page, '0');
    await page.goto('/');
    await expect(page.locator('.hero__motion button')).toHaveText('Zastavit animace');
    await expect(html(page)).not.toHaveAttribute('data-motion', 'paused');
    await expect(html(page)).not.toHaveAttribute('data-motion-auto', /.*/);
  });

  test('starting them again is remembered, and stops the guessing', async ({ page }) => {
    await weakBrowser(page);
    await page.goto('/');
    await page.locator('.hero__motion button').click();
    await expect(html(page)).not.toHaveAttribute('data-motion', 'paused');
    await expect(html(page)).not.toHaveAttribute('data-motion-auto', /.*/);
    await page.reload();
    await expect(page.locator('.hero__motion button')).toHaveText('Zastavit animace');
    await expect(html(page)).not.toHaveAttribute('data-motion', 'paused');
  });

  test('keeps the fade and drops the parallax', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await weakBrowser(page);
    await page.goto('/');
    await page.evaluate(() => window.scrollTo({ top: 600, behavior: 'instant' }));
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
});

test.describe('a strong browser', () => {
  test('runs the loops', async ({ page }) => {
    await page.goto('/');
    await expect(html(page)).not.toHaveAttribute('data-motion', 'paused');
  });
});
