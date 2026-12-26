import { AxeBuilder } from '@axe-core/playwright';
import { photoId } from '../../src/lib/photo-id';
import { routes } from '../../src/lib/routes';
import { expect, test } from './base';
import { albumOf, camp, newestArticle } from './site-fixtures';

const album = 'tabor-2026';
const paths = [
  routes.home,
  routes.parents,
  routes.packing,
  routes.coconuts,
  routes.contacts,
  routes.about,
  routes.registration,
  routes.downloads,
  routes.year(camp.rok),
  routes.gallery,
  routes.album(album),
  routes.photo(album, photoId(albumOf(album).fotky[0]!)),
  routes.mode(album, 'kino'),
  routes.news,
  routes.article(newestArticle().id),
  routes.privacy,
  '/404.html',
];

for (const light of ['day', 'night']) {
  for (const path of paths) {
    test(`axe ${light} ${path}`, async ({ page }) => {
      if (light === 'night') await page.clock.setFixedTime(new Date('2026-07-15T23:00:00+02:00'));
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('data-lighting', light);
      await page.evaluate(() => document.fonts.ready);
      const { violations, passes } = await new AxeBuilder({ page }).analyze();
      expect(passes.length).toBeGreaterThan(0);
      const blocking = [];
      for (const { id, impact, nodes } of violations) {
        const issue = {
          path,
          light,
          id,
          impact,
          targets: nodes.map((n) => n.target),
          detail: nodes[0]?.failureSummary,
        };
        console.log(JSON.stringify(issue));
        if (impact === 'serious' || impact === 'critical') blocking.push(issue);
      }
      expect(blocking).toEqual([]);
    });
  }
}
