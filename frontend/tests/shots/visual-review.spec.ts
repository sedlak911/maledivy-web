import { expect, test } from './base';
import { routes } from '../../src/lib/routes';
import { open, camp } from './site-fixtures';

test('photo articles have a readable album link on small screens', async ({ page }) => {
  for (const width of [320, 360, 390]) {
    await page.setViewportSize({ width, height: 844 });
    for (const id of ['fotogalerie-2024', 'fotogalerie-2025', 'fotogalerie-2026-2']) {
      await page.goto(routes.article(id));
      await page.evaluate(() => document.fonts.ready);
      const link = page.locator('article a[href*="rajce.idnes.cz"]');
      await expect(link).toHaveText(/Otevřít album .* na Rajčeti/);
      expect(await link.evaluate((el) => el.getBoundingClientRect().right)).toBeLessThanOrEqual(
        width,
      );
    }
  }
});

test('the previous price is secondary and carries its year', async ({ page }) => {
  test.skip(!camp.cena || camp.cena.rok === camp.rok, 'only while the old price is shown');
  // the card of the camp: on the landing page (the lab shows the year's page as its film)
  await open(page, routes.home);
  const price = page.locator('.event-card__fact').filter({ hasText: 'Cena' });
  // until the owner gives the price: a made-up one, and it says so (ADR 0038)
  if (camp.ukazka?.cena) await expect(price.locator('[data-ukazka]')).toHaveText('ukázka');
  else await expect(price.locator('.display-sm')).toHaveText('Upřesníme');
  await expect(price.locator('.event-card__note')).toContainText(String(camp.cena.rok));
});

test('projection has a counter, full width on phones and an opaque slide backing', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, routes.mode('tabor-2026', 'kino'));
  await page.locator('.cinema__play').click();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.cinema__counter')).toHaveText(/^2\s*\/\s*\d+/);
  const slide = page.locator('.cinema__reel [data-shown="now"]');
  expect(await slide.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(
    'rgba(0, 0, 0, 0)',
  );
  // a phone gives the photo the whole window; a wide window has the house, the wall at its sides
  const { width } = page.viewportSize()!;
  expect((await slide.boundingBox())!.width).toBeGreaterThanOrEqual(
    width < 48 * 16 ? width - 10 : width * 0.85,
  );
  await page.keyboard.press('Escape');
});

test('the application has a direct route to camp facts while registration is being prepared', async ({
  page,
}) => {
  test.skip(camp.stav !== 'pripravujeme', 'only before registration');
  await open(page, routes.registration);
  // the card with them is on the landing page whatever the state: the year's page may be its film
  await expect(page.locator('.application a[href="' + routes.camp + '"]')).toBeVisible();
});
