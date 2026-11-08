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

    expect(missing, 'missing assets').toEqual([]);
    expect(errors, 'console errors').toEqual([]);
  });
}
