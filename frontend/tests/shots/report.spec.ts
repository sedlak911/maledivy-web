import { routes } from '../../src/lib/routes';
import { expect, test, type Page } from './base';
import { camp } from './site-fixtures';

/**
 * A page whose script fails tells the site's own server (scripts/report.ts, code review Z96): the
 * first error only, and nothing about the visitor. What nginx does with it is in
 * docs/ops/observability.md and tools/nginx-conf.test.ts.
 */
async function reports(page: Page) {
  const told: { method: string; query: Record<string, string>; cookie?: string }[] = [];
  await page.route('**/_chyba?*', async (route) => {
    const request = route.request();
    told.push({
      method: request.method(),
      query: Object.fromEntries(new URL(request.url()).searchParams),
      cookie: request.headers()['cookie'],
    });
    await route.fulfill({ status: 204 });
  });
  return told;
}

test('a script that fails is told once: what, where and on which page, not who', async ({
  page,
}) => {
  const told = await reports(page);
  await page.addInitScript(() => {
    const real = Document.prototype.querySelectorAll;
    Document.prototype.querySelectorAll = function (this: Document, selector: string) {
      if (selector.includes('packing__thing')) throw new Error('broken by the test');
      return real.call(this, selector);
    } as typeof real;
  });
  await page.goto(`${routes.packing}?utm_source=dopis#nahore`);
  await expect.poll(() => told.length).toBe(1);
  const [{ method, query, cookie }] = told as [(typeof told)[number]];
  expect({ method, cookie }).toEqual({ method: 'POST', cookie: undefined });
  expect(query.s).toMatch(/^[^/]+\.js:\d+$/);
  expect(query).toEqual({
    m: 'initPacking failed: Error: broken by the test',
    s: query.s,
    p: routes.packing,
  });
  // the page stands without its script, and a second error is one too many
  await expect(page.locator('main h1')).toBeVisible();
  await page.evaluate(() => void Promise.reject(new Error('another')));
  await page.waitForTimeout(300);
  expect(told).toHaveLength(1);
});

test('a page that works tells nothing', async ({ page }) => {
  const told = await reports(page);
  for (const path of [
    routes.home,
    routes.packing,
    routes.coconuts,
    routes.year(camp.rok),
    routes.mode('tabor-2026', 'kino'),
  ]) {
    await page.goto(path, { waitUntil: 'load' });
    await page.waitForTimeout(400);
  }
  expect(told).toEqual([]);
});
