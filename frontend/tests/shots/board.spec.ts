import { readdirSync, readFileSync } from 'node:fs';
import { expect, test, type Page } from './base';
import { productionPage, sizesInPx } from './helpers';
import { frontMatter } from '../../tools/lib/front-matter';
import type { ArticleData } from '../../src/lib/schemas';
import { pragueDay } from '../../src/lib/format';
import { routes } from '../../src/lib/routes';

/**
 * The camp board (P26, plan 3D): a cardboard board, the articles pinned to it as notes, the events
 * as posters, the galleries as piles of prints. First against the lab's own hand-written pieces,
 * then on /aktuality/ with the real articles.
 */
async function open(page: Page) {
  await page.goto('/lab/nastenka/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
}

test('every piece on the board casts the shadow of one lift', async ({ page }) => {
  await open(page);
  const pieces = await page
    .locator('.board__item .m.lift-4')
    .evaluateAll((els) => els.map((el) => [...el.classList].filter((c) => c.startsWith('cast-'))));
  expect(pieces.length).toBeGreaterThanOrEqual(6);
  for (const cast of pieces) expect(cast).toEqual(['cast-1']);
});

test('a year opens with a strip of its own, and one kind of news alone has none', async ({
  page,
}) => {
  await page.goto('/aktuality/');
  // the board of the news: every year once, from the newest, each over the pieces of its year
  const news = page.locator('.board:has(.board__filter)').first();
  const years = (await news.locator('.board__year').allTextContents()).map((y) => Number(y.trim()));
  expect(years.length).toBeGreaterThanOrEqual(2);
  expect([...new Set(years)].sort((a, b) => b - a)).toEqual(years);
  const paper = await news
    .locator('.board__year')
    .first()
    .evaluate((el) => {
      const probe = document.createElement('i');
      probe.style.color = 'var(--paper-wine)';
      el.append(probe);
      const wine = getComputedStyle(probe).color;
      probe.remove();
      return getComputedStyle(el).backgroundColor === wine;
    });
  expect(paper, "the camp's burgundy").toBe(true);
  await news.locator('input[value="fotky"]').check({ force: true });
  await expect(news.locator('.board__year').first()).toBeHidden();
  await news.locator('input[value="vse"]').check({ force: true });
  await expect(news.locator('.board__year').first()).toBeVisible();
});

test('no year leaves half of the board bare', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/aktuality/');
  const rows = () =>
    page
      .locator('.board:has(.board__filter)')
      .first()
      .evaluate((board) => {
        const grid = board.querySelector('.board__grid')!.getBoundingClientRect();
        const lines = new Map<number, number>();
        for (const el of board.querySelectorAll<HTMLElement>('.board__item')) {
          if (!el.offsetParent) continue;
          lines.set(el.offsetTop, (lines.get(el.offsetTop) ?? 0) + el.offsetWidth);
        }
        return [...lines.values()].map((width) => width / grid.width);
      });
  // one piece over the whole row, or two with the gap between them
  const all = await rows();
  expect(all.length).toBeGreaterThan(3);
  for (const share of all) expect(share).toBeGreaterThan(0.9);
  // one kind alone has no years: its pieces pair up again, and only the last may be odd
  await page.locator('.board__filter input[value="akce"]').first().check({ force: true });
  const kind = await rows();
  for (const share of kind.slice(0, -1)) expect(share).toBeGreaterThan(0.9);
});

test('a draft pile carries the mark of a draft', async ({ page }) => {
  await open(page);
  const piles = page.locator('#hromadky .board-prints');
  const drafts = piles.filter({ has: page.locator('[data-draft]') });
  await expect(drafts).toHaveCount(1);
  // the others do not carry it
  await expect(piles.locator('[data-draft]')).toHaveCount(1);
});

test('no word lies on the cardboard', async ({ page }) => {
  await open(page);
  const bare = await page.evaluate(() => {
    const out: string[] = [];
    const boards = document.querySelectorAll('.board__surface');
    for (const board of boards) {
      const walker = document.createTreeWalker(board, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!node.textContent!.trim()) continue;
        // a year is written on a strip of paper of its own (ADR 0044)
        if (!node.parentElement!.closest('.m-paper, figcaption, .board__year'))
          out.push(node.textContent!.trim());
      }
    }
    return { boards: boards.length, out };
  });
  expect(bare.boards).toBeGreaterThanOrEqual(3);
  expect(bare.out).toEqual([]);
});

test('one column on a phone, two from 48 rem', async ({ page }) => {
  const columns = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('.board__grid')].map(
        (grid) =>
          new Set(
            [...grid.querySelectorAll(':scope > .board__item')].map(
              (el) => (el as HTMLElement).offsetLeft,
            ),
          ).size,
      ),
    );
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  const phone = await columns();
  expect(phone.length).toBeGreaterThanOrEqual(3);
  for (const n of phone) expect(n).toBe(1);
  await page.setViewportSize({ width: 1440, height: 900 });
  const desktop = await columns();
  // a small sample where every year has one piece fills one column; no board has more than two
  expect(Math.max(...desktop)).toBe(2);
});

test('a coming event carries its stamp, a past one none', async ({ page }) => {
  await open(page);
  const posters = await page.locator('#plakaty .board__item--poster').evaluateAll((els) =>
    els.map((el) => {
      const stamp = el.querySelector('.stamp');
      const link = el.querySelector('h2 a')!;
      let gap = Infinity;
      if (stamp) {
        const s = stamp.getBoundingClientRect();
        for (const l of link.getClientRects()) {
          const dx = Math.max(s.left - l.right, l.left - s.right, 0);
          const dy = Math.max(s.top - l.bottom, l.top - s.bottom, 0);
          gap = Math.min(gap, Math.hypot(dx, dy));
        }
      }
      return {
        coming: el.classList.contains('board__item--coming'),
        stamps: el.querySelectorAll('.stamp').length,
        text: stamp?.textContent?.trim(),
        gap,
      };
    }),
  );
  expect(posters.map((p) => p.coming)).toEqual([true, false]);
  expect(posters[0]).toMatchObject({ stamps: 1, text: 'Chystáme' });
  expect(posters[0]!.gap, 'the stamp keeps 12 px from the link').toBeGreaterThanOrEqual(12);
  expect(posters[1]!.stamps).toBe(0);
});

test('a long title wraps inside its note', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  const titles = await page.locator('.board__item h2').evaluateAll((els) =>
    els.map((h2) => {
      const paper = h2.closest('.m-paper')!.getBoundingClientRect();
      const box = h2.getBoundingClientRect();
      return {
        text: h2.textContent!.trim(),
        overflow: h2.scrollWidth - h2.clientWidth,
        inside: box.left >= paper.left - 0.5 && box.right <= paper.right + 0.5,
      };
    }),
  );
  expect(
    titles.some((t) => t.text.length >= 70),
    'the lab has a long title',
  ).toBe(true);
  for (const t of titles) {
    expect(t.overflow, t.text).toBeLessThanOrEqual(0);
    expect(t.inside, t.text).toBe(true);
  }
});

test('at night the stamp still reads on its poster', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('lighting-mode', 'noc'));
  await open(page);
  expect(await page.evaluate(() => document.documentElement.dataset.lighting)).toBe('night');
  const s = await page.evaluate(() => {
    const stamp = document.querySelector('#plakaty .stamp')!;
    const paper = stamp.closest('.m__paper')!;
    const rgb = (css: string) =>
      css
        .match(/[\d.]+/g)!
        .slice(0, 3)
        .map(Number);
    const lum = ([r, g, b]: number[]) => {
      const c = [r, g, b].map((v) => {
        const x = v / 255;
        return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
    };
    const ink = lum(rgb(getComputedStyle(stamp).color));
    const ground = lum(rgb(getComputedStyle(paper).backgroundColor));
    return {
      blend: getComputedStyle(stamp).mixBlendMode,
      contrast: (Math.max(ink, ground) + 0.05) / (Math.min(ink, ground) + 0.05),
    };
  });
  expect(s.blend, 'multiplied into dark paper the ink sinks').toBe('normal');
  expect(s.contrast).toBeGreaterThanOrEqual(3);
});

test('no tall piece of the board sits in a filter, mask or clip-path', async ({ page }) => {
  await open(page);
  // Safari blurs or drops a layer thousands of px tall under any of them (Sheet.astro)
  const s = await page.evaluate(() => {
    const out: string[] = [];
    let tall = 0;
    for (const board of document.querySelectorAll('.board')) {
      const surface = board.querySelector('.board__surface');
      for (const el of board.querySelectorAll('*')) {
        if (el !== surface && el.getBoundingClientRect().height <= 1500) continue;
        if (el !== surface) tall++;
        const css = getComputedStyle(el);
        for (const [name, value] of [
          ['filter', css.filter],
          ['clip-path', css.clipPath],
          ['mask-image', css.maskImage],
        ])
          if (value !== 'none') out.push(`${el.className}: ${name} ${value.slice(0, 40)}`);
      }
    }
    return { tall, out };
  });
  expect(s.tall, 'the lab has a board taller than 1500 px').toBeGreaterThan(0);
  expect(s.out).toEqual([]);
});

test('two boards on one page never share a radio group', async ({ page }) => {
  await open(page);
  const groups = await page.evaluate(() =>
    [...document.querySelectorAll('.board__filter')].map((filter) => [
      ...new Set(
        [...filter.querySelectorAll('input[type="radio"]')].map(
          (i) => (i as HTMLInputElement).name,
        ),
      ),
    ]),
  );
  expect(groups.length).toBeGreaterThanOrEqual(2);
  for (const names of groups) expect(names).toHaveLength(1);
  const names = groups.map((g) => g[0]);
  expect(names[0], 'the page’s first board keeps the plain name').toBe('druh');
  expect(new Set(names).size).toBe(names.length);
  const checked = await page.locator('.board__filter input[value="vse"]:checked').count();
  expect(checked, 'every board starts on all').toBe(groups.length);
});

test('the pieces keep inside the board whatever their seed', async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await open(page);
    for (const dx of ['-1', '1']) {
      // the furthest any seed may move a piece: all of --board-shift across, all of --board-drop down
      const tight = await page.evaluate((dx) => {
        for (const item of document.querySelectorAll<HTMLElement>('.board__item')) {
          item.style.setProperty('--board-dx', dx);
          item.style.setProperty('--board-dy', '1');
        }
        const out: string[] = [];
        for (const surface of document.querySelectorAll('.board__surface')) {
          const board = surface.querySelector('.m__paper')!.getBoundingClientRect();
          for (const piece of surface.querySelectorAll(
            '.board__item > .m, .board__item .m-instax, .board-prints__label',
          )) {
            const r = piece.getBoundingClientRect();
            const room = Math.min(
              r.left - board.left,
              board.right - r.right,
              r.top - board.top,
              board.bottom - r.bottom,
            );
            if (room < 8)
              out.push(
                `${piece.className.split(' ').slice(0, 2).join(' ')}: ${room.toFixed(1)} px`,
              );
          }
        }
        return out;
      }, dx);
      expect(tight, `${width} px, ${dx}`).toEqual([]);
    }
  }
});

test('the chosen tag keeps its width, and its underline reads by night too', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('lighting-mode', 'noc'));
  await open(page);
  const tags = page.locator('#plakaty .board__tag');
  const widths = () => tags.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().width));
  const before = await widths();
  await tags.nth(1).click();
  await expect(page.locator('#plakaty input[value="akce"]')).toBeChecked();
  const after = await widths();
  for (const [i, w] of before.entries())
    expect(Math.abs(after[i]! - w), `tag ${i}`).toBeLessThan(0.5);
  const contrast = await page.evaluate(() => {
    const text = document.querySelector('#plakaty .board__tag:has(:checked) > .board__tag-text')!;
    const paper = text.parentElement!.querySelector('.paper-tag__paper')!;
    const rgb = (css: string) =>
      css
        .match(/[\d.]+/g)!
        .slice(0, 3)
        .map(Number);
    const lum = ([r, g, b]: number[]) => {
      const c = [r, g, b].map((v) => {
        const x = v / 255;
        return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
    };
    const line = lum(rgb(getComputedStyle(text).textDecorationColor));
    const ground = lum(rgb(getComputedStyle(paper).backgroundColor));
    return (Math.max(line, ground) + 0.05) / (Math.min(line, ground) + 0.05);
  });
  expect(contrast).toBeGreaterThanOrEqual(3);
});

test('a pile’s label climbs the same share of its print at every width', async ({ page }) => {
  const climbs: number[][] = [];
  for (const width of [390, 760, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await open(page);
    climbs.push(
      await page.locator('#hromadky .board-prints').evaluateAll((piles) =>
        piles.map((pile) => {
          const top = [...pile.querySelectorAll('.board-prints__print')]
            .at(-1)!
            .getBoundingClientRect();
          const label = pile.querySelector('.board-prints__label')!.getBoundingClientRect();
          return (top.bottom - label.top) / top.width;
        }),
      ),
    );
  }
  for (const [i, share] of climbs[0]!.entries()) {
    const all = climbs.map((c) => c[i]!);
    expect(
      Math.max(...all) - Math.min(...all),
      `pile ${i}: ${all.map((v) => v.toFixed(3))}`,
    ).toBeLessThan(0.03);
    expect(share).toBeGreaterThan(0.1);
  }
});

/** the articles as their files have them, so these tests stay true when the owner adds one */
const articles = readdirSync('src/content/articles').map((file) => {
  const data = frontMatter(readFileSync(`src/content/articles/${file}`, 'utf8')).data as Pick<
    ArticleData,
    'datum' | 'stitek' | 'konani' | 'album' | 'draft'
  >;
  return {
    id: file.replace(/\.md$/, ''),
    datum: String(data.datum),
    stitek: data.stitek,
    konani: data.konani,
    album: data.album,
    draft: data.draft === true,
  };
});

/** the kinds of the pieces a visitor sees now, in board order */
const shownKinds = (page: Page) =>
  page
    .locator('.board__item')
    .evaluateAll((els) =>
      els.filter((el) => el.checkVisibility()).map((el) => (el as HTMLElement).dataset.kind),
    );

const tag = (page: Page, value: string) =>
  page.locator('.board__tag').filter({ has: page.locator(`input[value="${value}"]`) });

test.describe('/aktuality/', () => {
  test('/aktuality/: every article hangs on the board, a coming event first, then newest first', async ({
    page,
  }) => {
    await page.goto('/aktuality/', { waitUntil: 'networkidle' });
    const pieces = await page.locator('.board .board__item').evaluateAll((els) =>
      els.map((el) => ({
        href: el.querySelector('h2 a')!.getAttribute('href')!,
        coming: el.classList.contains('board__item--coming'),
      })),
    );
    // the lab build shows drafts too: every file is a piece
    expect(pieces).toHaveLength(articles.length);
    const byHref = new Map(articles.map((a) => [routes.article(a.id), a]));
    expect(new Set(pieces.map((p) => p.href))).toEqual(new Set(byHref.keys()));

    const today = pragueDay();
    const coming = articles.filter((a) => a.stitek === 'akce' && a.konani && a.konani >= today);
    const flags = pieces.map((p) => p.coming);
    expect(flags.filter(Boolean)).toHaveLength(coming.length);
    expect(flags, 'a coming event hangs above everything else').toEqual(
      [...flags].sort((a, b) => Number(b) - Number(a)),
    );
    const soonest = pieces.filter((p) => p.coming).map((p) => byHref.get(p.href)!.konani!);
    expect(soonest, 'the nearest coming event first').toEqual([...soonest].sort());
    // a poster's time is the day of its event: the order is the article's own date
    const past = pieces.filter((p) => !p.coming).map((p) => byHref.get(p.href)!.datum);
    expect(past.length).toBeGreaterThan(1);
    expect(past, 'the rest newest first').toEqual([...past].sort().reverse());
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('the filter shows one kind without JavaScript', async ({ page }) => {
      await page.goto('/aktuality/', { waitUntil: 'networkidle' });
      const all = await shownKinds(page);
      const events = all.filter((kind) => kind === 'akce').length;
      expect(events, 'the board has events').toBeGreaterThan(0);
      expect(events, 'and something besides').toBeLessThan(all.length);

      await tag(page, 'akce').click();
      await expect(page.locator('.board__filter input[value="akce"]')).toBeChecked();
      expect(await shownKinds(page)).toEqual(Array(events).fill('akce'));

      await tag(page, 'vse').click();
      expect(await shownKinds(page)).toEqual(all);
    });
  });

  test('the filter is reachable by keyboard and shows its focus', async ({ page }) => {
    await page.goto('/aktuality/', { waitUntil: 'networkidle' });
    const focused = () =>
      page.evaluate(() => {
        const el = document.activeElement;
        return el?.matches('.board__filter input') ? (el as HTMLInputElement).value : null;
      });
    let value: string | null = null;
    for (let i = 0; i < 60 && !value; i++) {
      await page.keyboard.press('Tab');
      value = await focused();
    }
    expect(value, 'Tab comes to the chosen tag').toBe('vse');

    const translate = (v: string) => tag(page, v).evaluate((el) => getComputedStyle(el).translate);
    const still = await translate('fotky');
    await page.keyboard.press('ArrowRight');
    const akce = page.locator('.board__filter input[value="akce"]');
    await expect(akce).toBeFocused();
    await expect(akce).toBeChecked();
    await expect.poll(() => translate('akce'), 'the tag rises toward the light').not.toBe(still);
    expect(
      await tag(page, 'akce').evaluate((el) => getComputedStyle(el).outlineStyle),
      'and draws its ring',
    ).not.toBe('none');
    const shown = await shownKinds(page);
    expect(shown.length).toBeGreaterThan(0);
    for (const kind of shown) expect(kind).toBe('akce');
  });

  test('a pile shows no photo until its album has one published', async ({ page }) => {
    // the content as production has it: the lab build served here shows draft photos too, so this
    // reads the production build playwright.config.ts makes first
    const gallery = JSON.parse(readFileSync('src/content/gallery.json', 'utf8')) as Record<
      string,
      { fotky: { draft?: boolean }[] }
    >;
    const published = (album: string) =>
      (gallery[album]?.fotky ?? []).filter((photo) => !photo.draft).length;
    const built = productionPage(routes.news);
    await page.setContent(built.replace(/<script[\s\S]*?<\/script>/g, ''));
    const piles = await page.locator('.board__item--prints').evaluateAll((els) =>
      els.map((el) => ({
        href: el.querySelector('a[href^="/aktuality/"]')!.getAttribute('href')!,
        photos: el.querySelectorAll('.m-instax img').length,
        drawings: el.querySelectorAll('.m-instax .drawing').length,
      })),
    );
    const piled = articles.filter((a) => a.stitek === 'fotky' && !a.draft);
    expect(piles).toHaveLength(piled.length);
    for (const pile of piles) {
      const article = piled.find((a) => routes.article(a.id) === pile.href)!;
      // an article names its album; one that does not takes the camp of its year (lib/board.ts)
      const album = article.album ?? `tabor-${article.datum.slice(0, 4)}`;
      const photos = Math.min(3, published(album));
      expect(pile.photos, `${article.id}: published photos of ${album}`).toBe(photos);
      expect(pile.drawings, `${article.id}: drawings without them`).toBe(photos ? 0 : 3);
    }
  });
});

// sizes reads the viewport, not the engine: one project is enough
test('a photo in a pile asks for the width it shows at (390, 640 and 1440 px)', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-390', 'one project is enough');
  await open(page);
  for (const width of [390, 640, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const prints = await page.locator('.board-prints img[srcset]').evaluateAll((imgs) =>
      imgs.map((img) => ({
        srcset: img.getAttribute('srcset')!,
        sizes: img.getAttribute('sizes')!,
        shown: img.getBoundingClientRect().width,
      })),
    );
    expect(prints.length, `${width}: a pile with a photo`).toBeGreaterThan(0);
    for (const print of prints) {
      const widths = print.srcset.split(',').map((c) => c.trim().split(/\s+/)[1]);
      expect(widths).toEqual(['320w', '480w', '640w']);
      const said = (await sizesInPx(page, print.sizes))!;
      expect(
        said / print.shown,
        `${width}: sizes ${print.sizes} for ${print.shown} px`,
      ).toBeGreaterThan(0.8);
      expect(
        said / print.shown,
        `${width}: sizes ${print.sizes} for ${print.shown} px`,
      ).toBeLessThan(1.25);
    }
  }
});
