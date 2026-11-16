/**
 * Guards the notice bar, the cookie note and the privacy page; the shared setup is in site-
 * fixtures.ts.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { expect, test, type Page } from './base';
import { formatAddress } from '../../src/lib/format';
import { routes } from '../../src/lib/routes';
import { contrastRatio } from '../../tools/lib/contrast';
import { animatedProps, clickInBar, openSettings, productionDir, settled } from './helpers';
import { frontMatter } from '../../tools/lib/front-matter';
import { cs, noNotice, noticeShown, open, openWithBar, plain, rgb, site } from './site-fixtures';

test.describe('the notice bar', () => {
  const bar = (name: string) => `[data-notice="ukazka-${name}"]`;
  const info = bar('info');
  const close = `${info} [data-notice-close]`;
  const display = (page: Page, selector: string) =>
    page.evaluate((sel) => getComputedStyle(document.querySelector(sel)!).display, selector);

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

  test('two closed notices both stay closed', async ({ page }) => {
    await open(page, '/lab/sections/');
    await page.locator(close).click();
    await page.locator(`${bar('plno')} [data-notice-close]`).click();
    await settled(page, info);
    await settled(page, bar('plno'));
    expect(await display(page, bar('plno'))).toBe('none');
    expect(await page.evaluate(() => localStorage.getItem('notice-closed'))).toBe(
      'ukazka-info ukazka-plno',
    );
    await page.reload({ waitUntil: 'domcontentloaded' });
    expect(await display(page, info)).toBe('none');
    expect(await display(page, bar('plno'))).toBe('none');
    expect(await display(page, bar('prihlasky'))).not.toBe('none');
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

  test('the text of the bar lies on its paper', async ({ page }) => {
    await open(page, '/lab/sections/');
    for (const typ of ['info', 'prihlasky', 'plno']) {
      const text = page.locator(`${bar(typ)} .m-paper p`);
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
    test.skip(!noticeShown, noNotice);
    await open(page);
    await page.locator('.notice-bar [data-notice-close]').focus();
    const m = await page.evaluate(() => {
      const button = document.querySelector('.notice-bar [data-notice-close]')!;
      const css = getComputedStyle(button);
      const reach = parseFloat(css.outlineWidth) + parseFloat(css.outlineOffset);
      const r = button.getBoundingClientRect();
      const board = document.querySelector('.notice-bar__label')!.getBoundingClientRect();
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
      test.skip(!noticeShown, noNotice);
      await page.setViewportSize({ width, height: 800 });
      await open(page, '/o-nas/');
      const m = await page.evaluate(() => {
        const bar = document.querySelector('.notice-bar__label')!;
        const nav = document.querySelector('.site-nav')!;
        const close = document.querySelector('.notice-bar [data-notice-close]')!;
        const link = document.querySelector('.notice-bar a')!;
        return {
          // what shows below the navigation: its top edge lies under the bar
          height: bar.getBoundingClientRect().bottom - nav.getBoundingClientRect().bottom,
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
      const paper = root.querySelector('.notice-bar__label .m__paper')!;
      const paperBottom = paper.getBoundingClientRect().bottom;
      // the words themselves: the link's box is taller than its line on purpose, for a thumb
      const lines: DOMRect[] = [];
      const walker = document.createTreeWalker(root.querySelector('p')!, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const range = document.createRange();
        range.selectNodeContents(walker.currentNode);
        lines.push(...range.getClientRects());
      }
      return {
        height: paper.getBoundingClientRect().height,
        textFits: lines.length > 0 && lines.every((line) => line.bottom <= paperBottom),
      };
    }, bar('dlouha'));
    expect(m.height).toBeGreaterThan(56);
    expect(m.textFits).toBe(true);
  });

  test('a real page has the notice under the navigation, a bare page has none', async ({
    page,
  }) => {
    test.skip(!noticeShown, noNotice);
    await open(page, '/kontakty/');
    const order = await page.evaluate(() =>
      [...document.body.children].map((el) => el.tagName.toLowerCase()),
    );
    expect(order.indexOf('aside')).toBeGreaterThan(order.indexOf('header'));
    expect(order.indexOf('aside')).toBeLessThan(order.indexOf('main'));
    await open(page);
    await expect(page.locator('.first-screen > .first-screen__notice > .notice-bar')).toHaveCount(
      1,
    );
    expect(plain(await page.locator('.notice-bar').textContent())).toContain(
      'Přihlášky na tábor 2027 připravujeme.',
    );

    await page.goto('/neexistuje/', { waitUntil: 'networkidle' });
    await expect(page.locator('.notice-bar')).toHaveCount(0);
  });

  // the owner, 2026-11-10: the notice stays until it is closed, on every page
  test('the notice stays under the bar down the page, until it is closed', async ({ page }) => {
    test.skip(!noticeShown, noNotice);
    // a two-line notice starts nearest to the top
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, '/o-nas/');
    const at = async (top: number) => {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top);
      await page.waitForTimeout(200);
      return page.evaluate(() => ({
        plate: document.querySelector('.site-nav__plate')!.getBoundingClientRect().bottom,
        strip: document.querySelector('.site-nav__strip')!.getBoundingClientRect().bottom,
        words: document.querySelector('.notice-bar__row p')!.getBoundingClientRect().top,
      }));
    };
    const end = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    for (const y of [800, end]) {
      // one piece with one torn edge, the notice's: the bar's edge stays in behind it, and its
      // teeth never come over the words
      const m = await at(y);
      expect(m.strip, `at ${y}`).toBeLessThanOrEqual(m.plate);
      expect(m.words, `at ${y}`).toBeGreaterThanOrEqual(m.plate);
    }
    await clickInBar(page, '.notice-bar [data-notice-close]');
    await expect(page.locator('.notice-bar')).toBeHidden();
    // closed, the bar tears again
    await expect.poll(async () => (await at(end)).strip - (await at(end)).plate).toBeGreaterThan(2);
  });

  test('a link to a place on the page lands below the notice, not under it', async ({ page }) => {
    test.skip(!noticeShown, noNotice);
    await open(page);
    // the notice's own link goes to the camp's card on the landing page
    await page.evaluate(() => window.scrollTo({ top: 120, behavior: 'instant' }));
    await clickInBar(page, '.notice-bar a');
    await expect.poll(() => page.evaluate(() => location.hash)).not.toBe('');
    await page.waitForTimeout(600);
    const m = await page.evaluate(() => ({
      notice: document.querySelector('.notice-bar')!.getBoundingClientRect().bottom,
      target: document.querySelector(location.hash)!.getBoundingClientRect().top,
    }));
    expect(m.target).toBeGreaterThanOrEqual(m.notice);
  });

  test('the navigation stays over the bar when it leaves', async ({ page }) => {
    test.skip(!noticeShown, noNotice);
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

// plan 6A, decision 1 (ADR 0011): once, on a first visit, the site says it keeps no cookies
test.describe('the cookie note', () => {
  const NOTE = '.cookie-note';
  const UNDERSTOOD = `${NOTE} [data-notice-close="cookies"]`;
  const closedIds = (page: Page) =>
    page.evaluate(() => (localStorage.getItem('notice-closed') ?? '').split(' ').filter(Boolean));

  test('the cookie note shows on a first visit and never again once closed', async ({ page }) => {
    await open(page, '/kontakty/');
    const note = page.locator(NOTE);
    await expect(note).toBeVisible();
    expect(plain(await note.textContent())).toContain(cs.cookies.text);
    // its room at the end of the page is there, unseen: nothing in it to read, press or reach
    const room = page.locator('.cookie-note-room');
    expect(await room.evaluate((el) => getComputedStyle(el).display)).toBe('flow-root');
    await expect(room).toBeHidden();
    await expect(page.getByRole('button', { name: 'Rozumím', exact: true })).toHaveCount(1);
    // the one button of the note, by its words
    await page.getByRole('button', { name: 'Rozumím', exact: true }).click();
    await settled(page, NOTE);
    await expect(note).toBeHidden();
    expect(await closedIds(page)).toContain('cookies');

    // closed before the first paint, so it never shows nor moves again
    await page.reload({ waitUntil: 'domcontentloaded' });
    const atLoad = await page.evaluate((sel) => {
      const el = document.querySelector(sel)!;
      return {
        display: getComputedStyle(el).display,
        moving: el.getAnimations({ subtree: true }).length,
      };
    }, NOTE);
    expect(atLoad).toEqual({ display: 'none', moving: 0 });
    // and its room at the end of the page is gone with it, from the first paint
    expect(
      await page.evaluate(
        () => getComputedStyle(document.querySelector('.cookie-note-room')!).display,
      ),
    ).toBe('none');
    for (const path of ['/galerie/', '/o-nas/']) {
      await open(page, path);
      await expect(page.locator(NOTE), path).toBeHidden();
    }
    await openWithBar(page);
    await expect(page.locator(NOTE), 'the landing page').toBeHidden();
  });

  test('pressing Rozumím moves it 2° and 3 px at most from where it rests', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-1440', 'a press with the mouse');
    await open(page, '/kontakty/');
    const button = page.locator(UNDERSTOOD);
    await expect(button).toBeVisible();
    await settled(page, NOTE);
    const pose = () =>
      button.evaluate((el) => {
        const style = getComputedStyle(el);
        const [x = 0, y = 0] =
          style.translate === 'none' ? [] : style.translate.split(' ').map(parseFloat);
        return { rotate: style.rotate === 'none' ? 0 : parseFloat(style.rotate), x, y };
      });
    const rest = await pose();
    const box = (await button.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await settled(page, NOTE);
    const pressed = await pose();
    await page.mouse.up();
    expect(Math.abs(pressed.rotate - rest.rotate)).toBeLessThanOrEqual(2);
    expect(Math.hypot(pressed.x - rest.x, pressed.y - rest.y)).toBeLessThanOrEqual(3);
  });

  test('closing the cookie note leaves the notice bar open, and the other way round', async ({
    page,
  }) => {
    test.skip(!noticeShown, noNotice);
    await open(page, '/o-nas/');
    const note = page.locator(NOTE);
    const notice = page.locator('.notice-bar');
    const closeNotice = '.notice-bar [data-notice-close]';

    await page.locator(UNDERSTOOD).click();
    await expect(note).toBeHidden();
    await expect(notice).toBeVisible();
    await page.reload();
    await expect(note).toBeHidden();
    await expect(notice).toBeVisible();
    await clickInBar(page, closeNotice);
    await expect(notice).toBeHidden();
    expect(await closedIds(page)).toEqual(['cookies', site.notice.id]);
    await page.reload();
    await expect(note).toBeHidden();
    await expect(notice).toBeHidden();

    // a first visit again, the notice closed first
    await page.evaluate(() => localStorage.removeItem('notice-closed'));
    await page.reload();
    await expect(note).toBeVisible();
    await clickInBar(page, closeNotice);
    await expect(notice).toBeHidden();
    await expect(note).toBeVisible();
    await page.reload();
    await expect(note).toBeVisible();
    await page.locator(UNDERSTOOD).click();
    await expect(note).toBeHidden();
    expect(await closedIds(page)).toEqual([site.notice.id, 'cookies']);
  });

  test('without storage the cookie note still closes', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    // a private window of Safari once: storage is there, but writing to it throws
    await page.addInitScript(() => {
      Storage.prototype.setItem = () => {
        throw new DOMException('The quota has been exceeded.', 'QuotaExceededError');
      };
    });
    await open(page, '/kontakty/');
    const note = page.locator(NOTE);
    await expect(note).toBeVisible();
    await page.locator(UNDERSTOOD).click();
    await settled(page, NOTE);
    await expect(note).toBeHidden();
    expect(await page.evaluate(() => localStorage.getItem('notice-closed'))).toBeNull();
    // closed to the end of the page
    await page.evaluate(() =>
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }),
    );
    await expect(note).toBeHidden();
    expect(errors).toEqual([]);
  });

  // the button that had the focus leaves with the note: the focus goes on to the page instead of
  // dropping to <body>, without moving the window and without a ring round the whole page, and the
  // next Tab goes on in it
  for (const by of ['mouse', 'keyboard'] as const) {
    test(`closed by the ${by}, the cookie note gives the focus to the page`, async ({ page }) => {
      await open(page, '/kontakty/');
      // a little way down, and no further than the page reaches once the note's room at its end
      // has gone with the note
      await page.evaluate(() => {
        const room = document.querySelector<HTMLElement>('.cookie-note-room')!.offsetHeight;
        const end = document.documentElement.scrollHeight - innerHeight - room;
        window.scrollTo({ top: Math.min(300, end), behavior: 'instant' });
      });
      const at = await page.evaluate(() => scrollY);
      expect(at).toBeGreaterThan(0);
      if (by === 'mouse') await page.locator(UNDERSTOOD).click();
      else {
        await page.locator(UNDERSTOOD).focus();
        await page.keyboard.press('Enter');
      }
      await expect(page.locator(NOTE)).toBeHidden();
      expect(
        await page.evaluate(() => {
          const main = document.querySelector('main')!;
          return {
            focused: document.activeElement === main,
            y: scrollY,
            ring: getComputedStyle(main).outlineStyle,
          };
        }),
      ).toEqual({ focused: true, y: at, ring: 'none' });
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => Boolean(document.activeElement?.closest('main')))).toBe(
        true,
      );
    });
  }

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('without JavaScript the notice has no close button', async ({ page }) => {
      test.skip(!noticeShown, noNotice);
      await page.goto('/');
      await expect(page.locator('.notice-bar').first()).toBeVisible();
      await expect(page.locator('.notice-bar__close').first()).toBeHidden();
    });

    // it would have no way to go, and the footer says so as well
    test('without JavaScript there is no cookie note', async ({ page }) => {
      for (const path of ['/', '/kontakty/', '/galerie/']) {
        await page.goto(path);
        await expect(page.locator(NOTE), path).toHaveCount(1);
        await expect(page.locator(NOTE), path).toBeHidden();
        // nor the room it would keep at the end of the page
        expect(
          await page.evaluate(
            () => getComputedStyle(document.querySelector('.cookie-note-room')!).display,
          ),
          path,
        ).toBe('none');
      }
    });
  });

  for (const width of [390, 1440]) {
    test(`the cookie note covers neither the sign-up button nor the landing bar at ${width} px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: width < 800 ? 844 : 900 });
      await open(page);
      const note = page.locator(NOTE);
      // the landing opens on its scene: the note waits for the bar of the player (P30)
      await expect(note).toBeHidden();
      /** what of the bar, its notice and the buttons of the hero the note lies over */
      const covered = () =>
        page.evaluate(() => {
          const n = document.querySelector('.cookie-note')!.getBoundingClientRect();
          return [
            '.site-nav',
            '.site-nav__cta',
            '.first-screen__notice',
            '.hero__actions .paper-button',
          ].flatMap((sel) =>
            [...document.querySelectorAll(sel)]
              .map((el) => el.getBoundingClientRect())
              .filter(
                (r) =>
                  r.width > 0 &&
                  Math.min(r.right, n.right) > Math.max(r.left, n.left) &&
                  Math.min(r.bottom, n.bottom) > Math.max(r.top, n.top),
              )
              .map(() => sel),
          );
        });

      // at the top of the scene, brought by a key
      await page.keyboard.press('Shift');
      await expect(note).toBeVisible();
      await settled(page, NOTE);
      expect(await page.locator('.hero__actions .paper-button').count()).toBe(2);
      expect(await covered()).toEqual([]);

      // a little way down, where the bar stays
      await page.evaluate(() => window.scrollTo({ top: 120, behavior: 'instant' }));
      await expect(note).toBeVisible();
      await settled(page, NOTE);
      expect(await covered()).toEqual([]);

      // the settings, open, lie over the note wherever they reach
      const form = await openSettings(page);
      const hits = await form.evaluate((el) => {
        const popover = el.closest('[popover]')!;
        const r = popover.getBoundingClientRect();
        const xs = [r.left + 2, (r.left + r.right) / 2, r.right - 2];
        const ys = [r.top + 2, (r.top + r.bottom) / 2, Math.min(r.bottom, innerHeight) - 2];
        return xs.flatMap((x) => ys.map((y) => popover.contains(document.elementFromPoint(x, y))));
      });
      expect(hits.every(Boolean)).toBe(true);
    });
  }

  // WCAG 2.4.11: the open note keeps room for the end of the page, so nothing there lies under it
  for (const width of [390, 1440]) {
    test(`with the cookie note open the end of the page scrolls clear above it at ${width} px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: width < 800 ? 844 : 900 });
      for (const path of ['/kontakty/', '/']) {
        if (path === '/') await openWithBar(page);
        else await open(page, path);
        await expect(page.locator(NOTE), path).toBeVisible();
        await page.evaluate(() =>
          window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }),
        );
        await expect(page.locator(NOTE), path).toBeVisible();
        const end = await page.evaluate(() => ({
          foot: document.querySelector('.site-footer')!.getBoundingClientRect().bottom,
          note: document.querySelector('.cookie-note')!.getBoundingClientRect().top,
        }));
        // the footer ends where the note begins: room enough, and no more (a page is whole pixels
        // tall, the note need not be)
        expect(end.foot, `${path}: the footer clear of the note`).toBeLessThanOrEqual(end.note + 1);
        expect(end.note - end.foot, `${path}: no gap under the footer`).toBeLessThanOrEqual(1);

        const last = page
          .locator('.site-footer')
          .locator('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])')
          .last();
        await last.focus();
        const m = await last.evaluate((el) => {
          const r = el.getBoundingClientRect();
          return {
            focused: document.activeElement === el,
            top: r.top,
            bottom: r.bottom,
            note: document.querySelector('.cookie-note')!.getBoundingClientRect().top,
          };
        });
        expect(m.focused, path).toBe(true);
        expect(m.top, `${path}: the last link of the footer in the window`).toBeGreaterThanOrEqual(
          0,
        );
        expect(
          m.bottom,
          `${path}: the last link of the footer whole above the note`,
        ).toBeLessThanOrEqual(m.note);
      }
    });
  }

  test('a control reached by the keyboard stops above the open note, on the narrowest phone too', async ({
    page,
  }, testInfo) => {
    // one run is enough, it goes through the widths itself; the lab build has the note at its
    // tallest, with the link to the privacy page
    test.skip(testInfo.project.name !== 'desktop-1440', 'the widths are looped here');
    for (const width of [320, 360, 390, 600, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      await open(page, '/kontakty/');
      const room = await page.evaluate((sel) => {
        const note = document.querySelector(sel)!.getBoundingClientRect();
        return {
          note: innerHeight - note.top,
          padding: parseFloat(getComputedStyle(document.documentElement).scrollPaddingBlockEnd),
        };
      }, NOTE);
      expect(room.padding, `at ${width} px`).toBeGreaterThanOrEqual(room.note);
    }
  });

  test('the cookie note leaves on translate and opacity only', async ({ page }) => {
    await open(page, '/kontakty/');
    await page.addStyleTag({ content: ':root { --dur-base: 2s; --dur-fast: 1s; }' });
    await page.locator(UNDERSTOOD).hover();
    await settled(page, NOTE);
    await page.locator(UNDERSTOOD).click();
    /** every move under the note: its own, and the pose of the button in it */
    const moves = await page.evaluate((sel) => {
      const all = document.querySelector(sel)!.getAnimations({ subtree: true });
      const of = (button: boolean) => [
        ...new Set(
          all
            .filter((a) => a instanceof CSSTransition)
            .filter(
              (a) => !!(a.effect as KeyframeEffect).target?.closest('.paper-button') === button,
            )
            .map((a) => (a as CSSTransition).transitionProperty),
        ),
      ];
      return {
        keyframes: all.filter((a) => !(a instanceof CSSTransition)).length,
        note: of(false).sort(),
        button: of(true).sort(),
      };
    }, NOTE);
    expect(moves.keyframes).toBe(0);
    expect(moves.note).toContain('translate');
    expect(moves.note).toContain('opacity');
    expect(moves.note.filter((p) => !['translate', 'opacity', 'display'].includes(p))).toEqual([]);
    // the button may lean back from the pose the hand or the focus gave it, as the hand lets go
    // and the focus goes on to the page while the note leaves: a passing move of its own, within
    // 2 degrees, never more than that
    expect(moves.button.filter((p) => !['rotate', 'translate'].includes(p))).toEqual([]);
    // the lamp goes out first, by its light's opacity alone
    expect(await animatedProps(page, `${NOTE}__light`)).toEqual(['opacity']);
    await expect
      .poll(() =>
        page.evaluate((sel) => getComputedStyle(document.querySelector(sel)!).display, NOTE),
      )
      .toBe('none');
  });
});

/**
 * The privacy page (plan 6A, decision 3): a draft until the owner confirms it. The lab build shows
 * it with its draft note; production builds no page, links to none and lists none in the sitemap.
 * The tests read privacy.md, so confirming the text (deleting `draft: true`) turns none of them red.
 */
test.describe('the privacy page', () => {
  /** read in the tests, not when the file loads: without privacy.md only these fail */
  const privacyData = () => frontMatter(readFileSync('src/content/privacy.md', 'utf8')).data;
  const privacyDraft = () => privacyData().draft === true;
  const draftOnly = 'only while privacy.md waits for the owner (draft: true)';
  /** a storage key is a constant named …KEY in a script the site ships (src/dev never ships) */
  const KEY = /\b[A-Z_]*KEY = '([^']+)'/g;
  const keysIn = (file: string) =>
    [...readFileSync(file, 'utf8').matchAll(KEY)].map((match) => match[1]!);

  test('the privacy page lists every key the site keeps in the browser', async ({ page }) => {
    const head = keysIn('src/scripts/head.source.ts');
    expect(head.length, 'the head keeps four choices at least').toBeGreaterThanOrEqual(4);
    const keys = new Set(
      readdirSync('src/scripts')
        .filter((file) => file.endsWith('.ts') && !file.endsWith('.test.ts'))
        .flatMap((file) => keysIn(`src/scripts/${file}`)),
    );
    await open(page, routes.privacy);
    // each key by its name, as the visitor finds it in the browser's tools
    const named = await page.locator('main code').allTextContents();
    for (const key of [...head, ...keys]) expect(named, key).toContain(key);
  });

  test('the privacy page names the organiser from site.json', async ({ page }) => {
    await open(page, routes.privacy);
    const text = plain(await page.locator('main').textContent());
    const { poradatel, kontakt } = site;
    for (const part of [
      poradatel.nazev,
      poradatel.ico,
      formatAddress(poradatel.adresa),
      kontakt.jmeno,
    ]) {
      expect(text).toContain(part);
    }
    await expect(page.locator(`main a[href="mailto:${kontakt.email}"]`)).toHaveCount(1);
    await expect(page.locator('main a[href^="tel:"]', { hasText: kontakt.telefon })).toHaveCount(1);
  });

  test('the sources privacy.md cites stay in the file, out of the page and its source', async ({
    page,
  }) => {
    const source = readFileSync('src/content/privacy.md', 'utf8');
    expect(source, 'each legal statement names its source').toContain('research § ');
    const html = await (await page.request.get(routes.privacy)).text();
    expect(html).toContain('<h1');
    expect(html).not.toContain('research');
  });

  test('no words of a source comment in privacy.md reach the page', async ({ page }) => {
    const source = readFileSync('src/content/privacy.md', 'utf8');
    const comments = [...source.matchAll(/^\[\/\/\][^']*'([^]*?)'$/gm)].map((m) => m[1]!);
    expect(comments.length, 'privacy.md has source comments').toBeGreaterThan(0);
    const html = await (await page.request.get(routes.privacy)).text();
    for (const comment of comments) {
      const start = comment.slice(0, 40);
      expect(start.length).toBeGreaterThan(20);
      expect(html, start).not.toContain(start);
    }
  });

  test('in the lab the privacy page carries the draft note', async ({ page }) => {
    test.skip(!privacyDraft(), draftOnly);
    await open(page, routes.privacy);
    const title = String(privacyData().nazev);
    await expect(page.locator('h1')).toHaveText(title);
    await expect(page.locator('main [data-draft]')).toHaveText(cs.draft);
  });

  test('the footer and the cookie note lead to the privacy page wherever it is out', async ({
    page,
  }) => {
    // the lab build shows drafts, so here it is out, as production will have it once confirmed
    await open(page, '/kontakty/');
    const links = [
      `.site-footer a[href="${routes.privacy}"]`,
      `.cookie-note a[href="${routes.privacy}"]`,
    ];
    for (const link of links) await expect(page.locator(link), link).toHaveText(cs.privacy.odkaz);
    // the unseen twin of the note keeps its height with the same link, which nobody can reach
    await expect(page.locator(`.cookie-note-room a[href="${routes.privacy}"]`)).toBeHidden();
    expect((await page.request.get(routes.privacy)).status()).toBe(200);
  });

  test('in production there is no privacy page and nothing links to it', async () => {
    test.skip(!privacyDraft(), draftOnly);
    const PROD = productionDir();
    expect(existsSync(`${PROD}${routes.privacy}index.html`)).toBe(false);
    const pages = (readdirSync(PROD, { recursive: true }) as string[]).filter((file) =>
      file.endsWith('.html'),
    );
    expect(pages.length, 'the production build is there').toBeGreaterThan(10);
    // with the footer and the cookie note on its pages, so neither of them names the page
    const landing = readFileSync(`${PROD}/index.html`, 'utf8');
    expect(landing).toContain('class="site-footer');
    expect(landing).toContain('class="cookie-note');
    const naming = pages.filter((file) =>
      readFileSync(`${PROD}/${file}`, 'utf8').includes(routes.privacy),
    );
    expect(naming).toEqual([]);
    expect(readFileSync(`${PROD}/sitemap.xml`, 'utf8')).not.toContain(routes.privacy);
  });
});
