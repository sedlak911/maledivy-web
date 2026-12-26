/**
 * Guards the frame around every page: navigation, footer, the bar on top and the top and foot of
 * the page; the shared setup is in site-fixtures.ts.
 */
import sharp from 'sharp';
import { expect, test, type Page } from './base';
import { formatKc, formatTermin } from '../../src/lib/format';
import { contrastRatio } from '../../tools/lib/contrast';
import { animatedProps, clickInBar, settled } from './helpers';
import {
  camp,
  content,
  expanded,
  noNotice,
  noticeShown,
  open,
  openWithBar,
  plain,
  preparing,
  rgb,
  site,
} from './site-fixtures';

test.describe('the navigation', () => {
  const parts = ['.site-nav__home', '.site-nav__cta', '.site-nav__toggle'];

  for (const [width, height] of [
    [320, 568],
    [360, 740],
    [390, 844],
    [768, 900],
    [1200, 800],
  ]) {
    test(`it stays in one piece at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      // from 1200 the items stand in the bar where the menu button was
      const order =
        width >= 1200 ? ['.site-nav__home', '.site-nav__items', '.site-nav__cta'] : parts;
      const rects = await page.evaluate(
        (sels) =>
          sels.map((sel) => {
            const r = document.querySelector(sel)!.getBoundingClientRect();
            return { left: r.left, right: r.right, width: r.width, height: r.height };
          }),
        order,
      );
      for (const r of rects) {
        expect(r.left).toBeGreaterThanOrEqual(0);
        expect(r.right).toBeLessThanOrEqual(width);
      }
      expect(rects[0].right, 'logo and the next part').toBeLessThanOrEqual(rects[1].left);
      expect(rects[1].right, 'the next two parts').toBeLessThanOrEqual(rects[2].left);
      for (const r of width >= 1200 ? [rects[2]] : rects.slice(1)) {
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
      // the words, not their boxes: the button of Info is a box of another height
      const tops = [
        ...document.querySelectorAll(
          '.site-nav__items > ul > li > a, .site-nav__items > ul > li > .info-menu > button',
        ),
      ].map((item) => {
        const words = document.createRange();
        words.selectNodeContents(item);
        return Math.round(words.getBoundingClientRect().top);
      });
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
    await openWithBar(page);
    await clickInBar(page, '.site-nav__toggle');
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
    // the bar's Info is a button: its links are on the cartons
    const bar = await hrefs('.site-nav__items a');
    expect(bar).toEqual(await hrefs('#site-menu a'));
    expect(bar).toEqual(
      expect.arrayContaining(['/pro-rodice/', '/galerie/', '/kontakty/', '/ke-stazeni/']),
    );
  });

  test('the bar: five items and Přihlášení, the logo leads home', async ({ page }) => {
    await page.setViewportSize({ width: 1200, height: 800 });
    await openWithBar(page);
    const items = page.locator(
      '.site-nav__items > ul > li > a, .site-nav__items > ul > li > .info-menu > button',
    );
    await expect(items).toHaveText(['Tábor 2027', 'Nástěnka', 'Fotogalerie', 'O nás', 'Informace']);
    const info = page.locator('.site-nav__items .info-menu > button');
    await expect(info).toHaveAttribute('popovertarget', /.+/);
    expect(await expanded(page, '.site-nav__items .info-menu > button')).toBe(false);
    await clickInBar(page, '.site-nav__items .info-menu > button');
    expect(await expanded(page, '.site-nav__items .info-menu > button')).toBe(true);
    const cta = page.locator('.site-nav__cta');
    await expect(cta).toHaveText('Přihláška');
    await expect(cta).toHaveAttribute('href', '/prihlaska/');
    await expect(page.locator('.site-nav__home')).toHaveAttribute('href', '/');
  });

  test('Info drops four cartons on strings under it', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openWithBar(page);
    const info = page.locator('.site-nav__items .info-menu > button');
    await clickInBar(page, '.site-nav__items .info-menu > button');
    const panel = page.locator('.info-menu__panel');
    await expect(panel).toBeVisible();
    await expect(panel.locator('a')).toHaveText(['Kontakty', 'Ke stažení', 'Pro rodiče', 'Kokosy']);
    await settled(page, '.info-menu');
    const button = (await info.boundingBox())!;
    const box = (await panel.boundingBox())!;
    const middle = (b: { x: number; width: number }) => b.x + b.width / 2;
    // gravity lines them up: centred under the button, one axis for all of them (owner's review P2)
    expect(Math.abs(middle(box) - middle(button)), 'centred under the button').toBeLessThanOrEqual(
      2,
    );
    for (const tag of await panel.locator('.info-menu__tag').all()) {
      expect(Math.abs(middle((await tag.boundingBox())!) - middle(button))).toBeLessThanOrEqual(2);
    }
    expect(box.y, 'under the bar').toBeGreaterThanOrEqual(72);
    expect(box.x + box.width, 'all of it in the window').toBeLessThanOrEqual(1440);
    const onPaperOnCarton = await panel
      .locator('a')
      .evaluateAll((links) =>
        links.map((a) => Boolean(a.closest('.m-paper')?.parentElement?.closest('.m-cardboard'))),
      );
    expect(onPaperOnCarton).toEqual([true, true, true, true]);
    for (const row of await panel.locator('.info-menu__row').all()) {
      await expect(row.locator('.info-menu__string'), 'two strings to each carton').toHaveCount(2);
    }
  });

  test('the cartons fall one after another, and quickly', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openWithBar(page);
    await clickInBar(page, '.site-nav__items .info-menu > button');
    const falls = await page.locator('.info-menu__fall').evaluateAll((pieces) =>
      pieces.map((piece) => {
        const css = getComputedStyle(piece);
        const props = css.transitionProperty.split(',').map((p) => p.trim());
        const at = props.indexOf('translate');
        const ms = (list: string) => {
          const value = list.split(',')[at]!.trim();
          return value.endsWith('ms') ? parseFloat(value) : parseFloat(value) * 1000;
        };
        return { delay: ms(css.transitionDelay), duration: ms(css.transitionDuration) };
      }),
    );
    expect(falls).toHaveLength(4);
    for (let i = 1; i < falls.length; i++) {
      expect(falls[i]!.delay, 'each a little after the one above').toBeGreaterThan(
        falls[i - 1]!.delay,
      );
    }
    const last = falls.at(-1)!;
    expect(last.delay + last.duration, 'all down within half a second').toBeLessThanOrEqual(500);
  });

  test('without anchor positioning the panel still hangs under the bar', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openWithBar(page);
    // what such a browser gets: no @supports block about anchors, no declaration with anchor() in
    // it (a shorthand goes whole), and the @supports not blocks about anchors
    await page.evaluate(() => {
      const fallback: string[] = [];
      const walk = (list: CSSRuleList, parent: CSSStyleSheet | CSSGroupingRule) => {
        for (let i = list.length - 1; i >= 0; i--) {
          const rule = list[i]!;
          if (rule instanceof CSSSupportsRule && /anchor/.test(rule.conditionText)) {
            if (/^\s*not\b/.test(rule.conditionText)) {
              fallback.push(...[...rule.cssRules].map((inner) => inner.cssText));
            }
            parent.deleteRule(i);
          } else if (rule instanceof CSSStyleRule) {
            for (const m of rule.style.cssText.matchAll(/([a-z-]+)\s*:[^;]*anchor\(/g)) {
              rule.style.removeProperty(m[1]!);
            }
            walk(rule.cssRules, rule);
          } else if ('cssRules' in rule) {
            walk((rule as CSSGroupingRule).cssRules, rule as CSSGroupingRule);
          }
        }
      };
      for (const sheet of document.styleSheets) walk(sheet.cssRules, sheet);
      const style = document.createElement('style');
      style.textContent = `@layer components { ${fallback.join('\n')} }`;
      document.head.append(style);
    });
    await clickInBar(page, '.site-nav__items .info-menu > button');
    await settled(page, '.info-menu');
    const box = (await page.locator('.info-menu__panel').boundingBox())!;
    expect(box.y, 'under the bar, not over it').toBeGreaterThanOrEqual(72);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(1440);
  });

  test('Info works from the keyboard and closes after a link', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const info = page.locator('.site-nav__items .info-menu > button');
    await info.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('.info-menu__panel')).toBeVisible();
    for (const name of ['Kontakty', 'Ke stažení', 'Pro rodiče', 'Kokosy']) {
      await page.keyboard.press('Tab');
      await expect(page.locator(':focus')).toHaveText(name);
    }
    await page.keyboard.press('Escape');
    await expect(page.locator('.info-menu__panel')).toBeHidden();
    await expect(info).toBeFocused();
    await clickInBar(page, '.site-nav__items .info-menu > button');
    await page.locator('.info-menu__panel a', { hasText: 'Kontakty' }).click();
    await expect(page).toHaveURL(/\/kontakty\/$/);
    await expect(page.locator('.info-menu__panel')).toBeHidden();
  });

  test('a link on a carton closes the panel by itself, before the page goes', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openWithBar(page);
    await clickInBar(page, '.site-nav__items .info-menu > button');
    // the head script closes a popover whose link was clicked (ADR 0005)
    const closed = await page.evaluate(() => {
      const link = document.querySelector<HTMLAnchorElement>('.info-menu__panel a')!;
      link.addEventListener('click', (e) => e.preventDefault(), { once: true });
      link.click();
      return !document.querySelector('.info-menu__panel')!.matches(':popover-open');
    });
    expect(closed).toBe(true);
  });

  test('the focus ring of a carton link is whole', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await page.locator('.site-nav__items .info-menu > button').focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    const m = await page.evaluate(() => {
      const link = document.activeElement!;
      // the ring goes round the whole tag, which nothing masks (DESIGN.md § Navigace)
      const ring = link.closest('.info-menu__tag')!;
      const css = getComputedStyle(ring);
      const reach = parseFloat(css.outlineWidth) + parseFloat(css.outlineOffset);
      const r = ring.getBoundingClientRect();
      const cut: string[] = [];
      for (let el = ring.parentElement; el && el !== document.body; el = el.parentElement) {
        const c = getComputedStyle(el);
        if (c.overflow !== 'visible' || c.clipPath !== 'none' || c.maskImage !== 'none') {
          cut.push(el.className);
        }
      }
      return {
        style: css.outlineStyle,
        cut,
        inside:
          r.left - reach >= 0 &&
          r.top - reach >= 0 &&
          r.right + reach <= innerWidth &&
          r.bottom + reach <= innerHeight,
      };
    });
    expect(m).toEqual({ style: 'solid', cut: [], inside: true });
  });

  test('the cartons move only by translate and opacity', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openWithBar(page);
    await page.addStyleTag({ content: ':root { --dur-base: 2s; --dur-swing: 4s; }' });
    await clickInBar(page, '.site-nav__items .info-menu > button');
    const props = await animatedProps(page, '.info-menu');
    expect(props).toContain('translate');
    // two strings hold a carton level: it falls, it does not swing
    expect(
      props.filter((p) => !['translate', 'opacity', 'display', 'overlay'].includes(p)),
    ).toEqual([]);
  });

  test('on a phone the menu holds four pages, then Info with its four links', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openWithBar(page);
    await expect(page.locator('.site-nav__cta')).toBeVisible();
    await expect(page.locator('.site-nav__cta')).toHaveText('Přihláška');
    await clickInBar(page, '.site-nav__toggle');
    const rows = page.locator('#site-menu :is(.paper-menu__item a, .paper-menu__group)');
    await expect(rows).toHaveText([
      'Tábor 2027',
      'Nástěnka',
      'Fotogalerie',
      'O nás',
      'Informace',
      'Kontakty',
      'Ke stažení',
      'Pro rodiče',
      'Kokosy',
    ]);
    await expect(page.locator('#site-menu .paper-menu__group a')).toHaveCount(0);
    await expect(page.locator('#site-menu .paper-menu__item a')).toHaveCount(8);
    // all of it on one screen, the settings too: nothing to scroll for
    const sheet = page.locator('#site-menu .paper-menu__sheet');
    const hidden = await sheet.evaluate((el) => el.scrollHeight - el.clientHeight);
    expect(hidden).toBeLessThanOrEqual(0);
  });
});

test.describe('the footer', () => {
  test('it carries the logo, which leads home', async ({ page }) => {
    // owner's review P6
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await open(page, '/o-nas/');
      const home = page.locator('.site-footer a.site-footer__home');
      await expect(home).toHaveAttribute('href', '/');
      await expect(home.locator('.logo--nav')).toHaveCount(1);
      await home.scrollIntoViewIfNeeded();
      await expect(home).toBeVisible();
      const [logo, palm, footer] = await page.evaluate(() =>
        ['.site-footer__home', '.site-footer__palm', '.site-footer'].map((sel) => {
          const r = document.querySelector(sel)!.getBoundingClientRect();
          return { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
        }),
      );
      expect(logo!.top, `inside the footer at ${width}`).toBeGreaterThanOrEqual(footer!.top);
      const apart =
        logo!.right <= palm!.left ||
        logo!.left >= palm!.right ||
        logo!.bottom <= palm!.top ||
        logo!.top >= palm!.bottom;
      expect(apart, `clear of the palm at ${width}`).toBe(true);
    }
  });

  test('it names the organiser and a person to call', async ({ page }) => {
    await open(page);
    const text = plain(await page.locator('.site-footer').textContent());
    for (const part of ['Dětský tábor MaléDivy z. s.', '14185946', '736 210 687']) {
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

test('the note in the footer lines up with its columns', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  const left = await page.evaluate(() =>
    ['.site-footer__columns', '.site-footer__note'].map(
      (sel) => document.querySelector(sel)!.getBoundingClientRect().left,
    ),
  );
  expect(left[1]).toBe(left[0]);
});

test.describe('the bar on top', () => {
  /** an open notice keeps the bar's edge in behind it (one piece, one torn edge): closed, it tears */
  const openClosed = async (page: Page, path: string) => {
    await open(page, path);
    if (noticeShown) {
      await clickInBar(page, '.notice-bar [data-notice-close]');
      await expect(page.locator('.notice-bar')).toBeHidden();
    }
  };
  const edges = (page: Page) =>
    page.evaluate(() => ({
      plate: document.querySelector('.site-nav__plate')!.getBoundingClientRect().bottom,
      strip: document.querySelector('.site-nav__strip')!.getBoundingClientRect().bottom,
    }));

  test('the bar is never a straight line: torn at the top, down the page and on a short page', async ({
    page,
  }) => {
    // owner, 2026-12-18: the edge used to hide at the top of a page and on one too short to scroll
    await page.setViewportSize({ width: 1024, height: 3000 });
    await openClosed(page, '/kontakty/');
    const depth = await page.evaluate(() =>
      parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--edge-torn-depth')),
    );
    const short = await edges(page);
    expect(short.strip - short.plate, 'a page too short to scroll').toBeCloseTo(depth, 0);
    await page.setViewportSize({ width: 1024, height: 800 });
    // the notice stays closed from the page before
    await open(page, '/pro-rodice/');
    for (const y of [0, 4, 400, 0]) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y);
      const now = await edges(page);
      expect(now.strip - now.plate, `at ${y} px of scroll`).toBeCloseTo(depth, 0);
    }
  });

  test('at the top the notice runs on from the bar: same grain, no seam of shadow', async ({
    page,
  }) => {
    test.skip(!noticeShown, noNotice);
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, '/kontakty/');
    const plate = await page.evaluate(
      () => getComputedStyle(document.querySelector('.site-nav__plate')!).backgroundImage,
    );
    expect(plate).toContain('grain');
    const [nav, notice] = await page.evaluate(() => [
      document.querySelector('.site-nav__plate')!.getBoundingClientRect().bottom,
      document.querySelector('.notice-bar__row')!.getBoundingClientRect().bottom,
    ]);
    const clip = { x: 300, y: nav! - 6, width: 40, height: Math.min(14, notice! - nav! + 6) };
    const { data, info } = await sharp(await page.screenshot({ clip }))
      .removeAlpha()
      .greyscale()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const rows = Array.from({ length: info.height }, (_, y) => {
      let sum = 0;
      for (let x = 0; x < info.width; x++) sum += data[y * info.width + x]!;
      return sum / info.width;
    });
    expect(Math.max(...rows) - Math.min(...rows)).toBeLessThan(6);
  });

  test('the notice continues the bar: no board, the same paper, no gap', async ({ page }) => {
    await open(page, '/lab/sections/');
    await expect(page.locator('.notice-bar .m-cardboard')).toHaveCount(0);
    const info = page.locator('[data-notice="ukazka-info"]');
    await expect(info).toHaveCount(1);
    const [paper, cream] = await page.evaluate(() => [
      getComputedStyle(
        document.querySelector(
          '[data-notice="ukazka-info"] .notice-bar__label > .m__lift > .m__paper',
        )!,
      ).backgroundColor,
      getComputedStyle(document.documentElement).getPropertyValue('--paper-cream').trim(),
    ]);
    expect(paper).toBe(rgb(cream));
  });

  test('on a real page the notice starts under the bar, with nothing between', async ({ page }) => {
    test.skip(!noticeShown, noNotice);
    await open(page, '/o-nas/');
    const [bar, notice] = await page.evaluate(() => [
      document.querySelector('.site-nav')!.getBoundingClientRect().bottom,
      document.querySelector('.notice-bar')!.getBoundingClientRect().top,
    ]);
    expect(notice!).toBeLessThanOrEqual(bar!);
  });
});

test.describe('the foot of the page', () => {
  test('the palm stands on the right, where there is room', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const palm = (await page.locator('.site-footer__palm').boundingBox())!;
    expect(palm.x + palm.width / 2).toBeGreaterThan(720);
  });

  test('names the author of the site, and leaves the credit to Claude to the source', async ({
    page,
  }) => {
    await open(page);
    const footer = page.locator('.site-footer');
    expect(plain(await footer.textContent())).toContain('Web vytvořil Dominik Sedlák');
    expect(await footer.textContent()).not.toContain('Claude');
    const html = await page.content();
    expect(html).toMatch(/<!--[^>]*Claude[^>]*-->/);
  });
});

test.describe('the top of the page', () => {
  test("in preparation the card says so and does not send parents to last year's form", async ({
    page,
  }) => {
    test.skip(!preparing, 'the camp is past its preparation; ctaFor has the other states');
    await open(page);
    // the date is made up and says so (ADR 0038)
    await expect(page.locator('#termin [data-ukazka]').first()).toHaveText('ukázka');
    const card = page.locator('#prihlaska .paper-button');
    await expect(card).toHaveText('Zeptat se na termín');
    await expect(card).toHaveAttribute('href', '/kontakty/');
    // the bar always leads to the application page, which says the state itself
    await expect(page.locator('.site-nav__cta')).toHaveText('Přihláška');
    await expect(page.locator('.site-nav__cta')).toHaveAttribute('href', '/prihlaska/');
    const links = await page.evaluate(() =>
      [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')!),
    );
    expect(links.filter((l) => /prihlaska_tabor|docs\.google\.com\/forms/.test(l))).toEqual([]);
  });

  test('the card names the year of an older price', async ({ page }) => {
    test.skip(
      camp.cena?.rok === camp.rok,
      'the price is of the camp year; a fixture has the older',
    );
    await open(page);
    const text = plain(await page.locator('#termin').textContent());
    expect(text).toContain(plain(formatKc(camp.cena.castka)));
    expect(text).toContain(String(camp.cena.rok));
  });

  test('the four states of the card', async ({ page }) => {
    await open(page, '/lab/sections/');
    const card = (name: string) => page.locator(`[data-card="${name}"]`);
    await expect(card('otevrene').locator('.paper-button')).toHaveText('Přihlásit dítě');
    await expect(card('otevrene')).not.toContainText('Termín upřesníme');
    await expect(card('plno').locator('.paper-button')).toHaveText('Zapsat do pořadníku');
    await expect(card('mista').locator('.event-card__sticker')).toHaveText('zbývá 7 míst');
    await expect(card('otevrene').locator('.event-card__sticker')).toHaveCount(0);
    await expect(card('plno').locator('.event-card__sticker')).toHaveCount(0);
  });

  for (const [width, height] of [
    [390, 844],
    [1440, 900],
  ] as const) {
    test(`parent finds date, price and the leader one scroll below the hero at ${width} px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      await page.evaluate(() => {
        const top = document.querySelector('.sheet')!.getBoundingClientRect().top;
        window.scrollTo({ top: top + window.scrollY, behavior: 'instant' });
      });
      // what the card shows: until the owner gives a date and a price, the marked samples
      const sample = camp.ukazka ?? {};
      for (const text of [
        plain(formatTermin(camp.od ?? sample.od, camp.do ?? sample.do)),
        plain(formatKc(sample.cena ?? camp.cena.castka)),
        site.kontakt.jmeno,
      ]) {
        const box = await page.evaluate((wanted) => {
          const walker = document.createTreeWalker(document.querySelector('#termin')!, 4);
          while (walker.nextNode()) {
            const node = walker.currentNode;
            if ((node.textContent ?? '').replace(/\u00a0/g, ' ').includes(wanted)) {
              const r = node.parentElement!.getBoundingClientRect();
              return { top: r.top, bottom: r.bottom };
            }
          }
          return null;
        }, text);
        expect(box, text).not.toBeNull();
        expect(box!.top, text).toBeGreaterThanOrEqual(72); // not under the sticky navigation
        expect(box!.bottom, text).toBeLessThanOrEqual(height);
      }
    });
  }

  test("the button's words sit in the middle of it (R4)", async ({ page }) => {
    for (const path of ['/', '/kontakty/']) {
      await openWithBar(page, path);
      const off = await page.locator('.site-nav__cta').evaluate((el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        const words = [...range.getClientRects()].filter((r) => r.width > 0 && r.height < 40);
        const text = words.reduce((a, b) => (b.width > a.width ? b : a));
        const box = el.getBoundingClientRect();
        return text.top + text.height / 2 - (box.top + box.height / 2);
      });
      expect(Math.abs(off), path).toBeLessThanOrEqual(3);
    }
  });

  test("the footer's shore lies over the sheet, not under it (R8)", async ({ page }) => {
    for (const path of ['/', '/kontakty/']) {
      await open(page, path);
      const top = await page.evaluate(() => {
        const footer = document.querySelector('.site-footer')!;
        const shore = footer.querySelector('.site-footer__shore')!.getBoundingClientRect();
        const sheet = document.querySelector('.page-sheet')!;
        const z = (el: Element) => Number(getComputedStyle(el).zIndex) || 0;
        return {
          reaches: shore.top < footer.getBoundingClientRect().top - 8,
          // of two pieces on the same level the later one, the footer, lies over
          over: z(footer) >= z(sheet),
        };
      });
      expect(top, path).toEqual({ reaches: true, over: true });
    }
  });

  test('no strip of bare sheet shows between the shore and the water', async ({ page }) => {
    for (const width of [390, 800, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await open(page, '/kontakty/');
      const m = await page.evaluate(() => {
        const footer = document.querySelector('.site-footer')!;
        const waves = footer.querySelector('.site-footer__waves')!.getBoundingClientRect();
        // the lowest trough of the light wave, on its ruler of 96; the last two corners are its foot
        const d = footer.querySelector('.site-footer__wave-sea')!.getAttribute('d')!;
        const trough = Math.max(
          ...[...d.matchAll(/ (\d+(?:\.\d+)?)(?=L)/g)]
            .map((m) => Number(m[1]))
            .filter((y) => y < 96),
        );
        return {
          trough: waves.top + (trough / 96) * waves.height,
          bank: footer.querySelector('.site-footer__bank')!.getBoundingClientRect().bottom,
        };
      });
      expect(m.bank, `${width} px`).toBeGreaterThan(m.trough + 1);
    }
  });

  test('there is one h1 and it is the logo', async ({ page }) => {
    await open(page);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1 .logo--hero')).toHaveAttribute(
      'aria-label',
      'Dětský tábor Maledivy',
    );
    expect(plain(await page.locator('.hero__content').textContent())).toContain(
      // review P8: the owner's words
      'Pro zážitky na celý život nemusíte až na kraj světa.',
    );
    const buttons = page.locator('.hero__content .paper-button');
    await expect(buttons).toHaveCount(2);
    if (preparing) await expect(buttons.nth(0)).toHaveAttribute('href', '/kontakty/');
    await expect(buttons.nth(1)).toHaveAttribute('href', '/pro-rodice/');
    await expect(buttons.nth(1)).toHaveText('Informace pro rodiče');
  });

  test('the anchor #prihlaska exists', async ({ page }) => {
    await open(page);
    await expect(page.locator('#prihlaska')).toHaveCount(1);
    await expect(page.locator('#termin')).toHaveCount(1);
  });

  test('facts lie flat and sharp', async ({ page }) => {
    await open(page);
    const value = page.locator('.event-card__fact dd').first();
    await expect(value).toHaveClass(/flat-ink/);
    const card = page.locator('.event-card');
    await expect(card).toHaveClass(/lift-2/);
    await expect(card).toHaveClass(/tilt-xs/);
    const label = await page
      .locator('.event-card__fact dt')
      .first()
      .evaluate((el) => getComputedStyle(el).fontFamily);
    expect(label).toContain('Nunito');
  });

  test('the card has four to six facts in every state', async ({ page }) => {
    await open(page);
    const facts = await page.locator('.event-card__fact').count();
    expect(facts).toBeGreaterThanOrEqual(4);
    expect(facts).toBeLessThanOrEqual(6);
    await open(page, '/lab/sections/');
    for (const card of await page.locator('[data-card]').all()) {
      const n = await card.locator('.event-card__fact').count();
      expect(n).toBeGreaterThanOrEqual(4);
      expect(n).toBeLessThanOrEqual(6);
    }
  });

  test('a draft says it is a draft', async ({ page }) => {
    await open(page, '/lab/sections/');
    // the mark is for the build check, the words for the whole page are in the footer (ADR 0038)
    await expect(page.locator('[data-card="navrh"] [data-draft]')).not.toHaveCount(0);
    await expect(page.locator('[data-card="otevrene"] [data-draft]')).toHaveCount(0);
  });

  test('a quote is on the page only when a reference exists', async ({ page }) => {
    await open(page);
    const quotes = Object.keys(content('references')).length;
    await expect(page.locator('.quote')).toHaveCount(quotes > 0 ? 1 : 0);
    await open(page, '/lab/sections/');
    const quote = page.locator('#quote .quote');
    await expect(quote).toHaveCount(1);
    await expect(quote.locator('figcaption')).toContainText('Ukázka');
    await expect(quote.locator('.m__fastener--tape')).toHaveCount(1);
  });

  test('neighbours do not lean the same way', async ({ page }) => {
    await open(page);
    const signs = await page.evaluate(() =>
      [
        '.hero__content .logo',
        '.hero__slogan',
        '.hero__content .paper-button:first-child',
        '.hero__content .paper-button:last-child',
      ].map((sel) =>
        getComputedStyle(document.querySelector(sel)!).getPropertyValue('--tilt-sign'),
      ),
    );
    for (let i = 1; i < signs.length; i++) expect(signs[i], String(i)).not.toBe(signs[i - 1]);
  });

  test('the slogan label hugs its words', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const m = await page.evaluate(() => {
      const label = document.querySelector('.hero__slogan')!;
      const range = document.createRange();
      range.selectNodeContents(label.querySelector('p')!);
      return {
        label: label.getBoundingClientRect().width,
        words: range.getBoundingClientRect().width,
      };
    });
    expect(m.label - m.words).toBeLessThanOrEqual(120);
  });

  test('a fact stays on one line on a wide screen', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const heights = await page
      .locator('.event-card__fact dd.display-sm')
      .evaluateAll((els) =>
        els.map(
          (el) => el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight),
        ),
      );
    for (const lines of heights) expect(Math.round(lines)).toBe(1);
  });
});

test.describe('tapping on a phone', () => {
  for (const path of [
    '/',
    '/kontakty/',
    '/aktuality/',
    '/aktuality/kokosy/',
    '/pro-rodice/',
    '/o-nas/',
    '/ke-stazeni/',
    '/prihlaska/',
    '/galerie/',
    '/galerie/tabor-2026/',
    '/galerie/tabor-2026/sample-drone/',
  ]) {
    test(`a link on a line of its own is big enough for a thumb: ${path}`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await open(page, path);
      const small = await page.evaluate(() =>
        [...document.querySelectorAll('main a, footer a, .notice-bar a, .event-card__leader a')]
          .filter((a) => {
            if (a.matches('.m__link, .paper-button')) return false;
            const named = a.matches('.notice-bar a, .event-card__leader a');
            const alone = a.parentElement!.textContent!.trim() === a.textContent!.trim();
            return (named || alone) && a.getBoundingClientRect().height < 44;
          })
          .map((a) => `${a.textContent!.trim()}: ${Math.round(a.getBoundingClientRect().height)}`),
      );
      expect(small).toEqual([]);
    });
  }

  test('an e-mail address stays whole', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, '/pro-rodice/');
    const lines = await page.locator('main a[href^="mailto:"]').evaluateAll((links) =>
      links.map((a) => {
        const range = document.createRange();
        range.selectNodeContents(a);
        return {
          rows: new Set([...range.getClientRects()].map((r) => r.top)).size,
          hyphens: getComputedStyle(a).hyphens,
        };
      }),
    );
    expect(lines.length).toBeGreaterThan(0);
    for (const line of lines) {
      expect(line.rows).toBe(1);
      expect(line.hyphens).not.toBe('auto');
    }
  });

  test('the number in a sentence can be called too', async ({ page }) => {
    await open(page, '/pro-rodice/');
    const block = page.locator('[data-block="telefony"]');
    if ((await block.textContent())?.replace(/\u00a0/g, ' ').includes('736 210 687')) {
      await expect(block.locator('a[href="tel:+420736210687"]')).toHaveCount(1);
    }
  });

  test('a peg in the menu does not bite into the label', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openWithBar(page);
    await clickInBar(page, '.site-nav__toggle');
    await expect(page.locator('#site-menu')).toBeVisible();
    await settled(page);
    const overlaps = await page.locator('.paper-menu__item').evaluateAll((items) =>
      items.map((item) => {
        const peg = item.querySelector('.paper-menu__peg')!.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(item.querySelector('a')!);
        const size = parseFloat(getComputedStyle(item).fontSize);
        const { top, height } = range.getBoundingClientRect();
        // the box of the line is taller than its letters: the caps start about where it is centred
        const letters = top + height / 2 - size * 0.36;
        return peg.bottom - letters;
      }),
    );
    expect(overlaps.length).toBeGreaterThan(0);
    for (const overlap of overlaps) expect(overlap).toBeLessThanOrEqual(0);
  });

  test('on the narrowest phone the hero stays inside the screen', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await open(page);
    const edges = await page.evaluate(() =>
      ['.hero__title', '.hero__title .logo--hero', '.hero__slogan', '.hero__actions'].map(
        (selector) => {
          const r = document.querySelector(selector)!.getBoundingClientRect();
          return { selector, left: r.left, right: r.right };
        },
      ),
    );
    for (const { selector, left, right } of edges) {
      expect(left, selector).toBeGreaterThanOrEqual(0);
      expect(right, selector).toBeLessThanOrEqual(320);
    }
  });
});

test.describe('a browser without popover', () => {
  /** Chromium has popover, so give it what the others get. */
  const withoutPopover = (page: Page) =>
    page.evaluate(() => {
      const rules: string[] = [];
      const walk = (list: CSSRuleList) => {
        for (const rule of list) {
          if (rule instanceof CSSSupportsRule && /not.*popover-open/.test(rule.conditionText)) {
            rules.push(...[...rule.cssRules].map((inner) => inner.cssText));
          } else if ('cssRules' in rule) {
            walk((rule as CSSGroupingRule).cssRules);
          }
        }
      };
      for (const sheet of document.styleSheets) walk(sheet.cssRules);
      const style = document.createElement('style');
      style.textContent = `@layer components { ${rules.join('\n')} }`;
      document.head.append(style);
      for (const popover of document.querySelectorAll('[popover]')) {
        popover.removeAttribute('popover');
      }
      return rules.length;
    });

  test('on a phone the menu lies in the page and scrolls away with it', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    expect(await withoutPopover(page)).toBeGreaterThan(0);
    const menu = page.locator('#site-menu');
    await expect(menu).toBeVisible();
    await page.evaluate(() => window.scrollTo({ top: 1600, behavior: 'instant' }));
    const bottom = await menu.evaluate((el) => el.getBoundingClientRect().bottom);
    expect(bottom, 'the text under it can be read').toBeLessThanOrEqual(0);
    await expect(page.locator('.site-nav__toggle'), 'it would do nothing').toBeHidden();
  });

  test('on a desktop the menu in the bar is enough', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await withoutPopover(page);
    await expect(page.locator('#site-menu')).toBeHidden();
  });

  test('on a desktop the links of Informace are still in reach', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, '/o-nas/');
    await withoutPopover(page);
    const links = page.locator('.info-menu__panel a');
    await expect(links).toHaveText(['Kontakty', 'Ke stažení', 'Pro rodiče', 'Kokosy']);
    for (const link of await links.all()) await expect(link).toBeVisible();
    const top = await page
      .locator('.info-menu__panel')
      .evaluate((el) => el.getBoundingClientRect().top);
    expect(top, 'under the bar').toBeGreaterThanOrEqual(72);
    const firstText = await page.locator('main').evaluate((el) => el.getBoundingClientRect().top);
    const bottom = await page
      .locator('.info-menu__panel')
      .evaluate((el) => el.getBoundingClientRect().bottom);
    expect(bottom, 'nothing of the page under it').toBeLessThanOrEqual(firstText);
  });

  // the settings (P10): the gear would do nothing, so they lie in the page as the menu does
  const gear = '.site-nav__bar [popovertarget="site-settings"]';

  for (const width of [390, 1024]) {
    test(`at ${width} px they lie in the menu in the page, showing what holds`, async ({
      page,
    }) => {
      await page.addInitScript(() => localStorage.setItem('lighting-mode', 'noc'));
      await page.setViewportSize({ width, height: 900 });
      await open(page, '/kontakty/');
      await withoutPopover(page);
      await expect(page.locator(gear), 'it would do nothing').toBeHidden();
      const form = page.locator('#site-menu form[data-settings]');
      await expect(form).toBeVisible();
      await expect(form.getByRole('radio', { name: 'Noc' })).toBeChecked();
      await form.getByRole('radio', { name: 'Den' }).check();
      await expect(page.locator('html')).toHaveAttribute('data-lighting', 'day');
    });
  }

  test('on a desktop they lie under the bar, clear of Informace', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('motion-paused', '1'));
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, '/o-nas/');
    await withoutPopover(page);
    await expect(page.locator(gear), 'it would do nothing').toBeHidden();
    const form = page.locator('#site-settings form[data-settings]');
    await expect(form).toBeVisible();
    await expect(form.getByRole('radio', { name: 'Vypnuté' })).toBeChecked();
    const box = (selector: string) =>
      page.locator(selector).evaluate((el) => {
        const r = el.getBoundingClientRect();
        return { top: r.top, bottom: r.bottom, left: r.left, right: r.right };
      });
    const slip = await box('#site-settings .m-paper');
    const info = await box('.info-menu__panel');
    const main = await box('main');
    expect(slip.top, 'under the bar').toBeGreaterThanOrEqual(72);
    expect(slip.bottom, 'nothing of the page under it').toBeLessThanOrEqual(main.top);
    expect(slip.right, 'beside the cartons of Informace').toBeLessThanOrEqual(info.left);
    await form.getByRole('radio', { name: 'Zapnuté' }).check();
    await expect(page.locator('html')).not.toHaveAttribute('data-motion', 'paused');
  });
});
