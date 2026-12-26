/**
 * Guards the story page and the landing page; the shared setup is in site-fixtures.ts.
 */
import { expect, test } from './base';
import { productionPage } from './helpers';
import { open, plain } from './site-fixtures';

/**
 * The year's story and its rip left the landing page (PRODUCT.md: they belong to the year's page,
 * step 4); until then the lab lays them out between two sheets, as the landing did with a theme.
 */
const STORY = '/lab/pribeh/';

test.describe('the story', () => {
  test('the story lies between the camp and the gallery', async ({ page }) => {
    await open(page, STORY);
    const order = await page.evaluate(() => {
      const [about, pribeh, gallery] = ['#o-tabore', '#pribeh', '#galerie'].map((sel) =>
        document.querySelector(sel),
      );
      const follows = (a: Element, b: Element) =>
        Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
      const sheets = [...document.querySelectorAll('.sheet')];
      return {
        order: follows(about!, pribeh!) && follows(pribeh!, gallery!),
        sheets: sheets.length,
        between: follows(sheets[0]!, pribeh!) && follows(pribeh!, sheets[1]!),
        firstHasAbout: sheets[0]!.contains(about),
        secondHasGallery: sheets[1]!.contains(gallery),
      };
    });
    expect(order).toEqual({
      order: true,
      sheets: 2,
      between: true,
      firstHasAbout: true,
      secondHasGallery: true,
    });
  });

  for (const width of [320, 390, 1024, 1440]) {
    test(`one rip, full bleed at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await open(page, STORY);
      await expect(page.locator('.rip')).toHaveCount(1);
      const m = await page.evaluate(() => {
        const hole = document.querySelector('.rip__hole')!.getBoundingClientRect();
        return {
          left: hole.left,
          right: hole.right,
          page: document.documentElement.clientWidth,
          scroll: document.documentElement.scrollWidth,
        };
      });
      expect(m.left).toBeLessThanOrEqual(0);
      expect(m.right).toBeGreaterThanOrEqual(m.page);
      expect(m.scroll).toBeLessThanOrEqual(m.page);
    });
  }

  test('the card is tucked under the tear and the map lies across the edge', async ({ page }) => {
    await open(page, STORY);
    const m = await page.evaluate(() => {
      const box = (sel: string) => document.querySelector(sel)!.getBoundingClientRect();
      const hole = box('.rip__hole');
      return {
        holeTop: hole.top,
        holeBottom: hole.bottom,
        card: box('.pribeh__card').top,
        map: box('.pribeh__map').bottom,
      };
    });
    expect(m.card).toBeLessThan(m.holeTop);
    expect(m.map).toBeGreaterThan(m.holeBottom);
  });

  test('the words lie on paper', async ({ page }) => {
    await open(page, STORY);
    const heading = page.locator('#pribeh h2');
    await expect(heading).toHaveClass(/theme-word/);
    expect(await heading.evaluate((el) => getComputedStyle(el).fontFamily)).toMatch(/pirata/i);
    const bare = await page
      .locator('#pribeh :is(h2, p)')
      .evaluateAll((els) =>
        els.filter((el) => !el.closest('.m-paper')).map((el) => el.textContent),
      );
    expect(bare).toEqual([]);
    await expect(page.locator('#pribeh')).toContainText('Návrh, čeká na potvrzení');
    await expect(page.locator('#pribeh')).toHaveAttribute('data-theme-sample', '');
  });

  test('the theme says nothing it was not given', async ({ page }) => {
    await open(page, STORY);
    const words = await page
      .locator('#pribeh')
      .evaluate((el) => (el as HTMLElement).innerText.replace(/\s+/g, ' ').trim());
    expect(plain(words)).toBe(
      'Návrh, čeká na potvrzení Příběh ročníku Tady bude příběh ročníku. Téma a text dodá majitel.',
    );
  });

  test('the production page has no rip and no story', async ({ page }) => {
    const built = productionPage('/');
    expect(built.match(/class="sheet(?: [^"]*)?"/g)?.length).toBe(1);
    expect(built).not.toContain('class="rip');
    expect(built).not.toContain('id="pribeh"');
    expect(built).not.toContain('Příběh ročníku');
    // nor has the lab build, which does show a draft theme: a rip would part the grid of notes
    await open(page);
    await expect(page.locator('.rip, #pribeh')).toHaveCount(0);
    await expect(page.locator('.sheet')).toHaveCount(1);
  });
});

test.describe('the landing page', () => {
  test('the landing is no longer than its content needs', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const m = await page.evaluate(() => ({
      page: document.documentElement.scrollHeight,
      // the day at camp is one window that stays while the scroll plays it (ADR 0042)
      day: document.querySelector('.day-stage')!.getBoundingClientRect().height,
    }));
    expect(m.day).toBeLessThanOrEqual(4.5 * 900);
    expect(m.page - m.day).toBeLessThanOrEqual(7.5 * 900);
  });

  // a visitor's report, 2026-12-22: between two parts of the day there was a gap with no words, as
  // long as one notch of a mouse wheel, so the page seemed to jump over the change
  test('the day always has a whole card to read, also where one part gives way to the next', async ({
    page,
  }) => {
    await open(page);
    const gaps = await page.evaluate(async () => {
      const stage = document.querySelector<HTMLElement>('.day-stage')!;
      const top = stage.getBoundingClientRect().top + window.scrollY;
      const length = stage.offsetHeight - window.innerHeight;
      const words = [...stage.querySelectorAll('.day-stage__word')];
      const out: string[] = [];
      for (let y = 0; y <= length; y += 30) {
        window.scrollTo({ top: top + y, behavior: 'instant' });
        await new Promise((next) => requestAnimationFrame(() => requestAnimationFrame(next)));
        const best = Math.max(...words.map((word) => +getComputedStyle(word).opacity));
        if (best < 0.98) out.push(`${y} px: ${best.toFixed(2)}`);
      }
      return out;
    });
    expect(gaps).toEqual([]);
  });

  // a browser that cannot play the scene (older Safari), and a visitor who wants no motion, get the
  // whole day as notes: five of them, and never a hole beside the last one
  test('the day laid out as notes fills its last row', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page);
    for (const [width, rows] of [
      [390, 5],
      [768, 3],
      [1024, 1],
      [1440, 1],
    ] as const) {
      await page.setViewportSize({ width, height: 900 });
      const m = await page.locator('.day-stage__words').evaluate((list) => {
        const box = list.getBoundingClientRect();
        const { paddingRight } = getComputedStyle(list);
        const words = [...list.children].map((word) => {
          const r = word.getBoundingClientRect();
          return { top: Math.round(r.top), right: r.right, text: word.querySelector('p')! };
        });
        return {
          rows: new Set(words.map(({ top }) => top)).size,
          hole: Math.round(box.right - parseFloat(paddingRight) - words.at(-1)!.right),
          narrowest: Math.min(...words.map(({ text }) => text.getBoundingClientRect().width)),
        };
      });
      expect(m.rows, `${width} px`).toBe(rows);
      expect(m.hole, `${width} px: beside the evening`).toBeLessThanOrEqual(1);
      expect(m.narrowest, `${width} px: a line of words`).toBeGreaterThanOrEqual(120);
    }
  });

  test('parents, their questions and the whole team have a page of their own', async ({ page }) => {
    await open(page);
    await expect(page.locator('.parents')).toHaveCount(0);
    await expect(page.locator('.faq-list')).toHaveCount(0);
    await expect(page.locator('.team')).toHaveCount(0);
    await open(page, '/pro-rodice/');
    await expect(page.locator('.parents')).toHaveCount(1);
    await expect(page.locator('.faq-list')).toHaveCount(1);
    await expect(page.locator('.team')).toHaveCount(0);
    await open(page, '/o-nas/');
    await expect(page.locator('.team__instructors')).toHaveCount(1);
  });

  test('the page about us does not recruit: the team is full', async ({ page }) => {
    // owner's review P5: there are leaders enough for next year
    await open(page, '/o-nas/');
    await expect(page.locator('#do-tymu')).toHaveCount(0);
    await expect(page.locator('main')).not.toContainText('do týmu');
  });

  test('the landing keeps hero, card, about and gallery and shows the day', async ({ page }) => {
    await open(page);
    for (const kept of ['.hero', '#termin', '#o-tabore', '#den', '#galerie', '#kroky']) {
      await expect(page.locator(kept), kept).toHaveCount(1);
    }
    await expect(page.locator('main a[href^="/o-nas/"]')).not.toHaveCount(0);
    // the whole team with its names, and joining it, are on no landing page
    for (const gone of ['#tym', '#do-tymu', '.landing-links', '#akce']) {
      await expect(page.locator(gone), gone).toHaveCount(0);
    }
  });
});
