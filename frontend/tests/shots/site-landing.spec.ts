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
  test('the landing is short', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    expect(height).toBeLessThanOrEqual(6 * 900);
  });

  test('about the camp and one day stand side by side on a wide page', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, '/o-nas/');
    const [about, day] = await page.evaluate(() =>
      ['#o-tabore', '#den'].map((sel) => {
        const box = document.querySelector(sel)!.getBoundingClientRect();
        return { left: box.left, right: box.right, top: box.top };
      }),
    );
    expect(day!.left).toBeGreaterThanOrEqual(about!.right);
    expect(Math.abs(day!.top - about!.top)).toBeLessThan(4);
  });

  test('the frond keeps clear of the words beside it', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, '/o-nas/');
    const m = await page.evaluate(() => {
      const heading = document.querySelector('#den h2')!;
      const range = document.createRange();
      range.selectNodeContents(heading);
      const words = range.getBoundingClientRect();
      const leaves = [...document.querySelectorAll('.about__leaf .m__paper')].map((leaf) =>
        leaf.getBoundingClientRect(),
      );
      return leaves.map((leaf) => ({
        left: leaf.left,
        bottom: leaf.bottom,
        right: words.right,
        top: words.top,
      }));
    });
    for (const leaf of m) {
      expect(leaf.left >= leaf.right || leaf.bottom <= leaf.top).toBe(true);
    }
  });

  test('an unconfirmed day leaves the whole width to the camp', async () => {
    const built = productionPage('/o-nas/');
    const hasDay = /<section[^>]* id="?den"?/.test(built);
    expect(/class="about-pair about-pair--two"/.test(built)).toBe(hasDay);
    expect(/<div class="about-pair__day"/.test(built)).toBe(hasDay);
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

  test('the landing keeps hero, card, about and gallery and lost the day, the team and the way on', async ({
    page,
  }) => {
    await open(page);
    for (const kept of ['.hero', '#termin', '#o-tabore', '#galerie']) {
      await expect(page.locator(kept), kept).toHaveCount(1);
    }
    await expect(page.locator('main a[href="/o-nas/"]')).toHaveCount(1);
    for (const gone of ['#den', '#tym', '#do-tymu', '.landing-links', '#akce']) {
      await expect(page.locator(gone), gone).toHaveCount(0);
    }
  });
});
