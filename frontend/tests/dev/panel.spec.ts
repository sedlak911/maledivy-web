import { expect, type Page, test } from '../shots/base';

/** The scene panel of the dev toolbar (src/dev/): every state of the page, switched by hand. */
test.use({ fixedClock: false });

const html = (page: Page) => page.locator('html');

/**
 * The toolbar hides until the pointer comes near, so its button is clicked without looking. It may
 * still be starting, and after a reload it may open the panel again by itself: click until it shows.
 */
async function openPanel(page: Page) {
  const button = page.locator('astro-dev-toolbar button.item[data-app-id="maledivy-scene"]');
  const panel = page.locator('astro-dev-toolbar-app-canvas[data-app-id="maledivy-scene"]');
  const phase = panel.getByLabel('Fáze');
  await expect(async () => {
    if (!(await phase.isVisible())) await button.dispatchEvent('click');
    await expect(phase).toBeVisible({ timeout: 1000 });
  }).toPass();
  return panel;
}

test('the toolbar carries the scene panel', async ({ page }) => {
  await page.goto('/kontakt/');
  const panel = await openPanel(page);
  for (const label of ['Režim', 'Fáze', 'Roční doba', 'Počasí', 'Slabý prohlížeč']) {
    await expect(panel.getByLabel(label)).toBeVisible();
  }
  await expect(panel.getByRole('button', { name: 'Vše zpět' })).toBeVisible();
});

test('night chosen in the panel survives a reload', async ({ page }) => {
  await page.goto('/kontakt/');
  const panel = await openPanel(page);
  await panel.getByLabel('Fáze').selectOption({ label: 'noc' });
  await expect(html(page)).toHaveAttribute('data-phase', 'night');
  await page.reload();
  await expect(html(page)).toHaveAttribute('data-phase', 'night');
  await expect(html(page)).toHaveAttribute('data-lighting', 'night');
});

test('chosen snow stays when the real weather arrives', async ({ page }) => {
  await page.goto('/');
  const panel = await openPanel(page);
  await panel.getByLabel('Počasí').selectOption({ label: 'sníh' });
  await page.waitForTimeout(3000);
  await expect(page.locator('.hero')).toHaveAttribute('data-weather', 'snih');
});

test('a weak browser from the panel pauses like a slow one', async ({ page }) => {
  await page.goto('/');
  const panel = await openPanel(page);
  await panel.getByLabel('Slabý prohlížeč').check();
  await expect(html(page)).toHaveAttribute('data-motion', 'paused');
  await expect(html(page)).toHaveAttribute('data-motion-auto', '');
});

test('back to normal forgets everything', async ({ page, browser }) => {
  const clean = await browser.newPage();
  await clean.goto('/kontakt/');
  const byTheClock = await clean.locator('html').getAttribute('data-phase');
  await clean.close();

  await page.goto('/kontakt/');
  let panel = await openPanel(page);
  await panel.getByLabel('Fáze').selectOption({ label: byTheClock === 'night' ? 'ráno' : 'noc' });
  await page.reload();
  panel = await openPanel(page);
  await panel.getByRole('button', { name: 'Vše zpět' }).click();
  await page.waitForLoadState('load');
  expect(await page.evaluate(() => sessionStorage.getItem('dev-scene'))).toBeNull();
  await expect(html(page)).toHaveAttribute('data-phase', byTheClock ?? '');
});
