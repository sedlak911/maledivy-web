import { expect, test, type Page } from './base';

/**
 * The camp board (P26, plan 3D): a cardboard board, the articles pinned to it as notes, the events
 * as posters, the galleries as piles of prints. Here against the lab's own hand-written pieces.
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

test('no word lies on the cardboard', async ({ page }) => {
  await open(page);
  const bare = await page.evaluate(() => {
    const out: string[] = [];
    const boards = document.querySelectorAll('.board__surface');
    for (const board of boards) {
      const walker = document.createTreeWalker(board, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!node.textContent!.trim()) continue;
        if (!node.parentElement!.closest('.m-paper, figcaption'))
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
  for (const n of desktop) expect(n).toBe(2);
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
