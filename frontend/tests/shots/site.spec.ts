import { expect, type Page, test } from '@playwright/test';
import { contrastRatio } from '../../tools/lib/contrast';
import { animatedProps, settled } from './helpers';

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

test.describe('the notice bar', () => {
  const bar = (name: string) => `[data-notice="ukazka-${name}"]`;
  const info = bar('info');
  const close = `${info} [data-notice-close]`;
  const display = (page: Page, selector: string) =>
    page.evaluate((sel) => getComputedStyle(document.querySelector(sel)!).display, selector);
  const rgb = (hex: string) =>
    `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;

  test('a closed notice stays closed after a reload, and a new one shows', async ({ page }) => {
    await open(page, '/lab/sections/');
    await page.locator(close).click();
    await settled(page, info);
    expect(await display(page, info)).toBe('none');
    // the others on the page have ids of their own
    expect(await display(page, bar('plno'))).not.toBe('none');

    await page.reload({ waitUntil: 'domcontentloaded' });
    const atLoad = await page.evaluate((sel) => {
      const bar = document.querySelector(sel)!;
      return { display: getComputedStyle(bar).display, moving: bar.getAnimations().length };
    }, info);
    expect(atLoad).toEqual({ display: 'none', moving: 0 });

    await page.evaluate(() => localStorage.setItem('notice-closed', 'another-message'));
    await page.reload({ waitUntil: 'domcontentloaded' });
    expect(await display(page, info)).not.toBe('none');
  });

  test('without storage the bar still closes for this page', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new Error('storage is off');
        },
      });
    });
    await open(page, '/lab/sections/');
    await page.locator(close).click();
    await settled(page, info);
    expect(await display(page, info)).toBe('none');
  });

  test('bar types take their colour, and cream on coral reads', async ({ page }) => {
    await open(page, '/lab/sections/');
    const label = (typ: string) =>
      page.evaluate(
        (sel) => {
          const paper = document.querySelector(sel)!;
          const css = getComputedStyle(paper);
          return { background: css.backgroundColor, color: css.color };
        },
        `${bar(typ)} .notice-bar__label > .m__lift > .m__paper`,
      );
    const tokens = await page.evaluate(() => {
      const css = getComputedStyle(document.documentElement);
      const read = (name: string) => css.getPropertyValue(name).trim();
      return {
        sun: read('--paper-sun'),
        coral: read('--paper-coral-text'),
        cream: read('--paper-cream'),
      };
    });

    expect((await label('prihlasky')).background).toBe(rgb(tokens.sun));
    const plno = await label('plno');
    expect(plno.background).toBe(rgb(tokens.coral));
    expect(plno.color).toBe(rgb(tokens.cream));
    expect(contrastRatio(tokens.cream, tokens.coral)).toBeGreaterThanOrEqual(4.5);
  });

  test('the bar is cardboard with its text on paper', async ({ page }) => {
    await open(page, '/lab/sections/');
    for (const typ of ['info', 'prihlasky', 'plno']) {
      const text = page.locator(`${bar(typ)} .m-cardboard .m-paper p`);
      await expect(text).toHaveCount(1);
      await expect(text).not.toBeEmpty();
    }
  });

  test('the close button is 44 px and its label is Czech', async ({ page }) => {
    await open(page, '/lab/sections/');
    const button = page.locator(close);
    const box = (await button.boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
    await expect(button).toHaveAttribute('aria-label', 'Zavřít oznámení');
  });

  test('the focus ring of the close button is not cut off by the board', async ({ page }) => {
    await open(page);
    await page.locator('.notice-bar [data-notice-close]').focus();
    const m = await page.evaluate(() => {
      const button = document.querySelector('.notice-bar [data-notice-close]')!;
      const css = getComputedStyle(button);
      const reach = parseFloat(css.outlineWidth) + parseFloat(css.outlineOffset);
      const r = button.getBoundingClientRect();
      const board = document.querySelector('.notice-bar .m-cardboard')!.getBoundingClientRect();
      return {
        style: css.outlineStyle,
        top: r.top - reach - board.top,
        end: board.bottom - r.bottom - reach,
      };
    });
    expect(m.style).toBe('solid');
    expect(m.top).toBeGreaterThanOrEqual(0);
    expect(m.end).toBeGreaterThanOrEqual(0);
  });

  test('it moves only by translate and opacity', async ({ page }) => {
    await open(page, '/lab/sections/');
    await page.addStyleTag({ content: ':root { --dur-base: 2s; }' });
    await page.locator(close).click();
    const props = await animatedProps(page, info);
    expect(props).toContain('translate');
    expect(props).toContain('opacity');
    expect(props.filter((p) => !['translate', 'opacity', 'display'].includes(p))).toEqual([]);
  });

  for (const width of [360, 390, 768, 1440]) {
    test(`the bar is 48 to 56 px tall at ${width} px, and all of it fits`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await open(page);
      const m = await page.evaluate(() => {
        const bar = document.querySelector('.notice-bar .m-cardboard')!;
        const close = document.querySelector('.notice-bar [data-notice-close]')!;
        const link = document.querySelector('.notice-bar a')!;
        return {
          height: bar.getBoundingClientRect().height,
          right: close.getBoundingClientRect().right,
          linkRight: link.getBoundingClientRect().right,
          page: document.documentElement.scrollWidth,
        };
      });
      expect(m.height).toBeGreaterThanOrEqual(48);
      expect(m.height).toBeLessThanOrEqual(56);
      expect(m.right).toBeLessThanOrEqual(width);
      expect(m.linkRight).toBeLessThanOrEqual(width);
      expect(m.page).toBe(width);
    });
  }

  test('a long notice grows and nothing is cut off', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await open(page, '/lab/sections/');
    const m = await page.evaluate((sel) => {
      const root = document.querySelector(sel)!;
      const board = root.querySelector('.m-cardboard')!.getBoundingClientRect();
      const text = root.querySelector('p')!;
      const paper = root.querySelector('.notice-bar__label .m__paper')!;
      return {
        board: board.height,
        paperBottom: paper.getBoundingClientRect().bottom,
        boardBottom: board.bottom,
        textFits: text.scrollHeight <= text.clientHeight + 1,
      };
    }, bar('dlouha'));
    expect(m.board).toBeGreaterThan(56);
    expect(m.paperBottom).toBeLessThanOrEqual(m.boardBottom);
    expect(m.textFits).toBe(true);
  });

  test('a real page has the notice under the navigation, a bare page has none', async ({
    page,
  }) => {
    await open(page);
    const order = await page.evaluate(() =>
      [...document.body.children].map((el) => el.tagName.toLowerCase()),
    );
    expect(order.indexOf('aside')).toBeGreaterThan(order.indexOf('header'));
    expect(order.indexOf('aside')).toBeLessThan(order.indexOf('main'));
    expect(plain(await page.locator('.notice-bar').textContent())).toContain(
      'Přihlášky na tábor 2027 připravujeme.',
    );

    await page.goto('/neexistuje/', { waitUntil: 'networkidle' });
    await expect(page.locator('.notice-bar')).toHaveCount(0);
  });

  test('the navigation stays over the bar when it leaves', async ({ page }) => {
    await open(page);
    const z = await page.evaluate(() =>
      ['.site-nav', '.notice-bar', '.sheet'].map((sel) =>
        Number(getComputedStyle(document.querySelector(sel)!).zIndex),
      ),
    );
    expect(z[0]).toBeGreaterThan(z[1]!);
    expect(z[1]).toBeGreaterThan(z[2]!);
  });
});
