import { expect, type Page, test } from './base';

/**
 * ?debug shows the state of the page and copies it (code review K1). The panel lives on the
 * landing page and in the cinema only; a visit without ?debug fetches none of it, and it works
 * under the production CSP, which the test server sends.
 */
const PANEL = { name: 'Ladění stránky' };
const panel = (page: Page) => page.getByRole('complementary', PANEL);

/** the console errors of a page that are the CSP's */
function cspErrors(page: Page): string[] {
  const seen: string[] = [];
  page.on('console', (message) => {
    if (/content security policy/i.test(message.text())) seen.push(message.text());
  });
  return seen;
}

test('a visit without ?debug fetches no debug script', async ({ page }) => {
  for (const path of ['/', '/lab/kino/']) {
    const scripts: string[] = [];
    page.on('response', (response) => {
      if (response.request().resourceType() === 'script') scripts.push(response.url());
    });
    await page.goto(path, { waitUntil: 'networkidle' });
    expect(scripts.length, path).toBeGreaterThan(0);
    expect(
      scripts.filter((url) => /debug/.test(url)),
      path,
    ).toEqual([]);
    await expect(panel(page)).toHaveCount(0);
    page.removeAllListeners('response');
  }
});

test('?debug shows the state of the page', async ({ page }) => {
  await page.goto('/?debug', { waitUntil: 'networkidle' });
  await expect(panel(page)).toBeVisible();
  await expect(panel(page)).toContainText('data-weather-state');
  await expect(panel(page)).toContainText('data-frame-ms');
  await expect(panel(page)).toContainText('data-lighting');
});

test('?debug shows the state in the cinema too', async ({ page }) => {
  await page.goto('/lab/kino/?debug', { waitUntil: 'networkidle' });
  await expect(panel(page)).toBeVisible();
  await expect(panel(page)).toContainText('data-lighting');
});

test('Kopírovat puts the state as JSON on the clipboard', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/?debug', { waitUntil: 'networkidle' });
  await panel(page).getByRole('button', { name: 'Kopírovat' }).click();
  const copied = JSON.parse(await page.evaluate(() => navigator.clipboard.readText()));
  expect(copied.html['data-lighting']).toBe('day');
  expect(copied.hero['data-weather-state']).toBeTruthy();
  expect(copied.viewport.width).toBeGreaterThan(0);
  expect(copied.errors).toEqual([]);
  expect(copied.browser).toHaveProperty('hardwareConcurrency');
});

test('Zavřít removes the panel', async ({ page }) => {
  await page.goto('/?debug', { waitUntil: 'networkidle' });
  await panel(page).getByRole('button', { name: 'Zavřít' }).click();
  await expect(panel(page)).toHaveCount(0);
});

test('the last five errors are listed', async ({ page }) => {
  await page.goto('/?debug', { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    for (let i = 1; i <= 7; i++)
      setTimeout(() => dispatchEvent(new ErrorEvent('error', { message: `boom ${i}` })));
  });
  await expect(panel(page)).toContainText('boom 7');
  await expect(panel(page)).not.toContainText('boom 2');
});

test('?debug&faze=night&pocasi=snih&slaby=1 plays that scene', async ({ page }) => {
  await page.goto('/?debug&faze=night&pocasi=snih&slaby=1', { waitUntil: 'networkidle' });
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-phase', 'night');
  await expect(html).toHaveAttribute('data-lighting', 'night');
  await expect(html).toHaveAttribute('data-motion', 'paused');
  await expect(html).toHaveAttribute('data-motion-auto', /.*/);
  await expect(page.locator('.hero')).toHaveAttribute('data-weather', 'snih');
  await expect(panel(page)).toContainText('night');
});

test('?debug=0 ends the debugging for the tab', async ({ page }) => {
  await page.goto('/?debug', { waitUntil: 'networkidle' });
  await expect(panel(page)).toBeVisible();
  await page.goto('/');
  await expect(panel(page)).toBeVisible();
  await page.goto('/?debug=0', { waitUntil: 'networkidle' });
  await expect(panel(page)).toHaveCount(0);
  await page.goto('/', { waitUntil: 'networkidle' });
  await expect(panel(page)).toHaveCount(0);
});

test('the panel works under the production CSP', async ({ page }) => {
  const csp = cspErrors(page);
  await page.goto('/?debug', { waitUntil: 'networkidle' });
  await expect(panel(page)).toBeVisible();
  // styled by a linked stylesheet: positioned over the page, and no style tag nor attribute of its own
  expect(await panel(page).evaluate((el) => getComputedStyle(el).position)).toBe('fixed');
  expect(await panel(page).evaluate((el) => el.querySelectorAll('[style]').length)).toBe(0);
  const inlined = await page.evaluate(() =>
    [...document.querySelectorAll('style')].some((el) => el.textContent?.includes('debug-panel')),
  );
  expect(inlined, 'the panel style is no <style>').toBe(false);
  expect(await page.locator('link[rel="stylesheet"][href*="debug"]').count()).toBe(1);
  // and the landing page itself carries none of it: not in its HTML, and no panel style in a <style>
  const html = await (await page.request.get('/')).text();
  expect(html).not.toContain('debug-panel');
  expect(csp).toEqual([]);
});

test('the panel uses the font of the page', async ({ page }) => {
  await page.goto('/?debug', { waitUntil: 'networkidle' });
  await expect(panel(page)).toBeVisible();
  // The timer replaces the headings. Read all three styles in the same browser task.
  const [body, shown, heading] = await panel(page).evaluate((el) => [
    getComputedStyle(document.body).fontFamily,
    getComputedStyle(el).fontFamily,
    getComputedStyle(el.querySelector('h3')!).fontFamily,
  ]);
  expect(shown).toBe(body);
  expect(heading).toBe(body);
});

test('Kopírovat without a clipboard shows the JSON to copy by hand', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true });
  });
  const thrown: string[] = [];
  page.on('pageerror', (error) => thrown.push(error.message));
  await page.goto('/?debug', { waitUntil: 'networkidle' });
  await panel(page).getByRole('button', { name: 'Kopírovat' }).click();
  const box = panel(page).getByRole('textbox');
  await expect(box).toBeVisible();
  expect(JSON.parse(await box.inputValue()).html['data-lighting']).toBe('day');
  await expect(panel(page)).toContainText('Zkopírujte ručně');
  expect(thrown).toEqual([]);
});

test('a rejected clipboard shows the JSON to copy by hand too', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.reject(new Error('denied')) },
      configurable: true,
    });
  });
  await page.goto('/?debug', { waitUntil: 'networkidle' });
  await panel(page).getByRole('button', { name: 'Kopírovat' }).click();
  await expect(panel(page).getByRole('textbox')).toBeVisible();
});

test('an error before the panel is there is listed', async ({ page }) => {
  // modules run before DOMContentLoaded, the panel comes with a chunk fetched after them
  await page.addInitScript(() => {
    addEventListener('DOMContentLoaded', () => {
      dispatchEvent(new ErrorEvent('error', { message: 'early boom' }));
    });
  });
  await page.goto('/?debug', { waitUntil: 'networkidle' });
  await expect(panel(page)).toContainText('early boom');
});

test('an error a step of run caught is listed', async ({ page }) => {
  // the modules start before DOMContentLoaded; run catches what a step throws and tells it by name
  await page.addInitScript(() => {
    const real = window.matchMedia.bind(window);
    window.matchMedia = () => {
      throw new Error('no media');
    };
    addEventListener('DOMContentLoaded', () => {
      window.matchMedia = real;
    });
  });
  await page.goto('/?debug', { waitUntil: 'networkidle' });
  await expect(panel(page)).toContainText('failed: Error: no media');
});

test('a weather from the future is labelled, not a bare negative number', async ({ page }) => {
  await page.route('**/weather.json', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ cas: Date.now() / 1000 + 7200 }),
    }),
  );
  await page.goto('/?debug', { waitUntil: 'networkidle' });
  await expect(panel(page)).toContainText('v budoucnu');
  await expect(panel(page)).not.toContainText(/-\d{2,}/);
});

test('?debug&cas=23:30 plays the night by the clock of the head', async ({ page }) => {
  await page.goto('/?debug&cas=23:30');
  await expect
    .poll(() =>
      page.evaluate(() => [
        document.documentElement.dataset.phase,
        document.documentElement.dataset.lighting,
      ]),
    )
    .toEqual(['night', 'night']);
});

test('?debug&pohyb=0 stops the loops and pohyb=1 starts them, and nothing is stored', async ({
  page,
}) => {
  await page.goto('/?debug&pohyb=0');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused');
  expect(await page.evaluate(() => localStorage.getItem('motion-paused'))).toBe('0');
  await page.evaluate(() => localStorage.setItem('motion-paused', '1'));
  await page.goto('/?debug&pohyb=1');
  await expect(page.locator('html')).not.toHaveAttribute('data-motion', /.*/);
  expect(await page.evaluate(() => localStorage.getItem('motion-paused'))).toBe('1');
});
