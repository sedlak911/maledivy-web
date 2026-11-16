/**
 * Guards the gallery page and the photos on it; the shared setup is in site-fixtures.ts.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { expect, test, type Page } from './base';
import { ALBUM_MODES, photoId } from '../../src/lib/photo-id';
import { routes } from '../../src/lib/routes';
import { productionDir } from './helpers';
import { type Album, albumOf, content, cs, draftPhotos, open } from './site-fixtures';

test.describe('the gallery', () => {
  const names = (page: Page) =>
    page.evaluate(() =>
      [...document.querySelectorAll('main *')]
        .map((el) => getComputedStyle(el).viewTransitionName)
        .filter((name) => name !== 'none'),
    );

  test('an album without photos of its own has no page, in production either', async ({ page }) => {
    // the shelf leads straight to Rajče instead (album.spec.ts)
    const albums = Object.entries(content('gallery') as Record<string, Album>);
    const rajceOnly = albums.filter(([, a]) => a.fotky.length === 0 && a.externi);
    expect(rajceOnly.length).toBeGreaterThan(0);
    for (const [id, album] of rajceOnly) {
      expect((await page.request.get(routes.album(id))).status(), id).toBe(404);
      await open(page, routes.gallery);
      await expect(page.locator(`main a[href="${album.externi}"]`), id).toHaveCount(1);
    }
    // production leaves the drafts out: an album of drafts alone is one with only Rajče there
    const DIST = productionDir();
    const shelf = readFileSync(`${DIST}/galerie/index.html`, 'utf8');
    const sitemap = readFileSync(`${DIST}/sitemap.xml`, 'utf8');
    for (const [id, album] of albums) {
      const own = album.fotky.some((foto) => !foto.draft);
      expect(existsSync(`${DIST}/galerie/${id}/index.html`), id).toBe(own);
      expect(sitemap.includes(`${routes.album(id)}<`), id).toBe(own);
      expect(shelf.includes(`href="${routes.album(id)}"`), id).toBe(own);
      if (!own && album.externi) expect(shelf, id).toContain(`href="${album.externi}"`);
    }
  });

  test('a quick viewer exists for an album with a page and carries noindex', async ({ page }) => {
    // plan 5B: /galerie/<album>/prohlizec/ is there for every album with a page of its own, and
    // only for those; the lab build served here shows the drafts, so tabor-2026 has one
    const albums = Object.entries(content('gallery') as Record<string, Album>);
    for (const [id, album] of albums) {
      const status = (await page.request.get(routes.mode(id, 'prohlizec'))).status();
      expect(status, id).toBe(album.fotky.length > 0 ? 200 : 404);
    }
    const viewer = routes.mode('tabor-2026', 'prohlizec');
    await open(page, viewer);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /\bnoindex\b/);
    await expect(page.locator('main h1')).toHaveText(albumOf('tabor-2026').nazev);
    await expect(page.locator('main .quick-viewer li')).toHaveCount(
      albumOf('tabor-2026').fotky.length,
    );
    // all the albums under it, as under an album
    await expect(page.locator(`main a[href="${routes.gallery}"]`)).toHaveText(
      cs.gallery.vsechnaAlba,
    );
    // CSS only (ADR 0009): no script but the head one
    const scripts = await page.evaluate(() =>
      [...document.scripts].map((script) => script.getAttribute('src')),
    );
    expect(scripts).toEqual([null]);

    // production leaves the drafts out: an album has a viewer there only with a published photo,
    // and today none has one, so none is built; and the sitemap never lists a viewer
    const DIST = productionDir();
    for (const [id, album] of albums) {
      const own = album.fotky.some((foto) => !foto.draft);
      expect(existsSync(`${DIST}/galerie/${id}/prohlizec/index.html`), id).toBe(own);
    }
    const sitemap = readFileSync(`${DIST}/sitemap.xml`, 'utf8');
    expect(sitemap).toContain(`${routes.gallery}<`);
    for (const mode of ALBUM_MODES) expect(sitemap, mode).not.toContain(`/${mode}/`);
  });

  test('a cinema exists for an album with a page and carries noindex', async ({ page }) => {
    // plan 5C: /galerie/<album>/kino/ is there for every album with a page of its own, and only
    // for those; the lab build served here shows the drafts, so tabor-2026 has one
    const albums = Object.entries(content('gallery') as Record<string, Album>);
    for (const [id, album] of albums) {
      const status = (await page.request.get(routes.mode(id, 'kino'))).status();
      expect(status, id).toBe(album.fotky.length > 0 ? 200 : 404);
    }
    const cinema = routes.mode('tabor-2026', 'kino');
    await open(page, cinema);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /\bnoindex\b/);
    await expect(page).toHaveTitle(new RegExp(`^Kino: ${albumOf('tabor-2026').nazev}\\b`));
    await expect(page.locator('main h1')).toHaveText(albumOf('tabor-2026').nazev);
    await expect(page.locator('main .cinema__reel li')).toHaveCount(
      albumOf('tabor-2026').fotky.length,
    );
    // all the albums under it, as under an album
    await expect(page.locator(`main a[href="${routes.gallery}"]`)).toHaveText(
      cs.gallery.vsechnaAlba,
    );

    // production leaves the drafts out: an album has a cinema there only with a published photo.
    // Today none has one, so no cinema is built at all; and the sitemap never lists one
    const DIST = productionDir();
    const own = albums.filter(([, album]) => album.fotky.some((foto) => !foto.draft));
    const built = readdirSync(`${DIST}/galerie`).filter((dir) =>
      existsSync(`${DIST}/galerie/${dir}/kino/index.html`),
    );
    expect(built.sort()).toEqual(own.map(([id]) => id).sort());
    const sitemap = readFileSync(`${DIST}/sitemap.xml`, 'utf8');
    expect(sitemap).toContain(`${routes.gallery}<`);
    expect(sitemap).not.toContain('/kino/');
  });

  test('the production shelf never shows a draft', async ({ page }) => {
    // plan 5B, Task 1: a cover carries its album's first published photo, or a drawing where there
    // is none. Today every album on the shelf is Rajče alone or drafts alone there, so all three
    // covers are drawings; the first confirmed photo makes its album's cover a print of it
    const albums = Object.entries(content('gallery') as Record<string, Album>);
    const stem = (soubor: string) => soubor.replace(/^.*\//, '').replace(/\.[^.]*$/, '');
    const published = albums.map(([id, a]) => ({
      ...a,
      id,
      fotky: a.fotky.filter((f) => !f.draft),
    }));
    const shown = new Set(published.flatMap((a) => a.fotky.map((f) => stem(f.soubor))));
    const drafts = albums
      .flatMap(([, a]) => a.fotky.filter((f) => f.draft).map((f) => stem(f.soubor)))
      .filter((name) => !shown.has(name));
    const EVENT_ORDER = { tabor: 0, vikendovka: 1 } as const;
    const expected = published
      .filter((a) => a.fotky.length > 0 || a.externi)
      .toSorted((a, b) => b.rok - a.rok || EVENT_ORDER[a.typ] - EVENT_ORDER[b.typ]);

    const DIST = productionDir();
    const html = readFileSync(`${DIST}/galerie/index.html`, 'utf8');
    await page.setContent(html.replace(/<script[\s\S]*?<\/script>/g, ''));
    const covers = await page.locator('.shelf__album').evaluateAll((els) =>
      els.map((album) => ({
        title: album
          .querySelector('h2')!
          .textContent!.replace(/\u00a0/g, ' ')
          .trim(),
        prints: album.querySelectorAll('.m-instax').length,
        drawing: Boolean(album.querySelector('.m-instax svg.drawing')),
        // every picture a browser may fetch for the print, whichever width and format it picks
        files: [...album.querySelectorAll('.m-instax :is(img, source)')].flatMap((el) => [
          ...(el.getAttribute('src') ? [el.getAttribute('src')!] : []),
          ...(el.getAttribute('srcset') ?? '')
            .split(',')
            .map((candidate) => candidate.trim().split(/\s+/)[0]!)
            .filter(Boolean),
        ]),
      })),
    );
    expect(covers).toHaveLength(expected.length);
    covers.forEach((cover, i) => {
      const album = expected[i]!;
      expect(cover.title, album.id).toContain(album.nazev);
      expect(cover.prints, album.id).toBe(1);
      const first = album.fotky[0];
      if (first) {
        expect(cover.drawing, album.id).toBe(false);
        expect(cover.files.length, album.id).toBeGreaterThan(0);
        for (const file of cover.files) expect(file, album.id).toContain(`/${stem(first.soubor)}.`);
      } else {
        expect(cover.drawing, `${album.id}: a drawing`).toBe(true);
        expect(cover.files, album.id).toEqual([]);
      }
    });
    // nowhere on the page, under any name the build gave it
    for (const name of drafts) expect(html, name).not.toContain(`/${name}.`);
  });

  test('an album with photos lays them in the album and still leads to Rajče', async ({ page }) => {
    await open(page, '/galerie/tabor-2026/');
    await expect(page.locator('.album .m-instax')).toHaveCount(albumOf('tabor-2026').fotky.length);
    await expect(page.locator('.clothesline')).toHaveCount(0);
    // Stáhnout over the album, and the whole album on Rajče under it, both leaving the same way
    await expect(page.locator('main .mode-tabs a[href*="rajce"]')).toHaveCount(1);
    await expect(page.locator('main a[href*="rajce"]')).toHaveCount(2);
    await expect(page.locator('main a[href*="rajce"][rel="noopener"]')).toHaveCount(2);
    // a draft says so once, on the sheet above the pages; its own page names it
    await expect(page.locator('main .draft-note')).toHaveCount(draftPhotos('tabor-2026') ? 1 : 0);
    await expect(page.locator('.album-page .draft-note')).toHaveCount(0);
  });

  test('one page per photo: shareable, with back and neighbours', async ({ page }) => {
    const links = async () =>
      page
        .locator('.photo-page__nav a')
        .evaluateAll((els) => els.map((a) => a.getAttribute('href')));

    const [first, second, third] = [
      '/galerie/tabor-2026/sample-instax/',
      '/galerie/tabor-2026/sample-drone/',
      '/galerie/tabor-2026/sample-gopro/',
    ];
    await open(page, second);
    await expect(page.locator('h1')).toHaveCount(1);
    expect(await links()).toEqual([first, '/galerie/tabor-2026/', third]);

    await open(page, first);
    expect(await links()).toEqual(['/galerie/tabor-2026/', second]);

    await open(page, third);
    expect(await links()).toEqual([second, '/galerie/tabor-2026/']);
  });

  test('publishing another photo keeps every address', async ({ page }) => {
    // code review A3: an address is the photo's id, so a draft in front of a photo, shown in the
    // lab and left out in production, moves nothing
    const byPhoto = (scope: string) =>
      page
        .locator(`${scope} .m__link`)
        .evaluateAll((links) =>
          Object.fromEntries(
            links.map((a) => [a.getAttribute('aria-label')!, a.getAttribute('href')!]),
          ),
        );
    // lab/sections shows one album both ways, under two keys (no transition name twice on a page)
    const photoOf = (href: string) => href.split('/').at(-2);
    await open(page, '/lab/sections/');
    const shown = await byPhoto('[data-fixture="adresy-s-konceptem"]');
    const hidden = await byPhoto('[data-fixture="adresy-bez-konceptu"]');
    expect(Object.keys(hidden).length).toBeGreaterThan(1);
    expect(Object.keys(shown)).toHaveLength(Object.keys(hidden).length + 1);
    for (const [alt, href] of Object.entries(hidden)) {
      expect(photoOf(href), alt).toBe(photoOf(shown[alt]!));
    }

    // the real album in the lab, its drafts shown: every address is the photo's id and leads to it
    await open(page, routes.album('tabor-2026'));
    const lab = await byPhoto('main');
    expect(lab).toEqual(
      Object.fromEntries(
        albumOf('tabor-2026').fotky.map((foto) => [
          foto.alt,
          routes.photo('tabor-2026', photoId(foto)),
        ]),
      ),
    );
    for (const [alt, href] of Object.entries(lab)) {
      await open(page, href);
      await expect(page.locator('main .m.lift-5 img')).toHaveAttribute('alt', alt);
    }

    // and as production builds it, without the drafts (playwright.config.ts builds it first); an
    // album of drafts alone has no page there
    const file = `${productionDir()}/galerie/tabor-2026/index.html`;
    const published = albumOf('tabor-2026').fotky.filter((foto) => !foto.draft);
    expect(existsSync(file)).toBe(published.length > 0);
    if (published.length === 0) return;
    await page.setContent(readFileSync(file, 'utf8').replace(/<script[\s\S]*?<\/script>/g, ''));
    const production = await byPhoto('main');
    expect(Object.keys(production)).toHaveLength(published.length);
    for (const [alt, href] of Object.entries(production)) expect(href, alt).toBe(lab[alt]);
  });

  test('the photo lifts by a shared name', async ({ page }) => {
    const all = [
      'foto-tabor-2026-sample-instax',
      'foto-tabor-2026-sample-drone',
      'foto-tabor-2026-sample-gopro',
    ];
    await open(page, '/galerie/tabor-2026/');
    expect(await names(page)).toEqual(all);

    await open(page, '/galerie/tabor-2026/sample-drone/');
    expect(await names(page)).toEqual(['foto-tabor-2026-sample-drone']);

    await open(page);
    expect(await names(page)).toEqual(all);
  });

  test('going to a photo really runs the transition', async ({ page }) => {
    await page.addInitScript(() => {
      addEventListener('pagereveal', (event) => {
        const reveal = event as Event & { viewTransition: unknown };
        (window as unknown as { ran: boolean }).ran = Boolean(reveal.viewTransition);
      });
    });
    await open(page, '/galerie/tabor-2026/');
    await page.locator('.album .m__link').nth(1).click();
    await page.waitForURL('**/galerie/tabor-2026/sample-drone/');
    await expect
      .poll(() => page.evaluate(() => (window as unknown as { ran?: boolean }).ran))
      .toBe(true);
  });

  test('with reduced motion there is no transition', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(() => {
      addEventListener('pagereveal', (event) => {
        const reveal = event as Event & { viewTransition: unknown };
        (window as unknown as { ran: boolean }).ran = Boolean(reveal.viewTransition);
      });
    });
    await open(page, '/galerie/tabor-2026/');
    await page.locator('.album .m__link').nth(1).click();
    await page.waitForURL('**/galerie/tabor-2026/sample-drone/');
    await expect
      .poll(() => page.evaluate(() => (window as unknown as { ran?: boolean }).ran))
      .toBe(false);
  });

  test('it is CSS only', async ({ page }) => {
    await open(page, '/galerie/tabor-2026/sample-drone/');
    const scripts = await page.evaluate(() =>
      [...document.scripts].map((script) => script.getAttribute('src')),
    );
    expect(scripts).toEqual([null]);
  });

  test('alt is there and the shadow is static', async ({ page }) => {
    await open(page, '/galerie/tabor-2026/sample-drone/');
    const photo = page.locator('main .m.lift-5');
    await expect(photo).toHaveCount(1);
    await expect(photo).toHaveClass(/static/);
    await expect(photo.locator('img')).toHaveAttribute('alt', /\S/);
    await expect(photo.locator('img')).toHaveAttribute('loading', 'eager');
  });

  test('the photo fits on a laptop screen', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, '/galerie/tabor-2026/sample-drone/');
    const bottom = await page
      .locator('main .m.lift-5')
      .evaluate((el) => el.getBoundingClientRect().bottom);
    expect(bottom).toBeLessThanOrEqual(900);
  });
});

test.describe('photos', () => {
  // the sample is stored on its side, with an upper-case extension and a place in its EXIF
  test("a phone's photo stands upright", async ({ page }) => {
    await page.goto('/lab/sections/', { waitUntil: 'networkidle' });
    const photo = page.locator('[data-phone-photo] img');
    await photo.scrollIntoViewIfNeeded();
    await expect
      .poll(() => photo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0))
      .toBe(true);
    const { drawn, declared } = await photo.evaluate((img: HTMLImageElement) => ({
      drawn: img.naturalWidth / img.naturalHeight,
      declared: Number(img.getAttribute('width')) / Number(img.getAttribute('height')),
    }));
    expect(drawn).toBeLessThan(1);
    expect(declared).toBeCloseTo(drawn, 1);
  });
});
