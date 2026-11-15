import { expect, test } from './base';
import { stopClock } from './helpers';

test.use({ fixedClock: false });

test('stopClock keeps the record of how the page was reached', async ({ page }) => {
  await stopClock(page);
  await page.goto('/kontakty/');
  expect(await page.evaluate(() => performance.getEntriesByType('navigation').length)).toBe(1);
});
