import { expect, type Page, test } from '@playwright/test';
import { contrastRatio } from '../../tools/lib/contrast';

/** The real pages: what a parent gets, on the paths production serves. */
async function open(page: Page, path = '/') {
  await page.goto(path, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
}

/** the integration puts no-break spaces into text, which a parent cannot tell from spaces */
const plain = (text: string | null) => (text ?? '').replace(/\u00a0/g, ' ');

test.describe('the sheet', () => {
  test('the sheet carries no filter, mask or clip-path', async ({ page }) => {
    await open(page);
    const s = await page.evaluate(() => {
      const sheet = document.querySelector('.sheet')!;
      const chain: Element[] = [];
      for (let el: Element | null = sheet; el; el = el.parentElement) chain.push(el);
      const css = getComputedStyle(sheet);
      return {
        chain: chain.map((el) => {
          const c = getComputedStyle(el);
          return [c.filter, c.maskImage, c.clipPath, c.transform].join(' ');
        }),
        shadow: css.boxShadow,
        width: css.maxInlineSize,
        edge: getComputedStyle(sheet.querySelector('.sheet__edge')!).maskImage,
      };
    });
    for (const effects of s.chain) expect(effects).toBe('none none none none');
    expect(s.shadow).not.toBe('none');
    expect(s.width).toBe('1152px');
    expect(s.edge).not.toBe('none');
  });
});

test.describe('the navigation', () => {
  const parts = ['.site-nav__home', '.site-nav__cta', '.site-nav__toggle'];

  for (const [width, height] of [
    [360, 740],
    [390, 844],
    [768, 900],
  ]) {
    test(`it stays in one piece at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      const rects = await page.evaluate(
        (sels) =>
          sels.map((sel) => {
            const r = document.querySelector(sel)!.getBoundingClientRect();
            return { left: r.left, right: r.right, width: r.width, height: r.height };
          }),
        parts,
      );
      for (const r of rects) {
        expect(r.left).toBeGreaterThanOrEqual(0);
        expect(r.right).toBeLessThanOrEqual(width);
      }
      expect(rects[0].right, 'logo and button').toBeLessThanOrEqual(rects[1].left);
      expect(rects[1].right, 'button and menu').toBeLessThanOrEqual(rects[2].left);
      for (const r of rects.slice(1)) {
        expect(r.width).toBeGreaterThanOrEqual(44);
        expect(r.height).toBeGreaterThanOrEqual(44);
      }
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test('from 1200 the items are in the bar, below it behind the button', async ({ page }) => {
    await page.setViewportSize({ width: 1200, height: 800 });
    await open(page);
    await expect(page.locator('.site-nav__items')).toBeVisible();
    await expect(page.locator('.site-nav__toggle')).toBeHidden();
    const row = await page.evaluate(() => {
      const tops = [...document.querySelectorAll('.site-nav__items a')].map(
        (a) => a.getBoundingClientRect().top,
      );
      return new Set(tops).size;
    });
    expect(row, 'the items do not wrap').toBe(1);
    await page.setViewportSize({ width: 1199, height: 800 });
    await expect(page.locator('.site-nav__items')).toBeHidden();
    await expect(page.locator('.site-nav__toggle')).toBeVisible();
  });

  test('the bar is 72 px and sticks to the top', async ({ page }) => {
    await open(page);
    const s = await page.evaluate(() => {
      const css = getComputedStyle(document.querySelector('.site-nav')!);
      return { position: css.position, top: css.top, height: css.blockSize };
    });
    expect(s).toEqual({ position: 'sticky', top: '0px', height: '72px' });
  });

  test('an anchor does not land under the sticky navigation', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page);
    const gap = await page.evaluate(async () => {
      const target = document.createElement('section');
      target.id = 'kontrola';
      target.style.cssText = 'margin-block: 200svh; block-size: 100px';
      document.querySelector('.sheet')!.append(target);
      location.hash = 'kontrola';
      await new Promise(requestAnimationFrame);
      await new Promise(requestAnimationFrame);
      const nav = document.querySelector('.site-nav')!.getBoundingClientRect();
      return target.getBoundingClientRect().top - nav.bottom;
    });
    expect(gap).toBeGreaterThanOrEqual(8);
  });

  test('a long menu scrolls on a short screen, its last link in reach', async ({ page }) => {
    await page.setViewportSize({ width: 640, height: 360 });
    await open(page);
    await page.click('.site-nav__toggle');
    const last = page.locator('#site-menu .ui-link').last();
    await last.scrollIntoViewIfNeeded();
    await expect(last).toBeInViewport();
    const bottom = await page.evaluate(
      () => document.querySelector('#site-menu')!.getBoundingClientRect().bottom,
    );
    expect(bottom).toBeLessThanOrEqual(360);
  });

  test('the menu has every item the bar has', async ({ page }) => {
    await open(page);
    const hrefs = (sel: string) =>
      page.locator(sel).evaluateAll((links) => links.map((a) => a.getAttribute('href')));
    const bar = await hrefs('.site-nav__items a');
    expect(bar).toEqual(await hrefs('#site-menu a'));
    expect(bar).toEqual(expect.arrayContaining(['/#pro-rodice', '/galerie/', '/kontakt/']));
  });
});

test.describe('the footer', () => {
  test('it names the organiser and a person to call', async ({ page }) => {
    await open(page);
    const text = plain(await page.locator('.site-footer').textContent());
    for (const part of ['Dětský tábor MaléDivy z.s.', '14185946', 'Borač', '736 210 687']) {
      expect(text).toContain(part);
    }
    await expect(page.locator('.site-footer a[href="tel:+420736210687"]')).toHaveCount(1);
    await expect(page.locator('.site-footer a[href="mailto:dtmaledivy@gmail.com"]')).toHaveCount(1);
  });

  test('the palm stays clear of the words', async ({ page }) => {
    await open(page);
    const overlaps = await page.evaluate(() => {
      const palm = document.querySelector('.site-footer__palm')!.getBoundingClientRect();
      return [...document.querySelectorAll('.site-footer :is(h2, p, li)')]
        .map((el) => {
          const range = document.createRange();
          range.selectNodeContents(el);
          return range.getBoundingClientRect();
        })
        .filter(
          (r) =>
            r.left < palm.right &&
            r.right > palm.left &&
            r.top < palm.bottom &&
            r.bottom > palm.top,
        ).length;
    });
    expect(overlaps).toBe(0);
  });

  test('it is deep paper with readable text', async ({ page }) => {
    await open(page);
    const s = await page.evaluate(() => {
      const hex = (v: string) =>
        `#${v
          .match(/\d+/g)!
          .slice(0, 3)
          .map((n) => (+n).toString(16).padStart(2, '0'))
          .join('')}`;
      const footer = document.querySelector('.site-footer')!;
      const css = getComputedStyle(footer);
      return {
        dark: footer.classList.contains('on-dark'),
        text: hex(css.color),
        paper: hex(css.backgroundColor),
      };
    });
    expect(s.dark).toBe(true);
    expect(contrastRatio(s.text, s.paper)).toBeGreaterThanOrEqual(4.5);
  });
});

test('the 404 stays bare: no navigation, no footer', async ({ page }) => {
  await open(page, '/404.html');
  await expect(page.locator('.site-nav')).toHaveCount(0);
  await expect(page.locator('.site-footer')).toHaveCount(0);
});
