import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import sharp from 'sharp';
import { expect, type Page, test } from './base';
import { BRAND_FILES } from '../../src/lib/brand-kit';
import { formatDate, formatKc, formatTermin, formatVelikost } from '../../src/lib/format';
import { ALBUM_MODES, photoId } from '../../src/lib/photo-id';
import { routes } from '../../src/lib/routes';
import { theme } from '../../src/theme/year';
import { contrastRatio } from '../../tools/lib/contrast';
import { indexablePage } from '../../tools/sitemap';
import { parseDesignMd } from '../../tools/tokens-from-design';
import { animatedProps, clickInBar, cookieNoteClosed, openSettings, settled } from './helpers';

/**
 * What the site is built from right now. Tests about real pages read it, so confirming a text or
 * opening registration (docs/obsah-chybi.md) does not turn them red; states the real content lacks
 * today are tested on the fixtures in lab/sections.
 */
const cs = JSON.parse(readFileSync('src/i18n/cs.json', 'utf8'));
const content = (name: string) => JSON.parse(readFileSync(`src/content/${name}.json`, 'utf8'));
const camp = content('events/tabor-2027');
const site = content('site').main;
const landing = content('landing').main;
const team = Object.values(content('team')) as {
  funkce: string;
  foto?: string;
  dopis?: string[];
}[];
const anyDraft = (items: { draft?: boolean }[]) => items.some((item) => item.draft);
const articleCount = readdirSync('src/content/articles').length;
const documentsOfTheYear = (Object.values(content('documents')) as { rocnik: number }[]).filter(
  (doc) => doc.rocnik === camp.rok,
).length;
const preparing = camp.stav === 'pripravujeme';
const noticeShown = Boolean(
  site.notice && (!site.notice.kdyzStav || site.notice.kdyzStav === camp.stav),
);
type Album = {
  nazev: string;
  typ: 'tabor' | 'vikendovka';
  rok: number;
  externi?: string;
  fotky: { soubor: string; id?: string; alt: string; ramecek?: string; draft?: boolean }[];
};
const albumOf = (id: string) => (content('gallery') as Record<string, Album>)[id]!;
const draftPhotos = (id: string) => anyDraft(albumOf(id).fotky);
/** the first of the published articles, newest first, as loadArticles() orders them */
const newestArticle = () => {
  const items = readdirSync('src/content/articles').map((file) => {
    const head = readFileSync(`src/content/articles/${file}`, 'utf8').split('---')[1]!;
    const get = (key: string) => head.match(new RegExp(`^${key}: '?([^'\\n]*)'?$`, 'm'))?.[1];
    return {
      id: file.replace(/\.md$/, ''),
      titulek: get('titulek')!,
      datum: get('datum')!,
      stitek: get('stitek')!,
      draft: get('draft') === 'true',
    };
  });
  return items.filter((a) => !a.draft).sort((a, b) => b.datum.localeCompare(a.datum))[0]!;
};
const noNotice =
  'only while the real pages carry a notice (site.json); lab/sections has the fixtures';

/** The real pages: what a parent gets, on the paths production serves. */
async function open(page: Page, path = '/') {
  await page.goto(path, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
}

/** the landing page opens on its scene: the bar comes in with the first bit of scrolling (P30) */
async function openWithBar(page: Page, path = '/') {
  await open(page, path);
  await page.evaluate(() => window.scrollTo({ top: 120, behavior: 'instant' }));
  await expect
    .poll(() =>
      page.evaluate(() => document.querySelector('.site-nav')!.getBoundingClientRect().top),
    )
    .toBe(0);
}

/** whether the browser tells assistive technology that a button's popover is open */
async function expanded(page: Page, selector: string): Promise<boolean> {
  const cdp = await page.context().newCDPSession(page);
  const { root } = await cdp.send('DOM.getDocument');
  const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector });
  const { nodes } = await cdp.send('Accessibility.getPartialAXTree', {
    nodeId,
    fetchRelatives: false,
  });
  const state = nodes[0]?.properties?.find((p) => p.name === 'expanded')?.value.value;
  await cdp.detach();
  return state === true;
}

/** the integration puts no-break spaces into text, which a parent cannot tell from spaces */
const plain = (text: string | null) => (text ?? '').replace(/\u00a0/g, ' ');

const rgb = (hex: string) =>
  `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;

test.describe('the big sheet (ADR 0016)', () => {
  test('the column carries no paper of its own, and nothing on its way a filter, mask or clip-path', async ({
    page,
  }) => {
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
        paper: css.backgroundColor,
        shadow: css.boxShadow,
        width: css.maxInlineSize,
        edges: sheet.querySelectorAll('.sheet__edge, .sheet__rim').length,
      };
    });
    for (const effects of s.chain) expect(effects).toBe('none none none none');
    expect(s.paper).toBe('rgba(0, 0, 0, 0)');
    expect(s.shadow).toBe('none');
    expect(s.width).toBe('1152px');
    expect(s.edges).toBe(0);
  });

  test('over the scene the big sheet rises with a torn top edge and its shadow', async ({
    page,
  }) => {
    await open(page);
    const s = await page.evaluate(() => {
      const big = document.querySelector('.first-screen + .page-sheet')!;
      return {
        paper: getComputedStyle(big).backgroundColor,
        shadow: getComputedStyle(big).boxShadow,
        // the rim lies behind the tear: ::before under the page, ::after over it
        rim: getComputedStyle(big, '::before').maskImage,
        edge: getComputedStyle(big, '::after').maskImage,
        edgePaper: [
          getComputedStyle(big, '::after').backgroundImage,
          getComputedStyle(big, '::after').backgroundBlendMode,
        ],
        paperOf: [getComputedStyle(big).backgroundImage, getComputedStyle(big).backgroundBlendMode],
      };
    });
    expect(s.paper).toBe(rgb('#FBF3E0'));
    expect(s.shadow).not.toBe('none');
    expect(s.edge).toContain('torn-top-1');
    expect(s.rim).toContain('torn-rim-top-1');
    // the tear is the sheet's own paper: a grey band showed where the blend mode was lost
    expect(s.edgePaper).toEqual(s.paperOf);
  });

  for (const path of ['/', '/kontakty/', '/pro-rodice/', '/galerie/', '/neexistuje/']) {
    test(`${path} lies on the big sheet, no table, no things, no lamp`, async ({ page }) => {
      await open(page, path);
      const s = await page.evaluate(() => ({
        sheets: document.querySelectorAll('.page-sheet').length,
        table: document.querySelectorAll('.desk, .desk__item, .desk__lamp, .desk-item').length,
        body: getComputedStyle(document.body).backgroundColor,
        big: getComputedStyle(document.querySelector('.page-sheet')!).backgroundColor,
      }));
      expect(s.sheets).toBe(1);
      expect(s.table).toBe(0);
      expect(s.big).toBe(s.body);
    });
  }
});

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
    await expect(cta).toHaveText('Přihlášení');
    await expect(cta).toHaveAttribute('href', '/prihlaska/');
    await expect(page.locator('.site-nav__home')).toHaveAttribute('href', '/');
  });

  test('Info drops three cartons on strings under it', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openWithBar(page);
    const info = page.locator('.site-nav__items .info-menu > button');
    await clickInBar(page, '.site-nav__items .info-menu > button');
    const panel = page.locator('.info-menu__panel');
    await expect(panel).toBeVisible();
    await expect(panel.locator('a')).toHaveText(['Kontakty', 'Ke stažení', 'Pro rodiče']);
    await settled(page, '.info-menu');
    const button = (await info.boundingBox())!;
    const box = (await panel.boundingBox())!;
    const middle = (b: { x: number; width: number }) => b.x + b.width / 2;
    // gravity lines them up: centred under the button, one axis for all three (owner's review P2)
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
    expect(onPaperOnCarton).toEqual([true, true, true]);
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
    expect(falls).toHaveLength(3);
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
    for (const name of ['Kontakty', 'Ke stažení', 'Pro rodiče']) {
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

  test('on a phone the menu holds four pages, then Info with its three links', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openWithBar(page);
    await expect(page.locator('.site-nav__cta')).toBeVisible();
    await expect(page.locator('.site-nav__cta')).toHaveText('Přihlášení');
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
    ]);
    await expect(page.locator('#site-menu .paper-menu__group a')).toHaveCount(0);
    await expect(page.locator('#site-menu .paper-menu__item a')).toHaveCount(7);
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
    const built = readFileSync('node_modules/.cache/dist-prod/index.html', 'utf8');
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
    const built = readFileSync('node_modules/.cache/dist-prod/o-nas/index.html', 'utf8');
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

/** a note on the big sheet (Note.astro); `.note` alone is the handwriting role */
const NOTE = '.paper-note';

test.describe('the notes on the big sheet (ADR 0016, 0017)', () => {
  test('the landing lies as notes on the big sheet', async ({ page }) => {
    await open(page);
    const s = await page.evaluate((note) => {
      const grid = document.querySelector('.page-sheet .sheet .landing-notes');
      if (!grid) return { notes: 0, bare: ['no .landing-notes'] };
      return {
        notes: grid.querySelectorAll(note).length,
        // a heading for the reader alone lies nowhere
        bare: [...grid.querySelectorAll('h2, h3, p')]
          .filter((el) => !el.matches('.visually-hidden'))
          .filter((el) => !el.closest(`${note}, .event-card`))
          .map((el) => el.textContent!.trim().slice(0, 40)),
      };
    }, NOTE);
    expect(s.bare, 'words lie on a note or the card').toEqual([]);
    expect(s.notes).toBeGreaterThanOrEqual(6);
  });

  test("the notes come in the owner's order", async ({ page }) => {
    await open(page);
    const s = await page.evaluate((note) => {
      const grid = document.querySelector('.landing-notes')!;
      // the blocks' own anchors, not those inside them (#prihlaska is the card's)
      const ids = [...grid.querySelectorAll('[id]')]
        .filter((el) => !el.parentElement!.closest('.landing-notes [id]'))
        .map((el) => el.id);
      const follows = (a: Element, b: Element) =>
        Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
      const card = document.querySelector('#termin')!;
      const gallery = document.querySelector('#galerie')!;
      const points = [...document.querySelectorAll(`.about ${note}`)];
      return {
        ids,
        points: points.length,
        between: points.every((p) => follows(card, p) && follows(p, gallery)),
      };
    }, NOTE);
    expect(s.ids).toEqual(['o-tabore', 'termin', 'galerie', 'nastenka']);
    expect(s.points).toBe(4);
    expect(s.between, 'the points lie between the card and the album').toBe(true);
  });

  test("the first note says what the camp is, in the old site's words (P22)", async ({ page }) => {
    await open(page);
    const first = page.locator('#o-tabore');
    await expect(first).toHaveClass(/\bpaper-note--white\b/);
    await expect(first.locator('h2')).toHaveText('Dětský tábor Maledivy');
    const text = plain(await first.locator('p').first().textContent());
    for (const words of ['14denní', 'tematický', 'Naším cílem', '6–16 let']) {
      expect(text).toContain(words);
    }
  });

  test("the first note starts right under the sheet's edge (P21)", async ({ page }) => {
    for (const width of [390, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await open(page);
      const gap = await page.evaluate((note) => {
        const sheet = document.querySelector('.page-sheet')!.getBoundingClientRect();
        const first = document.querySelector(`.landing-notes ${note}`)!.getBoundingClientRect();
        return first.top - sheet.top;
      }, NOTE);
      expect(gap, `${width} px`).toBeGreaterThanOrEqual(0);
      expect(gap, `${width} px: at most --space-xl`).toBeLessThanOrEqual(48);
    }
  });

  test('the four points are notes of four colours', async ({ page }) => {
    await open(page);
    const tones = await page
      .locator(`.about ${NOTE}`)
      .evaluateAll((els) =>
        els.map((el) => [...el.classList].find((c) => c.startsWith('paper-note--'))),
      );
    expect(tones).toEqual([
      'paper-note--yellow',
      'paper-note--sky',
      'paper-note--white',
      'paper-note--brown',
    ]);
    const heading = page.locator('.about h2');
    await expect(heading).toHaveText('O táboře');
    await expect(heading).toHaveClass(/visually-hidden/);
    const more = page.locator('.landing-notes a', { hasText: 'Více o nás' });
    await expect(more).toHaveAttribute('href', '/o-nas/');
    const on = await more.evaluate((a, note) => {
      const paper = a.closest(note);
      return {
        brown: Boolean(paper?.classList.contains('paper-note--brown')),
        tapes: paper?.querySelectorAll('.m__fastener').length,
      };
    }, NOTE);
    expect(on).toEqual({ brown: true, tapes: 0 });
  });

  test('a white note stands off the sheet by its shadow', async ({ page }) => {
    await open(page);
    const filters = await page
      .locator('.paper-note--white > .m__lift')
      .evaluateAll((els) => els.map((el) => getComputedStyle(el).filter));
    expect(filters.length).toBeGreaterThanOrEqual(2);
    for (const filter of filters) expect(filter).toContain('drop-shadow');
  });

  test('the notes are taped with paper tape', async ({ page }) => {
    await open(page);
    const taped = await page.locator(`.landing-notes ${NOTE}`).evaluateAll((els) =>
      els.flatMap((note) => {
        const tape = note.querySelector<HTMLElement>(':scope > .m__fastener');
        if (!tape) return [];
        return [
          {
            tone: [...note.classList].find((c) => c.startsWith('paper-note--')),
            paper: tape.classList.contains('m__fastener--paper'),
            color: tape.style.getPropertyValue('--tape-color').trim(),
          },
        ];
      }),
    );
    expect(taped.length).toBeGreaterThan(0);
    for (const { tone, paper, color } of taped) {
      expect(paper, tone).toBe(true);
      // never sun: yellow is the button's (DESIGN.md § Hardware)
      expect(color, tone).toMatch(/^var\(--paper-(coral|palm|sea)\)$/);
      if (tone === 'paper-note--sky') expect(color, 'no sea on a blue note').not.toContain('sea');
    }
    // the card is a note too, held by one coral strip, as in the prototype
    const card = page.locator('.landing-notes > :has(#termin) .m__fastener--paper');
    await expect(card).toHaveCount(1);
    expect(await card.evaluate((el) => el.style.getPropertyValue('--tape-color').trim())).toBe(
      'var(--paper-coral)',
    );
  });

  test('the button never lies on or by a yellow note', async ({ page }) => {
    for (const width of [390, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await open(page);
      const s = await page.evaluate(() => {
        // the gap between two boxes, 0 when they touch or overlap
        const distance = (a: DOMRect, b: DOMRect) =>
          Math.hypot(
            Math.max(b.left - a.right, a.left - b.right, 0),
            Math.max(b.top - a.bottom, a.top - b.bottom, 0),
          );
        const box = (el: Element) => {
          const r = el.getBoundingClientRect();
          return new DOMRect(r.left, r.top + scrollY, r.width, r.height);
        };
        // the bar floats over the whole page: it is no neighbour of what lies on the sheet
        const buttons = [...document.querySelectorAll('.paper-button--primary')]
          .filter((el) => !el.closest('.site-nav'))
          .map(box)
          .filter((r) => r.width > 0);
        const notes = [...document.querySelectorAll('.paper-note--yellow')].map(box);
        const gaps = buttons.flatMap((b) => notes.map((n) => distance(b, n)));
        return { buttons: buttons.length, notes: notes.length, nearest: Math.min(...gaps) };
      });
      expect(s.buttons, `${width} px`).toBeGreaterThan(0);
      expect(s.notes, `${width} px`).toBeGreaterThan(0);
      expect(s.nearest, `${width} px`).toBeGreaterThanOrEqual(32);
    }
  });

  test("a tape never lies on a neighbour's words", async ({ page }) => {
    for (const width of [1024, 1200, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await open(page);
      const hits = await page.evaluate(() => {
        const grid = document.querySelector('.landing-notes')!;
        const words: { rect: DOMRect; on: Element; text: string }[] = [];
        const walker = document.createTreeWalker(grid, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const text = node.textContent!.trim();
          const on = node.parentElement!;
          if (!text || on.closest('.visually-hidden, [aria-hidden="true"]')) continue;
          const range = document.createRange();
          range.selectNodeContents(node);
          for (const rect of range.getClientRects()) words.push({ rect, on, text });
        }
        const out: string[] = [];
        for (const tape of grid.querySelectorAll('.m__fastener--tape')) {
          const t = tape.getBoundingClientRect();
          // its own piece: the note or print it holds, or the card it lies on
          const own = tape.closest('.m') ?? tape.parentElement!;
          for (const { rect: r, on, text } of words) {
            if (own.contains(on)) continue;
            if (r.left < t.right && r.right > t.left && r.top < t.bottom && r.bottom > t.top) {
              out.push(text.slice(0, 30));
            }
          }
        }
        return out;
      });
      expect(hits, `${width} px`).toEqual([]);
    }
  });

  // DESIGN.md § Layout: two neighbours never share a tilt or its sign, in one column or in two
  test('neighbouring notes lean opposite ways', async ({ page }) => {
    // 800 px: one column of notes at a tablet held upright
    for (const width of [390, 800, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await open(page);
      const same = await page.evaluate((note) => {
        const notes = [...document.querySelectorAll(note)].map((el) => ({
          box: el.getBoundingClientRect(),
          turn: parseFloat(getComputedStyle(el).rotate) || 0,
          name: el.textContent!.trim().slice(0, 20),
          own: el.classList.contains('news-note')
            ? 'news'
            : el.classList.contains('gallery-preview__note')
              ? 'album'
              : '',
        }));
        // next to each other: overlapping on one axis and close on the other, where a row of
        // short notes under a tall one leaves more than the grid's gap (160 px; the intro and the
        // first point lie some 500 px apart on a wide screen, with the card's button between)
        const near = (a: DOMRect, b: DOMRect) => {
          const gapX = Math.max(b.left - a.right, a.left - b.right);
          const gapY = Math.max(b.top - a.bottom, a.top - b.bottom);
          return (gapX < 0 && gapY <= 160) || (gapY < 0 && gapX <= 160);
        };
        const out: string[] = [];
        let pairs = 0;
        const met = new Set<string>();
        notes.forEach((a, i) =>
          notes.slice(i + 1).forEach((b) => {
            if (!near(a.box, b.box)) return;
            pairs++;
            met.add(a.own).add(b.own);
            if (Math.sign(a.turn) === Math.sign(b.turn)) {
              out.push(`${a.name} ${a.turn}° / ${b.name} ${b.turn}°`);
            }
          }),
        );
        return { pairs, out, met: [...met] };
      }, NOTE);
      // the album note and the news note take part, or the rule would hold for the rest only
      if (width === 390) expect(same.met, `${width} px`).toContain('album');
      if (width === 1440) expect(same.met, `${width} px`).toContain('news');
      expect(same.pairs, `${width} px`).toBeGreaterThanOrEqual(4);
      expect(same.out, `${width} px`).toEqual([]);
    }
  });

  test('the notes read in order on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    const s = await page.evaluate((note) => {
      const box = (el: Element) => el.getBoundingClientRect();
      return {
        tops: [...document.querySelectorAll(`.landing-notes :is(${note}, .event-card)`)].map(
          (el) => box(el).top,
        ),
        // the page clips what sticks out, so the scroll width alone would never tell
        out: [...document.querySelectorAll(`.landing-notes :is(${note}, .m__fastener--paper)`)]
          .map(box)
          .filter((r) => r.left < 0 || r.right > document.documentElement.clientWidth).length,
        scroll: document.documentElement.scrollWidth,
        page: document.documentElement.clientWidth,
      };
    }, NOTE);
    expect(s.tops.length).toBeGreaterThanOrEqual(8);
    for (let i = 1; i < s.tops.length; i++) {
      expect(s.tops[i]!, `piece ${i} lies below piece ${i - 1}`).toBeGreaterThan(s.tops[i - 1]!);
    }
    expect(s.out, 'a tilted note or its tape sticks out of the side').toBe(0);
    expect(s.scroll).toBeLessThanOrEqual(s.page);
  });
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

  test('a page too short to scroll keeps the straight edge', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 3000 });
    await open(page, '/kontakty/');
    const top = await edges(page);
    expect(top.strip).toBeLessThanOrEqual(top.plate);
  });

  test('the top of the page has a straight edge, a scrolled page a torn one', async ({ page }) => {
    await openClosed(page, '/pro-rodice/');
    const top = await edges(page);
    await expect
      .poll(async () => (await edges(page)).strip, 'the torn edge is pulled in behind the plate')
      .toBeLessThanOrEqual(top.plate);
    await page.evaluate(() => window.scrollTo({ top: 400, behavior: 'instant' }));
    await expect.poll(async () => (await edges(page)).strip).toBeGreaterThan(top.plate + 2);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await expect.poll(async () => (await edges(page)).strip).toBeLessThanOrEqual(top.plate);
  });

  test('a little scroll tears the whole edge out, never half of it', async ({ page }) => {
    // half out, the plate's straight edge showed with only a few teeth under it (owner's review P1)
    await page.setViewportSize({ width: 1440, height: 900 });
    await openClosed(page, '/pro-rodice/');
    const depth = await page.evaluate(() =>
      parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--edge-torn-depth')),
    );
    const top = await edges(page);
    for (const y of [4, 30, 60]) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y);
      await expect
        .poll(async () => (await edges(page)).strip - top.plate, `at ${y} px of scroll`)
        .toBeCloseTo(depth, 0);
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

  test('tearing moves only what the compositor can', async ({ page }) => {
    await openClosed(page, '/pro-rodice/');
    const properties = await page.locator('.site-nav__tear').evaluate((strip) =>
      strip
        .getAnimations()
        .flatMap((a) => (a.effect as KeyframeEffect).getKeyframes())
        .flatMap((frame) => Object.keys(frame))
        .filter((key) => !['offset', 'computedOffset', 'easing', 'composite'].includes(key)),
    );
    expect(new Set(properties)).toEqual(new Set(['translate']));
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
  const PROD = 'node_modules/.cache/dist-prod';
  /** read in the tests, not when the file loads: without privacy.md only these fail */
  const privacyFront = () => readFileSync('src/content/privacy.md', 'utf8').split('---')[1]!;
  const privacyDraft = () => /^draft: true$/m.test(privacyFront());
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
    for (const part of [poradatel.nazev, poradatel.ico, poradatel.adresa, kontakt.jmeno]) {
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

  test('in the lab the privacy page carries the draft note', async ({ page }) => {
    test.skip(!privacyDraft(), draftOnly);
    await open(page, routes.privacy);
    const title = privacyFront().match(/^nazev: '?([^'\n]+)'?$/m)![1]!;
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

test.describe('the top of the page', () => {
  test("in preparation the card says so and does not send parents to last year's form", async ({
    page,
  }) => {
    test.skip(!preparing, 'the camp is past its preparation; ctaFor has the other states');
    await open(page);
    await expect(page.locator('#termin')).toContainText('Termín upřesníme');
    const card = page.locator('#prihlaska .paper-button');
    await expect(card).toHaveText('Zeptat se na termín');
    await expect(card).toHaveAttribute('href', '/kontakty/');
    // the bar always leads to the application page, which says the state itself
    await expect(page.locator('.site-nav__cta')).toHaveText('Přihlášení');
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
      for (const text of [
        plain(formatTermin(camp.od, camp.do)),
        plain(formatKc(camp.cena.castka)),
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
    await expect(page.locator('[data-card="navrh"]')).toContainText('Návrh, čeká na potvrzení');
    await expect(page.locator('[data-card="otevrene"]')).not.toContainText('Návrh');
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

test.describe('about, one day and the team', () => {
  test('without data a section leaves nothing behind', async ({ page }) => {
    await open(page, '/lab/sections/');
    for (const name of ['den-chybi', 'den-prazdny', 'tym-prazdny']) {
      const html = await page.locator(`[data-empty="${name}"]`).evaluate((el) => el.innerHTML);
      expect(html.trim(), name).toBe('');
    }
  });

  // on the landing the points are notes on the big sheet, on the page about us words on it
  for (const [path, point] of [
    ['/', `.about ${NOTE}`],
    ['/o-nas/', '#o-tabore .about__point'],
  ] as const) {
    test(`about has its four points: ${path}`, async ({ page }) => {
      await open(page, path);
      await expect(page.locator('.about h2')).toHaveText('O táboře');
      await expect(page.locator(point)).toHaveCount(4);
      await expect(page.locator('.about')).toContainText('Bez telefonů');
    });
  }

  test('the day is a list in time order, with rain', async ({ page }) => {
    await open(page, '/o-nas/');
    const stops = page.locator('#den ol > li');
    await expect(page.locator('#den .day__time')).toHaveText([
      'Ráno',
      'Dopoledne',
      'V poledne',
      'Odpoledne',
      'Večer',
    ]);
    for (const stop of await stops.all()) await expect(stop.locator('p')).not.toBeEmpty();
    await expect(page.locator('#den .day__rain')).toContainText('Když prší');
    const numbering = await page
      .locator('#den ol')
      .evaluate((el) => getComputedStyle(el).listStyleType);
    expect(numbering).toBe('none');
    await expect(page.locator('#den .draft-note')).toHaveCount(landing.den.draft ? 1 : 0);
  });

  test('the day stops do not lean the same way', async ({ page }) => {
    await open(page, '/o-nas/');
    const signs = await page
      .locator('#den ol > li > .m')
      .evaluateAll((els) => els.map((el) => getComputedStyle(el).getPropertyValue('--tilt-sign')));
    expect(signs.length).toBe(5);
    for (let i = 1; i < signs.length; i++) expect(signs[i]).not.toBe(signs[i - 1]);
  });

  test('the main leader is bigger, and a person without a photo gets a label', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, '/o-nas/');
    const width = (sel: string) =>
      page
        .locator(sel)
        .first()
        .evaluate((el) => el.getBoundingClientRect().width);
    const leader = await width('#tym .team__leader .team-card');
    const instructor = await width('#tym .team__instructors .team-card');
    expect(leader).toBeGreaterThanOrEqual(1.4 * instructor);

    const withPhoto = team.filter((person) => person.foto).length;
    await expect(page.locator('#tym .m-instax')).toHaveCount(withPhoto);
    await expect(page.locator('#tym .team-card__label')).toHaveCount(team.length - withPhoto);
    const letter = team.find((person) => person.funkce === 'hlavni-vedouci')?.dopis;
    await expect(page.locator('#tym .team__letter')).toHaveCount(letter ? 1 : 0);
    await expect(page.locator('#tym')).toContainText('Marek Holčák');
    await expect(page.locator('#tym')).toContainText('Vendula Poláčková');
    await expect(page.locator('#tym')).toContainText('Zdravotnice');
  });

  test('instructors go by one word', async ({ page }) => {
    await open(page, '/o-nas/');
    const names = await page.locator('#tym .team__instructors .team-card__name').allTextContents();
    expect(names.length).toBe(7);
    for (const name of names) expect(name.trim()).toMatch(/^\S+$/);
  });

  test('a photo and a letter appear when they exist', async ({ page }) => {
    await open(page, '/lab/sections/');
    const team = page.locator('[data-team="s-fotkou"]');
    await expect(team.locator('.team__leader .m-instax')).toHaveCount(1);
    await expect(team.locator('.team__letter')).toContainText('Ukázka dopisu');
    await expect(team.locator('.team__letter .note')).toHaveText('Ukázka Vedoucí');
    const edge = await team.locator('.team__letter').getAttribute('class');
    expect(edge).toContain('edge-deckle');
  });

  for (const path of ['/', '/o-nas/']) {
    test(`a text column stays under 65 ch: ${path}`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await open(page, path);
      const over = await page.evaluate(() => {
        const probe = document.createElement('span');
        probe.textContent = '0';
        return [...document.querySelectorAll('.sheet p, .paper-note p')].flatMap((p) => {
          p.append(probe);
          const ch = probe.getBoundingClientRect().width;
          probe.remove();
          return p.getBoundingClientRect().width > 65 * ch + 1 ? [p.textContent!.slice(0, 40)] : [];
        });
      });
      expect(over).toEqual([]);
    });
  }
});

test.describe('the picture on the page about us (P27)', () => {
  test('/o-nas/ shows no picture until the owner chooses its photo', async ({ page }) => {
    // the lab hangs three on sample photos, so the page below is looked at for the right thing
    await open(page, '/lab/nastenka/');
    await expect(page.locator('#obraz .framed-photo')).toHaveCount(3);
    await open(page, '/o-nas/');
    const picture = page.locator('.framed-photo');
    await expect(picture).toHaveCount(landing.obraz ? 1 : 0);
    if (!landing.obraz) return;
    // between the camp with its day and the team; from 62 rem in the right third of the column
    const s = await picture.evaluate((el) => {
      const follows = (a: Element, b: Element) =>
        Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
      const column = document.querySelector('.about-us')!.getBoundingClientRect();
      const box = el.getBoundingClientRect();
      return {
        order:
          follows(document.querySelector('.about-pair')!, el) &&
          follows(el, document.querySelector('#tym')!),
        centre: (box.left + box.width / 2 - column.left) / column.width,
        wide: innerWidth >= 62 * 16,
      };
    });
    expect(s.order).toBe(true);
    if (s.wide) expect(s.centre).toBeGreaterThan(2 / 3);
  });

  test('the picture: its window is a still mask on the face of the frame, whose shadow falls in', async ({
    page,
  }) => {
    await open(page, '/lab/nastenka/');
    const frames = await page.locator('#obraz .framed-photo__frame').evaluateAll((els) =>
      els.map((frame) => {
        const lift = getComputedStyle(frame.querySelector(':scope > .m__lift')!);
        const face = getComputedStyle(frame.querySelector(':scope > .m__lift > .m__paper')!);
        return {
          liftMask: lift.maskImage,
          liftFilter: lift.filter,
          faceMask: face.maskImage,
          faceTransition: face.transitionProperty + face.transitionDuration,
          faceAnimation: face.animationName,
        };
      }),
    );
    expect(frames).toHaveLength(3);
    for (const f of frames) {
      expect(f.liftMask, 'never on the lift, or the shadow would not fall into the window').toBe(
        'none',
      );
      expect(f.liftFilter).toContain('drop-shadow');
      expect(f.faceMask).toContain('url(');
      expect(f.faceTransition).toBe('all0s');
      expect(f.faceAnimation).toBe('none');
    }
  });

  test('the picture is at most 24 rem wide, 80 % of the column on a phone, its print A4 upright', async ({
    page,
  }) => {
    await open(page, '/lab/nastenka/');
    const s = await page.locator('#obraz .framed-photo').evaluateAll((els) =>
      els.map((el) => {
        const figure = el as HTMLElement;
        const room = figure.parentElement!.clientWidth;
        const print = figure.querySelector('.framed-photo__print') as HTMLElement;
        // the frame with the walls of its window: it and the print lie on the backing's face
        const mat = figure.querySelector('.framed-photo__mat') as HTMLElement;
        const img = figure.querySelector('.framed-photo__print img')!;
        return {
          width: figure.offsetWidth,
          room,
          ratio: print.offsetHeight / print.offsetWidth,
          inside:
            print.offsetLeft > mat.offsetLeft &&
            print.offsetTop > mat.offsetTop &&
            print.offsetLeft + print.offsetWidth < mat.offsetLeft + mat.offsetWidth &&
            print.offsetTop + print.offsetHeight < mat.offsetTop + mat.offsetHeight,
          fit: getComputedStyle(img).objectFit,
        };
      }),
    );
    expect(s).toHaveLength(3);
    for (const f of s) {
      expect(f.width).toBeCloseTo(Math.min(24 * 16, 0.8 * f.room), 0);
      expect(f.ratio, 'A4 on its side would be a landscape').toBeCloseTo(297 / 210, 2);
      expect(f.inside, 'the edges of the print lie under the frame').toBe(true);
      expect(f.fit).toBe('cover');
    }
  });
});

test.describe('gallery preview, other events, references', () => {
  test('the album is prints lying on the sheet', async ({ page }) => {
    await open(page);
    const album = page.locator('#galerie');
    // a blue note carries the heading and the way to the album, the prints lie beside it
    const note = album.locator('.paper-note--sky');
    await expect(note).toHaveCount(1);
    await expect(note.locator('h2')).toHaveText('Galerie');
    // it leads to one album and says which
    const all = note.locator('a', { hasText: 'Prohlédnout album Tábor 2026' });
    await expect(all).toHaveAttribute('href', '/galerie/tabor-2026/');
    const prints = album.locator('.m-instax');
    await expect(prints).toHaveCount(3);
    await expect(album.locator('.m-instax.fastener-tape')).toHaveCount(3);
    await expect(album.locator('.m-instax .m__fastener--tape')).toHaveCount(3);
    const links = await prints
      .locator('.m__link')
      .evaluateAll((els) => els.map((a) => a.getAttribute('href')));
    expect(links).toEqual([
      '/galerie/tabor-2026/sample-instax/',
      '/galerie/tabor-2026/sample-drone/',
      '/galerie/tabor-2026/sample-gopro/',
    ]);
    // no line and no pegs: the landing's hardware is tape alone
    await expect(album.locator('.clothesline, .m__fastener--peg')).toHaveCount(0);
    await expect(
      page.locator('.landing-notes .m__fastener--peg, .landing-notes .clothesline'),
    ).toHaveCount(0);
    await expect(album.locator('.draft-note')).toHaveCount(draftPhotos('tabor-2026') ? 1 : 0);
  });

  test('the landing preview leads into the album', async ({ page }) => {
    // the newest album with photos of its own, whatever frame they name or leave to the album, its
    // drafts shown as the lab build shows them
    const order = { tabor: 0, vikendovka: 1 };
    const [newest] = Object.entries(content('gallery') as Record<string, Album>)
      .filter(([, a]) => a.fotky.length > 0)
      .toSorted(([, a], [, b]) => b.rok - a.rok || order[a.typ] - order[b.typ]);
    expect(newest![0]).toBe('tabor-2026');
    await open(page);
    const hrefs = await page
      .locator('#galerie a')
      .evaluateAll((links) => links.map((a) => a.getAttribute('href')!));
    expect(hrefs.length).toBeGreaterThan(1);
    for (const href of hrefs) {
      expect(href).toMatch(new RegExp(`^${routes.album(newest![0])}`));
      expect((await page.request.get(href)).status(), href).toBe(200);
    }
    // and production never leads to an album page it does not build: an album shows in the
    // preview by photos of its own, and its drafts are not those
    const DIST = 'node_modules/.cache/dist-prod';
    const built = readFileSync(`${DIST}/index.html`, 'utf8');
    for (const [, href] of built.matchAll(/href="(\/galerie\/[^"]+)"/g)) {
      expect(existsSync(`${DIST}${href}index.html`), href).toBe(true);
    }
  });

  test('the landing and the shelf agree on the newest album with photos of its own', async ({
    page,
  }) => {
    // the album the landing leads into is the first one on the shelf with a page of its own
    const SHELF = '.shelf__title a';
    const LANDING = '.gallery-preview__note a';
    const first = (selector: string) =>
      page
        .locator(selector)
        .evaluateAll(
          (links) =>
            links
              .map((a) => a.getAttribute('href')!)
              .find((href) => href.startsWith('/galerie/')) ?? null,
        );
    // the lab build shows the drafts, so an album of drafts has its page there
    await open(page, routes.gallery);
    const onShelf = await first(SHELF);
    expect(onShelf).toBe(routes.album('tabor-2026'));
    await open(page);
    expect(await first(LANDING)).toBe(onShelf);
    // production leaves the drafts out and the two still agree (an album of drafts alone, as
    // tabor-2026 is today, leads both to Rajče)
    const DIST = 'node_modules/.cache/dist-prod';
    const built = async (file: string, selector: string) => {
      const html = readFileSync(`${DIST}/${file}`, 'utf8');
      await page.setContent(html.replace(/<script[\s\S]*?<\/script>/g, ''));
      return first(selector);
    };
    expect(await built('index.html', LANDING)).toBe(await built('galerie/index.html', SHELF));
  });

  test('the newest news item is one brown note', async ({ page }) => {
    await open(page);
    const news = page.locator('#nastenka');
    await expect(news).toHaveCount(1);
    expect(await news.evaluate((el) => el.tagName)).toBe('ARTICLE');
    await expect(news).toHaveClass(/\bpaper-note--brown\b/);
    const first = newestArticle();
    await expect(news.locator('time')).toHaveAttribute('datetime', first.datum);
    await expect(news.locator('time')).toHaveText(formatDate(first.datum));
    await expect(news.locator('.news-note__label')).toHaveText(cs.news[first.stitek]);
    await expect(news.locator('a', { hasText: first.titulek })).toHaveAttribute(
      'href',
      routes.article(first.id),
    );
    await expect(news.locator('a', { hasText: 'Celá nástěnka' })).toHaveAttribute(
      'href',
      '/aktuality/',
    );
  });

  test('without photos there is no line, only the link to the albums', async ({ page }) => {
    await open(page, '/lab/sections/');
    const preview = page.locator('[data-fixture="galerie-bez-fotek"]');
    await expect(preview.locator('.clothesline')).toHaveCount(0);
    await expect(preview.locator('figure')).toHaveCount(0);
    const link = preview.locator('a', { hasText: 'Fotky na Rajčeti' });
    await expect(link).toHaveAttribute('href', /rajce/);
    const html = await page
      .locator('[data-empty="galerie-prazdna"]')
      .evaluate((el) => el.innerHTML);
    expect(html.trim()).toBe('');
  });

  test('without an article there is no news note', async ({ page }) => {
    await open(page, '/lab/sections/');
    const html = await page
      .locator('[data-empty="nastenka-prazdna"]')
      .evaluate((el) => el.innerHTML);
    expect(html.trim()).toBe('');
  });

  test('one photo lies alone on the sheet', async ({ page }) => {
    // its photo names no frame: the album chooses one, and the landing lays the album's print
    await open(page, '/lab/sections/');
    const album = page.locator('[data-fixture="galerie-jedna"]');
    await expect(album.locator('.m-instax')).toHaveCount(1);
    await expect(album.locator('.clothesline')).toHaveCount(0);
  });

  test('references: at most 4, with name and year', async ({ page }) => {
    await open(page, '/lab/sections/');
    const quotes = page.locator('[data-fixture="reference"] .quote');
    await expect(quotes).toHaveCount(4);
    for (const caption of await quotes.locator('figcaption').allTextContents()) {
      expect(plain(caption)).toMatch(/^.+, \d{4}$/);
    }
    const html = await page
      .locator('[data-empty="reference-prazdne"]')
      .evaluate((el) => el.innerHTML);
    expect(html.trim()).toBe('');
    await open(page, '/o-nas/');
    await expect(page.locator('#reference')).toHaveCount(0);
  });

  test('neighbouring references do not lean the same way', async ({ page }) => {
    await open(page, '/lab/sections/');
    const signs = await page
      .locator('[data-fixture="reference"] .quote')
      .evaluateAll((els) => els.map((el) => getComputedStyle(el).getPropertyValue('--tilt-sign')));
    for (let i = 1; i < signs.length; i++) expect(signs[i]).not.toBe(signs[i - 1]);
  });

  test('the frame follows where the photo comes from', async ({ page }) => {
    await open(page, '/lab/sections/');
    for (const [frame, cls] of [
      ['instax', '.m-instax:not(.m-instax--classic)'],
      ['classic', '.m-instax--classic'],
      ['drone', '.m-drone'],
      ['gopro', '.m-gopro'],
      ['dslr', '.m-dslr'],
      ['film', '.m-film'],
    ] as const) {
      const box = page.locator(`[data-frame="${frame}"]`);
      await expect(box.locator(cls), frame).toHaveCount(1);
      await expect(box.locator('a[href="#frames"]'), frame).toHaveCount(1);
      await expect(box.locator('img').first(), frame).toHaveAttribute('alt', /Ukázka/);
    }
  });

  test('a device with a link says where it leads', async ({ page }) => {
    await open(page, '/lab/sections/');
    const link = page.locator('[data-frame="drone"] a');
    await expect(link).toHaveAccessibleName(/Ukázka/);
  });
});

test.describe("parents' information, FAQ, articles, joining the team", () => {
  test('storno is there with its stamp, and only there', async ({ page }) => {
    await open(page, '/pro-rodice/');
    const parents = plain(await page.locator('#pro-rodice').textContent());
    for (const share of ['100 %', '50 %', '25 %']) expect(parents).toContain(share);
    await expect(page.locator('.stamp')).toHaveCount(1);
    await expect(page.locator('[data-block="storno"] .stamp')).toHaveText('Důležité');
  });

  test('the cards of the calmest section lie straight', async ({ page }) => {
    await open(page, '/pro-rodice/');
    const turns = await page
      .locator('.parents__block > .m')
      .evaluateAll((els) => els.map((el) => getComputedStyle(el).rotate));
    expect(turns.length).toBeGreaterThanOrEqual(5);
    for (const turn of turns) expect(['none', '0deg']).toContain(turn);
  });

  test('a document of another year is not on the page', async ({ page }) => {
    await open(page, '/ke-stazeni/');
    await expect(page.locator('.envelope')).toHaveCount(0);
    expect(await page.content()).not.toContain('prihlaska_tabor');

    await open(page, '/lab/sections/');
    const envelope = page.locator('[data-fixture="dokumenty"] .envelope');
    await expect(envelope).toContainText('Ukázka přihlášky');
    await expect(envelope).toContainText('2027');
    await expect(envelope).toContainText('236 kB');
    await expect(envelope.locator('a').first()).toHaveAttribute(
      'href',
      'https://example.com/ukazka.pdf',
    );
  });

  test("parents' checklist: each fact on its page", async ({ page }) => {
    for (const [path, facts] of [
      ['/kontakty/', ['IČO', '14185946', '736 210 687']],
      ['/o-nas/', ['Marek Holčák', 'Vendula Poláčková']],
      ['/pro-rodice/', ['Borač', '2402166539/2010']],
    ] as const) {
      await open(page, path);
      const text = plain(await page.locator('main').textContent());
      for (const fact of facts) expect(text, `${path}: ${fact}`).toContain(fact);
    }
  });

  test('FAQ is real details, 8 to 12', async ({ page }) => {
    await open(page, '/pro-rodice/');
    const count = await page.locator('#faq details.faq').count();
    expect(count).toBeGreaterThanOrEqual(8);
    expect(count).toBeLessThanOrEqual(12);
    const unconfirmed = anyDraft(Object.values(content('faq')));
    expect((await page.locator('#faq .draft-note').count()) > 0).toBe(unconfirmed);
  });

  test('without FAQ there is no section', async ({ page }) => {
    await open(page, '/lab/sections/');
    const html = await page.locator('[data-empty="faq-prazdne"]').evaluate((el) => el.innerHTML);
    expect(html.trim()).toBe('');
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('a question still opens', async ({ page }) => {
      await page.goto('/pro-rodice/');
      const first = page.locator('#faq details.faq').first();
      await expect(first).not.toHaveAttribute('open');
      await first.locator('summary').click();
      await expect(first).toHaveAttribute('open');
    });
  });

  test('the sections come in the order PRODUCT gives', async ({ page }) => {
    await open(page);
    // PRODUCT.md § Hlavní stránka: what the camp is, the card, the points, the album
    const order = ['#o-tabore', '#termin', '.about', '#galerie'];
    const found = await page.evaluate((blocks) => {
      const grid = document.querySelector('.landing-notes')!;
      const els = blocks.map((sel) => grid.querySelector(sel));
      return els.map((el, i) =>
        i === 0
          ? Boolean(el)
          : Boolean(
              el &&
              els[i - 1] &&
              els[i - 1]!.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING,
            ),
      );
    }, order);
    expect(found).toEqual(order.map(() => true));
  });
});

test.describe('pages of their own', () => {
  test('news: newest first, each with its label and its own page', async ({ page }) => {
    await open(page, '/aktuality/');
    await expect(page.locator('h1')).toHaveCount(1);
    const items = page.locator('.board__item');
    await expect(items).toHaveCount(articleCount);
    // after any coming event; the whole order of the board is in board.spec.ts
    await expect(
      page.locator('.board__item:not(.board__item--coming) h2 a').first(),
    ).toHaveAttribute('href', routes.article(newestArticle().id));
    const labels = await items.locator('.board__label').allTextContents();
    expect(labels).toHaveLength(articleCount);
    for (const label of labels) expect(['Fotky', 'Akce', 'Článek']).toContain(label.trim());

    await items.first().locator('h2 a').click();
    await expect(page).toHaveURL(/\/aktuality\/[a-z0-9-]+\/$/);
    await open(page, '/aktuality/po-stopach-borace/');
    await expect(page.locator('h1')).toHaveText('Po stopách borače');
    await expect(page.locator('article time')).toHaveAttribute('datetime', '2022-10-20');
    await expect(page.locator('article')).toContainText('Ahoj táborníci');
    await expect(page.locator('main a[href="/aktuality/"]')).toHaveCount(1);
  });

  test('every page of the menu stands on its own', async ({ page }) => {
    for (const path of [
      '/tabor/2027/',
      '/aktuality/',
      '/galerie/',
      '/o-nas/',
      '/kontakty/',
      '/ke-stazeni/',
      '/pro-rodice/',
      '/prihlaska/',
    ]) {
      const response = await page.goto(path, { waitUntil: 'networkidle' });
      expect(response?.status(), path).toBe(200);
      await expect(page.locator('h1'), path).toHaveCount(1);
    }
  });

  test('/tabor/ leads to the coming year', async ({ page }) => {
    await page.goto('/tabor/');
    await expect(page).toHaveURL(new RegExp(`/tabor/${camp.rok}/$`));
    await expect(page.locator('h1')).toHaveCount(1);
  });

  test('each fact has one place', async ({ page }) => {
    await open(page, '/pro-rodice/');
    const parents = plain(await page.locator('main').textContent());
    expect(parents).not.toContain('5 000 Kč');
    expect(parents).not.toContain('14185946');
    await expect(page.locator('main .envelope')).toHaveCount(0);
    await open(page, '/kontakty/');
    const contacts = plain(await page.locator('main').textContent());
    expect(contacts).toContain('14185946');
    expect(contacts).toContain('736 210 687');
    await open(page, '/o-nas/');
    for (const id of ['#den', '#tym']) {
      await expect(page.locator(id), id).toHaveCount(1);
    }
  });

  test('the download page holds the documents first, and /dokumenty/ is gone', async ({ page }) => {
    await open(page, '/ke-stazeni/');
    await expect(page.locator('main h1')).toHaveText('Ke stažení');
    await expect(page.locator('main :is(h2, h3)').first()).toHaveText('Dokumenty');
    await expect(page).toHaveTitle(`${cs.pages.keStazeni.nazev} — DT Maledivy`);
    const gone = await page.request.get('/dokumenty/');
    expect(gone.status()).toBe(404);
  });

  test('the downloads page offers the logo, the colours and the social images', async ({
    page,
  }) => {
    await open(page, '/ke-stazeni/');
    const kit = page.locator('main .brand-kit');
    await expect(kit.locator('h2')).toHaveText(cs.brandKit.nadpis);
    // under the documents (plan 6A, decision 4)
    const below = await page.evaluate(() => {
      const docs = document.querySelector('main :is(.envelope, .documents__empty)')!;
      const kitEl = document.querySelector('main .brand-kit')!;
      return Boolean(docs.compareDocumentPosition(kitEl) & Node.DOCUMENT_POSITION_FOLLOWING);
    });
    expect(below).toBe(true);

    // every file is there, saved under the camp's name, and the slip says its real size
    const slips = await kit.locator('.brand-kit__file').evaluateAll((els) =>
      els.map((el) => ({
        href: el.querySelector('a')!.getAttribute('href')!,
        download: el.querySelector('a')!.getAttribute('download')!,
        size: el.querySelector('.brand-kit__size')!.textContent!.trim(),
      })),
    );
    expect(slips.map(({ href }) => href)).toEqual(BRAND_FILES.map(({ file }) => `/brand/${file}`));
    for (const { href, download, size } of slips) {
      expect((await page.request.get(href)).status(), href).toBe(200);
      expect(download, href).toMatch(/^dt-maledivy-[a-z0-9-]+\.(svg|png)$/);
      expect(plain(size), href).toBe(formatVelikost(statSync(`public${href}`).size));
    }

    // the core of the palette, each swatch a token of DESIGN.md in its own colour (by day)
    const design = readFileSync('../DESIGN.md', 'utf8');
    const { colors } = parseDesignMd(design);
    const core = design
      .match(/jádro je \*\*([^*]+)\*\*/)![1]!
      .split(' + ')
      .map((name) => `paper-${name}`);
    const swatches = await kit.locator('[data-token]').evaluateAll((els) =>
      els.map((el) => ({
        token: (el as HTMLElement).dataset.token!,
        text: el.textContent!.replace(/\s+/g, ' ').trim(),
        color: getComputedStyle(el.querySelector('.m__paper')!).backgroundColor,
      })),
    );
    expect(swatches.map(({ token }) => token)).toEqual(core);
    for (const { token, text, color } of swatches) {
      const hex = colors[token]!;
      expect(hex, token).toMatch(/^#[0-9A-F]{6}$/);
      expect(text, token).toBe(`${token} ${hex}`);
      expect(color, token).toBe(rgb(hex));
    }
    // by night the papers around turn moonlit, and a swatch still shows the colour its hex names
    await page.evaluate(() => localStorage.setItem('lighting-mode', 'noc'));
    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.locator('html')).toHaveAttribute('data-lighting', 'night');
    const night = await kit
      .locator('[data-token] .m__paper')
      .evaluateAll((els) => els.map((el) => getComputedStyle(el).backgroundColor));
    expect(night).toEqual(swatches.map(({ token }) => rgb(colors[token]!)));
  });

  test('the board and the page for parents carry their names from the menu', async ({ page }) => {
    // in the heading; the title says it in the words parents search (plan 6B, decision 2)
    await open(page, '/aktuality/');
    await expect(page.locator('main h1')).toHaveText('Nástěnka');
    await expect(page).toHaveTitle(`${cs.pages.aktuality.nazev} — DT Maledivy`);
    await open(page, '/pro-rodice/');
    await expect(page.locator('main h1')).toHaveText('Pro rodiče');
    await expect(page).toHaveTitle(`${cs.pages.proRodice.nazev} — DT Maledivy`);
  });

  test('without documents of the year the page says so', async ({ page }) => {
    test.skip(documentsOfTheYear > 0, 'the year has its documents; the lab shows the envelope');
    await open(page, '/ke-stazeni/');
    await expect(page.locator('main .envelope')).toHaveCount(0);
    await expect(page.locator('main')).toContainText(
      `Dokumenty na tábor ${camp.rok} zveřejníme spolu s přihláškou.`,
    );
  });

  test('in preparation the application page offers no form of last year', async ({ page }) => {
    test.skip(!preparing, 'the camp is past its preparation');
    await open(page, '/prihlaska/');
    await expect(page.locator('main')).toContainText('Přihlášky připravujeme.');
    const links = await page
      .locator('main a[href]')
      .evaluateAll((els) => els.map((el) => el.getAttribute('href')!));
    const forms = links.filter((l) => /prihlaska_tabor|docs\.google\.com\/forms|\.pdf$/.test(l));
    expect(forms).toEqual([]);
    if (camp.prihlaskaUrl) expect(links).not.toContain(camp.prihlaskaUrl);
  });

  test('an article stays readable: one column under 65 characters', async ({ page }) => {
    await open(page, '/aktuality/po-stopach-borace/');
    const over = await page.evaluate(() => {
      const probe = document.createElement('span');
      probe.textContent = '0';
      return [...document.querySelectorAll('article p')].flatMap((p) => {
        p.append(probe);
        const ch = probe.getBoundingClientRect().width;
        probe.remove();
        return p.getBoundingClientRect().width > 65 * ch + 1 ? [p.textContent!.slice(0, 30)] : [];
      });
    });
    expect(over).toEqual([]);
  });

  test('every page has its own title and description', async ({ page }) => {
    const seen = new Set<string>();
    for (const path of [
      '/',
      '/aktuality/',
      '/aktuality/po-stopach-borace/',
      '/pro-rodice/',
      '/kontakty/',
      '/o-nas/',
      '/ke-stazeni/',
      '/prihlaska/',
      '/tabor/2027/',
    ]) {
      await open(page, path);
      const title = await page.title();
      expect(seen.has(title), `${path}: ${title}`).toBe(false);
      seen.add(title);
      const description = page.locator('meta[name="description"]');
      await expect(description, path).toHaveAttribute('content', /\S/);
    }
  });

  test('every page title ends with the site name once', async () => {
    // the built pages but the lab's own: each names itself, then the site (plan 6A, decision 5)
    const pages = (readdirSync('dist', { recursive: true }) as string[]).filter(
      (file) => file.endsWith('.html') && !file.startsWith('lab/'),
    );
    expect(pages.length, 'the build is there').toBeGreaterThan(10);
    const wrong = pages.flatMap((file) => {
      const title = plain(readFileSync(`dist/${file}`, 'utf8').match(/<title>([^<]*)</)?.[1] ?? '');
      const once = title.endsWith('DT Maledivy') && title.split('DT Maledivy').length === 2;
      return once ? [] : [`${file}: ${title}`];
    });
    expect(wrong).toEqual([]);
  });

  /**
   * Titles and descriptions of the production build (plan 6B) as a search engine reads them: the
   * entities decoded once, so a text escaped twice still shows an entity, and no-break spaces as
   * spaces. Read from the files, so no server is needed.
   */
  const PROD = 'node_modules/.cache/dist-prod';
  const ENTITIES: Record<string, string> = {
    amp: '&',
    lt: '<',
    gt: '>',
    quot: '"',
    apos: "'",
    nbsp: '\u00a0',
  };
  const decodedOnce = (raw: string) =>
    raw.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (whole, name: string) =>
      name.startsWith('#')
        ? String.fromCodePoint(Number(/^#x/i.test(name) ? `0${name.slice(1)}` : name.slice(1)))
        : (ENTITIES[name] ?? whole),
    );
  const headOf = (file: string) => {
    const html = readFileSync(`${PROD}/${file}`, 'utf8');
    const shown = (raw?: string) => (raw === undefined ? undefined : plain(decodedOnce(raw)));
    return {
      title: shown(html.match(/<title>([^<]*)<\/title>/)?.[1]),
      description: shown(html.match(/<meta name="description" content="([^"]*)"/)?.[1]),
    };
  };
  /** letter by letter, as a search engine counts */
  const letters = (text = '') => [...text].length;
  /** what production asks search engines to index (tools/sitemap.ts), as files of the build */
  const indexedPages = () =>
    (readdirSync(PROD, { recursive: true }) as string[]).filter(
      (file) =>
        file.endsWith('.html') &&
        indexablePage(
          `/${file.replace(/index\.html$/, '')}`,
          readFileSync(`${PROD}/${file}`, 'utf8'),
        ),
    );

  test('every fixed page has a title of at most 60 characters and a description of 70 to 160', () => {
    // the pages of plan 6B's table; an album has its page and the privacy page is built only once
    // they are out, so those two are measured when production has them
    const always = [
      'index.html',
      `tabor/${camp.rok}/index.html`,
      'aktuality/index.html',
      'galerie/index.html',
      'o-nas/index.html',
      'kontakty/index.html',
      'ke-stazeni/index.html',
      'pro-rodice/index.html',
      'prihlaska/index.html',
    ];
    const once = [
      ...Object.keys(content('gallery')).map((id) => `galerie/${id}/index.html`),
      'ochrana-osobnich-udaju/index.html',
    ].filter((file) => existsSync(`${PROD}/${file}`));
    for (const file of always) expect(existsSync(`${PROD}/${file}`), file).toBe(true);
    const wrong = [...always, ...once].flatMap((file) => {
      const { title, description } = headOf(file);
      return [
        ...(letters(title) > 60 ? [`title of ${letters(title)}: ${title}`] : []),
        ...(letters(description) < 70 || letters(description) > 160
          ? [`description of ${letters(description)}: ${description}`]
          : []),
        // escaped twice: after one decoding an entity is left
        ...[title, description].filter((text) => /&(#?\w+);/.test(text ?? '')),
      ].map((problem) => `${file}: ${problem}`);
    });
    expect(wrong).toEqual([]);
  });

  test('no title or description shows a placeholder or a missing value', () => {
    const pages = indexedPages();
    expect(pages.length, 'the production build is there').toBeGreaterThan(10);
    const wrong = pages.flatMap((file) =>
      Object.entries(headOf(file)).flatMap(([what, text]) =>
        text?.trim() && !/undefined|NaN|[{[]| {2}|&(#?\w+);/.test(text)
          ? []
          : [`${file}, ${what}: ${text}`],
      ),
    );
    expect(wrong).toEqual([]);
  });

  test('titles and descriptions differ from page to page', () => {
    const pages = indexedPages();
    expect(pages.length, 'the production build is there').toBeGreaterThan(10);
    const seen = new Map<string, string>();
    const wrong = pages.flatMap((file) =>
      Object.entries(headOf(file)).flatMap(([what, text]) => {
        const key = `${what}: ${text}`;
        const other = seen.get(key);
        seen.set(key, file);
        return other ? [`${file} as ${other}, ${key}`] : [];
      }),
    );
    expect(wrong).toEqual([]);
  });

  test('a description promises a day, a nurse, a letter or a form only where its page shows one', () => {
    // plan 6B, decision 3: the clauses that hang on a part of their page
    const promises = [
      { file: 'o-nas/index.html', says: /jeden den/i, shows: /<section[^>]* id="?den"?/ },
      { file: 'o-nas/index.html', says: /zdravotnic/i, shows: />Zdravotnice</ },
      { file: 'kontakty/index.html', says: /dopis/i, shows: /class="letter"/ },
      { file: 'ke-stazeni/index.html', says: /ke stažení/i, shows: /class="envelope"/ },
    ];
    const wrong = promises.flatMap(({ file, says, shows }) => {
      const { description = '' } = headOf(file);
      const html = readFileSync(`${PROD}/${file}`, 'utf8');
      return says.test(description) && !shows.test(html) ? [`${file}: ${description}`] : [];
    });
    expect(wrong).toEqual([]);
  });

  /**
   * The structured data of the production build (plan 6B, Task 2), read from the files: every data
   * block a page has, so a second one shows, parsed as a search engine parses it.
   */
  type Item = Record<string, unknown> & { '@type'?: string };
  const builtFiles = () =>
    (readdirSync(PROD, { recursive: true }) as string[]).filter((file) => file.endsWith('.html'));
  const pathOf = (file: string) => `/${file.replace(/index\.html$/, '')}`;
  const dataBlocks = (html: string) =>
    [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(
      (match) => match[1]!,
    );
  const itemsOf = (html: string) =>
    dataBlocks(html).flatMap((block) => JSON.parse(block) as Item[]);

  test('every data block on a built page is valid JSON for schema.org', () => {
    const files = builtFiles();
    expect(files.length, 'the production build is there').toBeGreaterThan(10);
    const wrong = files.flatMap((file) => {
      const html = readFileSync(`${PROD}/${file}`, 'utf8');
      const blocks = dataBlocks(html);
      if (blocks.length > 1) return [`${file}: ${blocks.length} data blocks`];
      if (blocks.length === 0) return [];
      // a page search engines are asked to leave alone tells them nothing either
      if (!indexablePage(pathOf(file), html)) return [`${file}: data on a page not to index`];
      let data: unknown;
      try {
        data = JSON.parse(blocks[0]!);
      } catch (error) {
        return [`${file}: ${String(error)}`];
      }
      if (!Array.isArray(data) || data.length === 0) return [`${file}: not a list of items`];
      return (data as Item[])
        .filter((item) => item['@context'] !== 'https://schema.org')
        .map((item) => `${file}: ${item['@type']} without its @context`);
    });
    expect(wrong).toEqual([]);
    expect(dataBlocks(readFileSync(`${PROD}/index.html`, 'utf8')), 'the landing').toHaveLength(1);
  });

  test('every indexed subpage has one breadcrumb trail ending at its own address', () => {
    const pages = indexedPages();
    expect(pages.length, 'the production build is there').toBeGreaterThan(10);
    /** what a reader sees in the H1, the name the trail gives the page */
    const heading = (html: string) =>
      plain(
        decodedOnce((html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '').replace(/<[^>]+>/g, '')),
      )
        .replace(/\s+/g, ' ')
        .trim();
    const wrong = pages.flatMap((file) => {
      const html = readFileSync(`${PROD}/${file}`, 'utf8');
      const trails = itemsOf(html).filter((item) => item['@type'] === 'BreadcrumbList');
      if (file === 'index.html')
        return trails.length > 0 ? ['index.html: a trail on the landing'] : [];
      if (trails.length !== 1) return [`${file}: ${trails.length} breadcrumb trails`];
      const items = trails[0]!.itemListElement as {
        position: number;
        name: string;
        item: string;
      }[];
      const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
      const last = items.at(-1)!;
      return [
        ...(items[0]?.name === cs.drobky.uvod && items[0].item === new URL('/', canonical).href
          ? []
          : [`starts at ${items[0]?.name} ${items[0]?.item}`]),
        ...items
          .filter(({ position }, i) => position !== i + 1)
          .map(({ name, position }) => `${name} at position ${position}`),
        // every step on the way is a page of its own, there to be found
        ...items
          .filter(({ item }) => !existsSync(`${PROD}${new URL(item).pathname}index.html`))
          .map(({ item }) => `no page at ${item}`),
        ...(last.item === canonical ? [] : [`ends at ${last.item}, not ${canonical}`]),
        ...(last.name === heading(html) ? [] : [`names it ${last.name}, the H1 ${heading(html)}`]),
      ].map((problem) => `${file}: ${problem}`);
    });
    expect(wrong).toEqual([]);
  });

  test('every page carrying an Event also carries the Organization it points to', () => {
    // an @id resolves on its own page only: the organiser goes with its camp, wherever that is
    const wrong = builtFiles().flatMap((file) => {
      const items = itemsOf(readFileSync(`${PROD}/${file}`, 'utf8'));
      const organisers = new Set(
        items.filter((item) => item['@type'] === 'Organization').map((item) => item['@id']),
      );
      return items
        .filter((item) => item['@type'] === 'Event')
        .filter((event) => !organisers.has((event.organizer as { '@id'?: string })['@id']))
        .map(() => `${file}: an Event whose organiser is not on the page`);
    });
    expect(wrong).toEqual([]);
    // the year's page gives the organiser with its camp, so it is there before the dates are too
    const year = itemsOf(readFileSync(`${PROD}/tabor/${camp.rok}/index.html`, 'utf8'));
    expect(year.map((item) => item['@type'])).toContain('Organization');
  });

  test('production gives no Event while the camp has no date', () => {
    // with its dates confirmed the camp is on the landing and on its year's page, nowhere else
    const dated = Boolean(camp.od && camp.do && !camp.draft);
    const withEvent = builtFiles()
      .filter((file) =>
        itemsOf(readFileSync(`${PROD}/${file}`, 'utf8')).some((item) => item['@type'] === 'Event'),
      )
      .sort();
    expect(withEvent).toEqual(dated ? ['index.html', `tabor/${camp.rok}/index.html`].sort() : []);
  });

  test('drafts and the hidden theme reach no meta or data block', () => {
    const privacyDraft = /^draft: true$/m.test(
      readFileSync('src/content/privacy.md', 'utf8').split('---')[1]!,
    );
    const faq = Object.values(content('faq')) as { otazka: string; draft?: boolean }[];
    const secrets = [
      // the theme's word and the name of its typeface, while it is a secret (theme/current.ts)
      ...(theme.draft ? [theme.slovo, theme.font].filter((word): word is string => !!word) : []),
      ...faq.filter(({ draft }) => draft).map(({ otazka }) => otazka),
      ...(privacyDraft ? [routes.privacy] : []),
    ];
    expect(secrets.length, 'something is still a draft today').toBeGreaterThan(0);
    const files = builtFiles();
    expect(files.length, 'the production build is there').toBeGreaterThan(10);
    const wrong = files.flatMap((file) => {
      const html = readFileSync(`${PROD}/${file}`, 'utf8');
      const read = [
        ...[...html.matchAll(/<title>[^<]*<\/title>|<meta\b[^>]*>/g)].map(([tag]) => tag),
        ...itemsOf(html).map((item) => JSON.stringify(item)),
      ]
        .map((text) => plain(decodedOnce(text)))
        .join('\n');
      return secrets
        .filter((secret) => read.includes(secret))
        .map((secret) => `${file}: ${secret}`);
    });
    expect(wrong).toEqual([]);
  });

  test('rss is valid and lists the articles', async ({ page, request }) => {
    const res = await request.get('/rss.xml');
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('application/xml');
    const xml = await res.text();
    await open(page);
    const doc = await page.evaluate((text) => {
      const parsed = new DOMParser().parseFromString(text, 'application/xml');
      return {
        root: parsed.documentElement.nodeName,
        errors: parsed.querySelectorAll('parsererror').length,
        items: parsed.querySelectorAll('item').length,
        link: parsed.querySelector('item > link')?.textContent,
      };
    }, xml);
    expect(doc.root).toBe('rss');
    expect(doc.errors).toBe(0);
    expect(doc.items).toBe(articleCount);
    expect(doc.link).toMatch(/^https:\/\/dt-maledivy\.cz\/aktuality\/[a-z0-9-]+\/$/);
  });

  test('the contact page works on its own', async ({ page }) => {
    await open(page, '/kontakty/');
    await expect(page.locator('h1')).toHaveCount(1);
    const main = page.locator('main');
    await expect(main).toContainText('14185946');
    await expect(main).toContainText('736 210 687');
    expect(await main.locator('a[href="tel:+420736210687"]').count()).toBeGreaterThan(0);
    expect(await main.locator('a[href="mailto:dtmaledivy@gmail.com"]').count()).toBeGreaterThan(0);
    await open(page, '/pro-rodice/');
    await expect(page.locator('.stamp')).toHaveCount(1);
  });

  test('the year has its page with the same card', async ({ page }) => {
    await open(page, '/tabor/2027/');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText('Letní tábor 2027');
    const card = plain(await page.locator('.event-card').textContent());
    expect(card).toContain(plain(formatTermin(camp.od, camp.do)));
    expect(card).toContain(plain(formatKc(camp.cena.castka)));
    if (preparing) {
      await expect(page.locator('#prihlaska .paper-button')).toHaveAttribute('href', '/kontakty/');
    }
  });

  for (const path of [
    '/aktuality/',
    '/aktuality/kokosy/',
    '/kontakty/',
    '/pro-rodice/',
    '/o-nas/',
    '/ke-stazeni/',
    '/prihlaska/',
    '/tabor/2027/',
  ]) {
    test(`a page without hero runs no script but the head one: ${path}`, async ({ page }) => {
      await open(page, path);
      // the structured data are a data block, nothing runs them
      const scripts = await page.evaluate(() =>
        [...document.querySelectorAll('script:not([type="application/ld+json"])')].map((script) =>
          script.getAttribute('src'),
        ),
      );
      expect(scripts).toEqual([null]);
    });
  }
});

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
    const DIST = 'node_modules/.cache/dist-prod';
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
    const DIST = 'node_modules/.cache/dist-prod';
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
    const DIST = 'node_modules/.cache/dist-prod';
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

    const DIST = 'node_modules/.cache/dist-prod';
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
    const file = 'node_modules/.cache/dist-prod/galerie/tabor-2026/index.html';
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

test.describe('the whole site', () => {
  test('every internal link and anchor resolves', async ({ page }) => {
    test.setTimeout(240_000);
    const problems: string[] = [];
    let current = '/';
    page.on('console', (msg) => {
      if (msg.type() === 'error') problems.push(`${current}: console: ${msg.text()}`);
    });
    page.on('response', (res) => {
      if (res.status() >= 400) problems.push(`${current}: ${res.status()} ${res.url()}`);
    });

    // pages no link may lead to, shared or bookmarked from elsewhere, get the same checks: the
    // address of the coming year, and the application page, which only the yellow button names
    const queue = ['/', '/pro-rodice/', '/tabor/', '/prihlaska/'];
    const idsOf = new Map<string, Set<string>>();
    const anchors: { from: string; path: string; id: string }[] = [];
    const files = new Map<string, string>();

    while (queue.length) {
      current = queue.shift()!;
      if (idsOf.has(current)) continue;
      expect(idsOf.size, 'a crawl of 200 pages means something generates links').toBeLessThan(200);

      const response = await page.goto(current, { waitUntil: 'networkidle' });
      if (response?.status() !== 200) problems.push(`${current}: page ${response?.status()}`);
      const facts = await page.evaluate(async () => {
        // a lazy picture far down the page would hide its 404 from the crawl
        await Promise.all(
          [...document.images].map((img) => {
            img.loading = 'eager';
            return img.decode().catch(() => undefined);
          }),
        );
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          headings: [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')].map((h) =>
            Number(h.tagName[1]),
          ),
          noAlt: [...document.querySelectorAll('img:not([alt])')].map(
            (img) => (img as HTMLImageElement).src,
          ),
          hrefs: [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')!),
          ids: [...document.querySelectorAll('[id]')].map((el) => el.id),
        };
      });

      if (facts.overflow > 0)
        problems.push(`${current}: wider than the screen by ${facts.overflow}`);
      if (facts.headings.filter((level) => level === 1).length !== 1)
        problems.push(`${current}: h1 count in ${facts.headings.join(' ')}`);
      facts.headings.forEach((level, i) => {
        if (i > 0 && level > facts.headings[i - 1]! + 1)
          problems.push(`${current}: heading skips a level: ${facts.headings.join(' ')}`);
      });
      for (const src of facts.noAlt) problems.push(`${current}: no alt: ${src}`);
      idsOf.set(current, new Set(facts.ids));

      for (const href of facts.hrefs) {
        if (/^(https?:|tel:|mailto:)/.test(href)) continue;
        const url = new URL(href, `http://site${current}`);
        const isFile = /\.[a-z0-9]+$/i.test(url.pathname);
        if (isFile) files.set(url.pathname, current);
        else {
          if (!url.pathname.endsWith('/')) problems.push(`${current}: link without slash: ${href}`);
          queue.push(url.pathname);
        }
        if (url.hash) anchors.push({ from: current, path: url.pathname, id: url.hash.slice(1) });
      }
    }

    for (const { from, path, id } of anchors) {
      if (!idsOf.get(path)?.has(id)) problems.push(`${from}: anchor to nothing: ${path}#${id}`);
    }
    for (const [file, from] of files) {
      const status = (await page.request.get(file)).status();
      if (status !== 200) problems.push(`${from}: file ${status}: ${file}`);
    }

    expect(problems).toEqual([]);
    // a crawl stopped by one bad link above would pass everything else
    expect([...idsOf.keys()]).toEqual(
      expect.arrayContaining([
        '/pro-rodice/',
        '/kontakty/',
        '/aktuality/',
        '/o-nas/',
        '/ke-stazeni/',
        '/prihlaska/',
        '/galerie/',
        '/galerie/tabor-2026/',
        '/galerie/tabor-2026/sample-drone/',
        '/tabor/2027/',
      ]),
    );
  });

  test('redirect targets exist', async ({ page }) => {
    const map = readFileSync('../ops/redirects.map', 'utf8');
    const targets = new Set([...map.matchAll(/^"[^"]+"\s+"([^"]+)";/gm)].map((m) => m[1]!));
    expect(targets.size).toBeGreaterThan(0);
    for (const target of targets) {
      const url = new URL(target, 'http://site');
      expect((await page.request.get(url.pathname)).status(), target).toBe(200);
      if (url.hash) {
        await page.goto(url.pathname);
        await expect(page.locator(`[id="${url.hash.slice(1)}"]`), target).toHaveCount(1);
      }
    }
  });

  test('the landing page keeps its budget', async ({ page }) => {
    // every script the page loads, the modules its entry imports too (the weather is one of them)
    const loaded = new Map<string, Promise<Buffer>>();
    page.on('response', (response) => {
      if (response.request().resourceType() === 'script' && !loaded.has(response.url())) {
        loaded.set(response.url(), response.body());
      }
    });
    await open(page);
    const found = await page.evaluate(() => ({
      external: [...document.querySelectorAll<HTMLScriptElement>('script[src]')].map(
        (script) => script.src,
      ),
      // the structured data are a data block, nothing runs them
      inline: [
        ...document.querySelectorAll('script:not([src]):not([type="application/ld+json"])'),
      ].map((script) => script.textContent ?? ''),
    }));
    // the CSS a visitor gets: the production build, which never carries a draft theme (the lab build
    // served here does)
    const DIST = 'node_modules/.cache/dist-prod';
    const built = readFileSync(`${DIST}/index.html`, 'utf8');
    const linked = [...built.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/g)].map(
      ([, href]) => readFileSync(`${DIST}${href}`, 'utf8'),
    );
    const inlined = [...built.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(([, css]) => css);
    expect(linked.length, 'the production page links its CSS').toBeGreaterThan(0);
    const gzipped = [...linked, ...inlined].reduce((sum, css) => sum + gzipSync(css).length, 0);
    // ADR 0019: the settings in the bar of every page and the letter on the landing page
    expect(gzipped, 'CSS on the wire, gzipped').toBeLessThanOrEqual(28_000);
    // ADR 0002: GSAP for the hero and nothing else, 60 kB on the landing page
    for (const src of found.external) expect(new URL(src).pathname).toMatch(/^\/_astro\//);
    for (const src of loaded.keys()) expect(new URL(src).pathname).toMatch(/^\/_astro\//);
    expect(loaded.size, 'the entry and what it imports').toBeGreaterThanOrEqual(
      found.external.length,
    );
    const scripts = await Promise.all(loaded.values());
    const js = scripts.reduce((sum, body) => sum + gzipSync(body).length, 0);
    expect(js, 'script on the wire, gzipped').toBeLessThanOrEqual(60_000);
    const inlineBytes = Buffer.byteLength(found.inline.join(''));
    expect(inlineBytes, 'the one inline script').toBeLessThanOrEqual(2304);
  });

  // ADR 0009: the cinema has a module of its own, within 60 kB, and no library; the rest of the
  // gallery is CSS only (plan 5C, Task 2)
  test('the cinema runs a script of its own within 60 kB, the rest of the gallery none', async ({
    page,
  }) => {
    const loaded = new Map<string, Promise<Buffer>>();
    page.on('response', (response) => {
      if (response.request().resourceType() === 'script' && !loaded.has(response.url())) {
        loaded.set(response.url(), response.body());
      }
    });
    await open(page, routes.mode('tabor-2026', 'kino'));
    const found = await page.evaluate(() =>
      [...document.scripts].map((script) => script.getAttribute('src')),
    );
    // the head script, inline, and the cinema's module
    expect(found).toHaveLength(2);
    expect(found[0]).toBeNull();
    expect(new URL(found[1]!, page.url()).pathname).toMatch(/^\/_astro\/.+\.js$/);
    expect(loaded.size, 'the module and what it imports').toBeGreaterThanOrEqual(1);
    for (const src of loaded.keys()) expect(new URL(src).pathname).toMatch(/^\/_astro\//);
    const scripts = await Promise.all(loaded.values());
    const js = scripts.reduce((sum, body) => sum + gzipSync(body).length, 0);
    expect(js, 'script on the wire, gzipped').toBeLessThanOrEqual(60_000);
    // no library: GSAP is the hero's alone
    for (const body of scripts) expect(body.toString('utf8')).not.toMatch(/gsap|ScrollTrigger/i);
    // the shelf, an album and its quick viewer run nothing but the head script
    for (const path of [
      routes.gallery,
      routes.album('tabor-2026'),
      routes.mode('tabor-2026', 'prohlizec'),
    ]) {
      await open(page, path);
      const scripts = await page.evaluate(() =>
        [...document.querySelectorAll('script:not([type="application/ld+json"])')].map((script) =>
          script.getAttribute('src'),
        ),
      );
      expect(scripts, path).toEqual([null]);
    }
  });

  // the landing page, the downloads with their kit for the media (plan 6A), an album of 48 photos,
  // the shelf and the quick viewer of those 48, under the logo of the bar (plans 5A and 5B); and
  // the cinema, which is paper alone under that cardboard logo: its photos are projected, no print
  // (plan 5C)
  const HALL = ['paper', 'cardboard'];
  for (const [path, only] of [
    ['/'],
    ['/ke-stazeni/'],
    ['/lab/album/'],
    ['/galerie/'],
    ['/lab/police/'],
    ['/lab/prohlizec/'],
    ['/lab/kino/', HALL],
    ['/galerie/tabor-2026/kino/', HALL],
  ] as [string, string[]?][]) {
    test(`three materials on a screen at most${path === '/' ? '' : `: ${path}`}`, async ({
      page,
    }) => {
      // the landing with its bar, which brings the cookie note: a board and a label of its own,
      // never a fourth material (plan 6A, Review Focus 4). The other pages have the note open from
      // the first paint
      if (path === '/') await openWithBar(page);
      else await open(page, path);
      await expect(page.locator('.cookie-note')).toBeVisible();
      const { crowded, seen } = await page.evaluate(() => {
        const kinds = {
          paper: '.m-paper',
          cardboard: '.m-cardboard',
          print: '.m-instax',
          device: '.m-drone, .m-gopro, .m-dslr',
          film: '.m-film',
        };
        const out: { y: number; on: string[] }[] = [];
        const all = new Set<string>();
        const height = innerHeight;
        for (let y = 0; y < document.documentElement.scrollHeight; y += height / 2) {
          window.scrollTo({ top: y, behavior: 'instant' });
          const on = Object.entries(kinds)
            .filter(([, selector]) =>
              [...document.querySelectorAll(selector)].some((el) => {
                const r = el.getBoundingClientRect();
                return r.width > 0 && r.bottom > 0 && r.top < height;
              }),
            )
            .map(([kind]) => kind);
          for (const kind of on) all.add(kind);
          if (on.length > 3) out.push({ y, on });
        }
        window.scrollTo({ top: 0, behavior: 'instant' });
        return { crowded: out, seen: [...all] };
      });
      expect(crowded).toEqual([]);
      if (only) expect(seen.sort(), 'the materials of the page').toEqual([...only].sort());
    });
  }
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

test.describe('the questions, once more', () => {
  test('a tapped question stays where it is and the others stay as they were', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, '/pro-rodice/');
    const questions = page.locator('#faq details');
    await questions.nth(4).locator('summary').click();
    // the unfolding above must be over, or it would move the question being measured
    await page.waitForTimeout(700);
    // below the bar and the notice, which stays under it: where a thumb finds the question
    await questions.nth(5).evaluate((el) => {
      window.scrollTo({ top: scrollY + el.getBoundingClientRect().top - 220, behavior: 'instant' });
    });
    const before = await questions.nth(5).evaluate((el) => el.getBoundingClientRect().top);
    await questions.nth(5).locator('summary').click();
    await page.waitForTimeout(700);
    const after = await questions.nth(5).evaluate((el) => el.getBoundingClientRect().top);
    expect(Math.abs(after - before)).toBeLessThan(2);
    await expect(questions.nth(4)).toHaveAttribute('open');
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
    await expect(links).toHaveText(['Kontakty', 'Ke stažení', 'Pro rodiče']);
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

test.describe('how the page reads', () => {
  const left = (page: Page, selector: string) =>
    page
      .locator(selector)
      .first()
      .evaluate((el) => el.getBoundingClientRect().left);

  test('storno is rows a parent can scan', async ({ page }) => {
    await open(page, '/pro-rodice/');
    const rows = page.locator('[data-block="storno"] .parents__rows > div');
    await expect(rows).toHaveCount(4);
    const text = plain(await page.locator('[data-block="storno"]').textContent());
    for (const part of ['do konce dubna', '100 %', '50 %', '25 %', 'v roce 2026']) {
      expect(text).toContain(part);
    }
  });

  test("the parents' cards stand out from what they lie on", async ({ page }) => {
    await open(page, '/pro-rodice/');
    const m = await page.evaluate(() => {
      const paperOf = (el: Element) => getComputedStyle(el.querySelector('.m__paper')!);
      return {
        card: paperOf(document.querySelector('.parents__block')!).backgroundColor,
        under: paperOf(document.querySelector('.parents__backing')!).backgroundColor,
        title: parseFloat(getComputedStyle(document.querySelector('.parents__title')!).fontSize),
      };
    });
    expect(m.card).not.toBe(m.under);
    expect(m.title).toBeGreaterThanOrEqual(20);
  });

  test('running text is not broken by hyphens', async ({ page }) => {
    await open(page, '/pro-rodice/');
    const hyphens = await page
      .locator('.parents__block p.body')
      .first()
      .evaluate((el) => getComputedStyle(el).hyphens);
    expect(hyphens).not.toBe('auto');
  });

  test('a card on a desktop has room for a line of text', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, '/pro-rodice/');
    const width = await page
      .locator('.parents__block')
      .first()
      .evaluate((el) => el.getBoundingClientRect().width);
    expect(width).toBeGreaterThanOrEqual(420);
  });

  // the prints of the landing's gallery are alike, so one size for all of them; the prints of an
  // album are as big as their page lets them be, one alone on its page bigger than four together
  for (const path of ['/', '/galerie/tabor-2026/', '/lab/album/']) {
    test(`a print on a phone can be seen: ${path}`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await open(page, path);
      const prints = await page
        .locator('.gallery-preview .m-instax, .album .m-instax')
        .evaluateAll((els) =>
          els.map((el) => {
            const caption = el.querySelector('.m__caption');
            return {
              width: el.getBoundingClientRect().width,
              caption: caption && parseFloat(getComputedStyle(caption).fontSize),
              right: el.getBoundingClientRect().right,
            };
          }),
        );
      expect(prints.length).toBeGreaterThan(0);
      expect(prints.some((print) => print.caption !== null)).toBe(true);
      for (const print of prints) {
        expect(print.width).toBeGreaterThanOrEqual(140);
        if (path === '/')
          expect(print.width, 'not one size here and another there').toBeLessThanOrEqual(240);
        if (print.caption !== null) expect(print.caption).toBeGreaterThanOrEqual(14);
        expect(print.right).toBeLessThanOrEqual(390 - 12);
      }
    });
  }

  // the album has no line any more (plan 5A); the line itself lives on in lab/motion
  for (const width of [390, 1440]) {
    test(`the rope goes through the jaws of two prints at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await open(page, '/lab/motion/');
      const crossings = await page.evaluate(() =>
        [...document.querySelectorAll('.clothesline:not(.clothesline--single)')].flatMap((line) => {
          const rope = line.querySelector<SVGPathElement>('.clothesline__line path:last-child')!;
          const matrix = rope.getScreenCTM()!;
          const total = rope.getTotalLength();
          const ropeAt = (x: number) => {
            let best = { x: Infinity, y: 0 };
            for (let i = 0; i <= 400; i++) {
              const p = rope.getPointAtLength((total * i) / 400);
              const q = new DOMPoint(p.x, p.y).matrixTransform(matrix);
              if (Math.abs(q.x - x) < Math.abs(best.x - x)) best = q;
            }
            return best.y;
          };
          return [...line.querySelectorAll('.m__fastener--peg')].map((peg) => {
            const r = peg.getBoundingClientRect();
            return (ropeAt(r.left + r.width / 2) - r.top) / r.height;
          });
        }),
      );
      expect(crossings.length).toBeGreaterThan(0);
      for (const at of crossings) {
        expect(at).toBeGreaterThanOrEqual(0.36);
        expect(at).toBeLessThanOrEqual(0.62);
      }
    });
  }

  test('the camp card has one grid', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const facts = page.locator('.event-card__fact');
    const edges = await facts.evaluateAll((els) =>
      Object.fromEntries(
        els.map((el) => [el.querySelector('dt')!.textContent!, el.getBoundingClientRect().left]),
      ),
    );
    const life = await left(page, '.event-card__life');
    // the card leans half a degree, so what lies lower starts a pixel or two further along
    expect(Math.abs(edges['Kde']! - edges['Cena']!)).toBeLessThan(4);
    expect(Math.abs(edges['Kde']! - life)).toBeLessThan(4);
    expect(Math.abs(edges['Kdy']! - edges['Délka']!)).toBeLessThan(4);
  });

  test('the card names the nurse and leads to payment and storno', async ({ page }) => {
    await open(page);
    const card = page.locator('#termin');
    await expect(card).toContainText('Zdravotnice Vendula Poláčková');
    for (const id of ['platba', 'storno'] as const) {
      await expect(card.locator(`a[href="${routes.parentsBlock(id)}"]`)).toHaveCount(1);
    }
    await open(page, routes.parents);
    for (const id of ['platba', 'storno']) {
      await expect(page.locator(`#pro-rodice-${id}`)).toHaveCount(1);
    }
  });

  test('a camp that is over asks nobody to pay or cancel', async ({ page }) => {
    const pay = (['platba', 'storno'] as const)
      .map((id) => `a[href="${routes.parentsBlock(id)}"]`)
      .join(', ');
    await open(page, '/lab/sections/');
    const over = page.locator('[data-card="probehlo"]');
    await expect(over).toContainText(cs.event.stav.probehlo);
    await expect(over.locator('.event-card__fact dt', { hasText: cs.event.cena })).toHaveCount(1);
    await expect(over.locator(pay)).toHaveCount(0);
    // every other state keeps both links under the price, and so does the landing
    for (const name of ['otevrene', 'mista', 'plno', 'navrh']) {
      await expect(page.locator(`[data-card="${name}"]`).locator(pay), name).toHaveCount(2);
    }
    await open(page);
    await expect(page.locator('#termin').locator(pay)).toHaveCount(2);
  });

  // The owner has not given the leader's photo yet (docs/obsah-chybi.md lists it). When
  // team.json has `foto` + `fotoDraft: true` for the main leader, un-skip: the production index.html
  // must not contain the photo; the lab build shows it by the leader's name with the note
  // "Návrh, čeká na potvrzení".
  test.skip("the leader's photo is a draft", async () => {});

  test('on a phone the camp card is short and its text runs level', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    const m = await page.evaluate(() => {
      const fact = (name: string) =>
        [...document.querySelectorAll('.event-card__fact')].find(
          (el) => el.querySelector('dt')!.textContent === name,
        )!;
      const card = document.querySelector('.event-card')!;
      return {
        delka: fact('Délka').getBoundingClientRect().top,
        vek: fact('Věk').getBoundingClientRect().top,
        height: card.getBoundingClientRect().height,
        rotate: Math.abs(parseFloat(getComputedStyle(card).rotate)),
        tel: document.querySelector('.event-card__tel')!.getClientRects().length,
      };
    });
    expect(Math.abs(m.delka - m.vek), 'short facts side by side').toBeLessThan(2);
    expect(m.height, 'it was a whole screen').toBeLessThanOrEqual(720);
    expect(m.rotate).toBeLessThanOrEqual(0.25);
    expect(m.tel, '"tel." stays with its number').toBe(1);
  });

  test('the team reads as rows: names on one line, roles under the names', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, '/o-nas/');
    const m = await page.evaluate(() => {
      const core = [...document.querySelectorAll('.team__core .team-card')];
      const lineOf = (el: Element) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
      };
      const name = core[0]!.querySelector('.team-card__name')!;
      const words = document.createRange();
      words.selectNodeContents(name);
      const roleWords = document.createRange();
      roleWords.selectNodeContents(core[0]!.querySelector('.team-card__role')!);
      const tops = [...document.querySelectorAll('.team__instructors .team-card')].map((el) =>
        Math.round(el.getBoundingClientRect().top),
      );
      return {
        lines: core.map((el) => lineOf(el.querySelector('.team-card__name')!)),
        nameLeft: words.getBoundingClientRect().left,
        roleLeft: roleWords.getBoundingClientRect().left,
        firstRow: tops.filter((top) => Math.abs(top - tops[0]!) < 8).length,
        slip: getComputedStyle(document.querySelector('.team-card__label .m__paper')!)
          .backgroundColor,
        sheet: getComputedStyle(document.querySelector('.page-sheet')!).backgroundColor,
      };
    });
    for (const lines of m.lines) expect(lines).toBe(1);
    expect(Math.abs(m.nameLeft - m.roleLeft)).toBeLessThan(4);
    expect(m.firstRow).toBe(4);
    expect(m.slip).not.toBe(m.sheet);
  });

  test('on a phone the team fills the width of the sheet', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, '/o-nas/');
    const tops = await page
      .locator('.team__core .team-card')
      .evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().top)));
    expect(Math.abs(tops[0]! - tops[1]!), 'two to a row').toBeLessThan(8);
  });

  test('the rain note sits by the middle of the day', async ({ page }) => {
    // narrower than this the day shares the sheet with the camp, and the note goes under the route
    await page.setViewportSize({ width: 900, height: 900 });
    await open(page, '/o-nas/');
    const m = await page.evaluate(() => {
      const route = document.querySelector('.day__route')!.getBoundingClientRect();
      const note = document.querySelector('.day__rain')!.getBoundingClientRect();
      return {
        off: Math.abs(note.top + note.height / 2 - (route.top + route.height / 2)),
        height: route.height,
      };
    });
    expect(m.off).toBeLessThan(m.height * 0.1);
  });

  test('questions end with a person to ask', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, '/pro-rodice/');
    const ask = page.locator('#faq .faq-list__ask');
    await expect(ask.locator('a[href^="tel:"]')).toHaveCount(1);
    const m = await page.evaluate(() => ({
      ask: document.querySelector('.faq-list__ask')!.getBoundingClientRect().left,
      items: document.querySelector('.faq-list__items')!.getBoundingClientRect().right,
    }));
    expect(m.ask, 'beside the questions on a desktop').toBeGreaterThan(m.items);
  });

  test('articles use the width of the sheet and a date reads as digits', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, '/aktuality/');
    // the column a piece stands in, without the little shift its seed gives it
    const lefts = await page
      .locator('.board__item')
      .evaluateAll((els) => new Set(els.map((el) => (el as HTMLElement).offsetLeft)).size);
    expect(lefts).toBeGreaterThanOrEqual(2);
    // every piece carries its own date: the years are no headings any more
    await expect(page.locator('main h2').filter({ hasText: /^\s*20\d\d\s*$/ })).toHaveCount(0);
    // the date beside a piece's label, and an article's; a poster's day is its big display line
    const fonts = async (selector: string) =>
      page.locator(selector).evaluateAll((els) => els.map((el) => getComputedStyle(el).fontFamily));
    const board = await fonts('main .board__meta time');
    expect(board.length).toBeGreaterThan(0);
    for (const font of board) expect(font, '/aktuality/').not.toMatch(/caveat/i);
    await open(page, '/aktuality/kokosy/');
    const article = await fonts('main time');
    expect(article.length).toBeGreaterThan(0);
    for (const font of article) expect(font, '/aktuality/kokosy/').not.toMatch(/caveat/i);
  });

  test('the footer is paper too: grain, a scissor cut, a shadow', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const m = await page.evaluate(() => {
      const footer = document.querySelector('.site-footer')!;
      const waves = [...footer.querySelectorAll('.site-footer__wave')];
      const grain = getComputedStyle(footer, '::before');
      return {
        grain: grain.backgroundImage,
        opacity: Number(grain.opacity),
        filters: waves.map((wave) => getComputedStyle(wave).filter),
        corners: waves.map(
          (wave) => wave.querySelector('path')!.getAttribute('d')!.split('L').length,
        ),
        height: footer.querySelector('.site-footer__waves')!.getBoundingClientRect().height,
      };
    });
    expect(m.grain).toContain('grain');
    expect(m.opacity).toBeLessThanOrEqual(0.15);
    expect(m.filters.length).toBe(2);
    for (const filter of m.filters) expect(filter).toContain('drop-shadow');
    for (const corners of m.corners) expect(corners).toBeGreaterThan(30);
    expect(m.height).toBeGreaterThanOrEqual(72);
  });

  for (const width of [390, 1440]) {
    test(`the palm stands on the foot of the page, clear of the words at ${width} px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await open(page);
      const m = await page.evaluate(() => {
        const footer = document.querySelector('.site-footer')!.getBoundingClientRect();
        const palm = document.querySelector('.site-footer__palm')!.getBoundingClientRect();
        const lines: DOMRect[] = [];
        const walker = document.createTreeWalker(
          document.querySelector('.site-footer')!,
          NodeFilter.SHOW_TEXT,
        );
        while (walker.nextNode()) {
          const range = document.createRange();
          range.selectNodeContents(walker.currentNode);
          lines.push(...range.getClientRects());
        }
        return {
          foot: footer.bottom,
          bottom: palm.bottom,
          // the nearest word to the palm, above it or to its left
          air: Math.min(
            ...lines.map((line) => Math.max(palm.top - line.bottom, palm.left - line.right)),
          ),
        };
      });
      expect(Math.abs(m.foot - m.bottom)).toBeLessThanOrEqual(1);
      expect(m.air).toBeGreaterThanOrEqual(24);
    });
  }

  test('nothing hangs out under the footer', async ({ page }) => {
    // the open cookie note keeps a room of its own height under the footer (its own test)
    await cookieNoteClosed(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, '/kontakty/');
    const m = await page.evaluate(() => ({
      page: document.documentElement.scrollHeight,
      foot: document.querySelector('.site-footer')!.getBoundingClientRect().bottom + scrollY,
    }));
    expect(Math.abs(m.page - m.foot)).toBeLessThanOrEqual(1);
  });

  test('the crown of the palm droops: no leaf points up', async ({ page }) => {
    await open(page);
    const tips = await page.locator('.site-footer__leaf').evaluateAll((leaves) =>
      leaves.map((leaf) => {
        const degrees = parseFloat(getComputedStyle(leaf).rotate);
        return Math.sin((degrees * Math.PI) / 180);
      }),
    );
    expect(tips.length).toBeGreaterThanOrEqual(5);
    // sin < 0 is upwards: a little lift at the base of a frond, never a fan
    for (const tip of tips) expect(tip).toBeGreaterThan(-0.3);
  });

  test('loose paper is held by something', async ({ page }) => {
    // the frond grows over the edge of the sheet where the words lie on it: the page about us
    // (the landing's points are notes now, held by their tape)
    await open(page, '/o-nas/');
    await expect(page.locator('.about__leaf .m')).toHaveCount(3);
    await expect(page.locator('.day__rain .m__fastener--tape')).toHaveCount(1);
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

test.describe('what a search engine reads', () => {
  test('structured data parse under the production policy and name no theme', async ({ page }) => {
    const refused: string[] = [];
    page.on('console', (message) => {
      if (/Content Security Policy|Refused to/.test(message.text())) refused.push(message.text());
    });
    await page.goto('/', { waitUntil: 'networkidle' });
    const text = await page.locator('script[type="application/ld+json"]').textContent();
    const data = JSON.parse(text!) as { '@type': string }[];
    expect(data[0]!['@type']).toBe('Organization');
    expect(text).not.toMatch(/pirát|perla|koruna/i);
    expect(refused).toEqual([]);
  });

  test("a photo's own page stays out of search, its album does not", async ({ page }) => {
    const robots = page.locator('meta[name="robots"]');
    await page.goto('/galerie/tabor-2026/sample-instax/');
    await expect(robots).toHaveAttribute('content', /noindex/);
    await page.goto('/galerie/tabor-2026/');
    await expect(robots).toHaveCount(0);
  });
});

test.describe('during the camp (the block under the hero on camp days)', () => {
  /** the lab page carries sample dates, 12.-26. 7. 2027 (src/lab/behem-tabora.astro) */
  const LAB = '/lab/behem-tabora/';
  const at = (iso: string) => new Date(iso);

  test('inside the dates the block lies under the hero, before the intro', async ({ page }) => {
    await page.clock.setFixedTime(at('2027-07-15T10:00:00+02:00'));
    await open(page, LAB);
    const block = page.locator('#behem-tabora');
    await expect(block).toBeVisible();
    const order = await page.evaluate(() => {
      const follows = (a: Element, b: Element) =>
        Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
      const block = document.querySelector('#behem-tabora')!;
      return {
        afterHero: follows(document.querySelector('.hero')!, block),
        beforeIntro: follows(block, document.querySelector('#o-tabore')!),
      };
    });
    expect(order).toEqual({ afterHero: true, beforeIntro: true });
    await expect(block.getByRole('heading', { name: 'Během tábora' })).toBeVisible();
    const instagram = site.socialni.find((s: { nazev: string }) => s.nazev === 'Instagram');
    await expect(block.locator(`a[href="${instagram.url}"]`)).toBeVisible();
    await expect(block.locator(`a[href="${routes.contacts}"]`)).toBeVisible();
    await expect(block.locator('.paper-note--sky')).toHaveCount(1);
    await expect(block, 'the sample is marked').toContainText('Ukázka');
  });

  test('both end days count, the days around them do not', async ({ page }) => {
    for (const [iso, shown] of [
      ['2027-07-12T00:05:00+02:00', true],
      ['2027-07-26T23:55:00+02:00', true],
      ['2027-07-11T23:55:00+02:00', false],
      ['2027-07-27T00:05:00+02:00', false],
    ] as const) {
      await page.clock.setFixedTime(at(iso));
      await open(page, LAB);
      expect(await page.locator('#behem-tabora').isVisible(), iso).toBe(shown);
    }
  });

  test('outside the dates the block is hidden', async ({ page }) => {
    await page.clock.setFixedTime(at('2027-03-01T10:00:00+01:00'));
    await open(page, LAB);
    await expect(page.locator('#behem-tabora')).toBeHidden();
  });

  test('the block lies on the big sheet with the notes, above the intro', async ({ page }) => {
    await page.clock.setFixedTime(at('2027-07-15T10:00:00+02:00'));
    for (const width of [390, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await open(page, LAB);
      const s = await page.evaluate(() => {
        const block = document.querySelector('#behem-tabora')!;
        const note = block.querySelector('.paper-note')!.getBoundingClientRect();
        const sheet = document.querySelector('.page-sheet')!.getBoundingClientRect();
        const intro = document.querySelector('#o-tabore')!.getBoundingClientRect();
        return {
          inGrid: Boolean(block.closest('.page-sheet .sheet .landing-notes')),
          introInGrid: Boolean(document.querySelector('.landing-notes > #o-tabore')),
          below: note.top - sheet.top,
          above: intro.top - note.bottom,
        };
      });
      expect(s.inGrid, `${width} px`).toBe(true);
      expect(s.introInGrid, `${width} px: the real intro note`).toBe(true);
      expect(s.below, `${width} px: on the paper, not over the scene`).toBeGreaterThan(0);
      expect(s.above, `${width} px: above the intro`).toBeGreaterThan(0);
    }
  });

  test('its note and the real intro note lean opposite ways', async ({ page }) => {
    await page.clock.setFixedTime(at('2027-07-15T10:00:00+02:00'));
    for (const width of [390, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await open(page, LAB);
      const turns = await page.evaluate(() =>
        ['#behem-tabora .paper-note', '#o-tabore'].map(
          (sel) => parseFloat(getComputedStyle(document.querySelector(sel)!).rotate) || 0,
        ),
      );
      expect(turns[0], `${width} px`).not.toBe(0);
      expect(turns[1], `${width} px`).not.toBe(0);
      expect(Math.sign(turns[0]!), `${width} px`).toBe(-Math.sign(turns[1]!));
    }
  });

  // the notice leads to /#termin, and the block appears above it, some 900 px on a phone. The page
  // must not need scroll anchoring to land there, for WebKit (an iPhone) has none: the module shows
  // the block before the browser jumps to the anchor, which both engines do only once the parser is
  // done and the deferred module has run. Here the anchoring is taken away, and a block that came
  // in after the jump would leave the target a screen too low
  for (const id of ['termin', 'nastenka']) {
    test(`opening at #${id} on a camp day lands on it, without scroll anchoring too`, async ({
      page,
    }) => {
      await page.clock.setFixedTime(at('2027-07-15T10:00:00+02:00'));
      await page.addInitScript(() => {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync('html, body { overflow-anchor: none }');
        document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
      });
      await open(page, `${LAB}#${id}`);
      await expect(page.locator('#behem-tabora')).toBeVisible();
      // the hero looks in every frame for a second after load (scripts/hero.ts)
      await page.waitForTimeout(1200);
      const s = await page.evaluate((id) => {
        const root = document.documentElement;
        return {
          anchoring: getComputedStyle(document.body).overflowAnchor,
          top: document.getElementById(id)!.getBoundingClientRect().top,
          padding: parseFloat(getComputedStyle(root).scrollPaddingBlockStart),
          height: innerHeight,
          atEnd: scrollY >= root.scrollHeight - innerHeight - 1,
          front: getComputedStyle(document.querySelector('.hero-group--front')!).visibility,
        };
      }, id);
      expect(s.anchoring, 'WebKit stood in for').toBe('none');
      // at the scroll padding, under the bars; the last note may lie lower where the page ends first
      if (s.atEnd) {
        expect(s.top).toBeGreaterThanOrEqual(s.padding - 1);
        expect(s.top).toBeLessThan(s.height / 2);
      } else {
        expect(Math.abs(s.top - s.padding), `top ${s.top}, padding ${s.padding}`).toBeLessThan(1);
      }
      // and the hero's front is gone, as on any jump past it (tests/shots/hero.spec.ts)
      expect(s.front).toBe('hidden');
    });
  }

  test.describe('in another zone', () => {
    test.use({ timezoneId: 'America/New_York' });
    // 2027-07-26 22:30 in New York is 04:30 on the 27th in Prague: the camp is over there
    test('the reveal follows Prague, not the visitor', async ({ page }) => {
      await page.clock.setFixedTime(at('2027-07-27T02:30:00Z'));
      expect(await page.evaluate(() => new Date().getDate())).toBe(26);
      await open(page, LAB);
      await expect(page.locator('#behem-tabora')).toBeHidden();
      // and 2027-07-11 21:00 in New York is already the 12th in Prague: the camp is on
      await page.clock.setFixedTime(at('2027-07-12T01:00:00Z'));
      await open(page, LAB);
      await expect(page.locator('#behem-tabora')).toBeVisible();
    });
  });

  test.describe('without a script', () => {
    test.use({ javaScriptEnabled: false });
    test('the block stays hidden', async ({ page }) => {
      await page.clock.setFixedTime(at('2027-07-15T10:00:00+02:00'));
      await page.goto(LAB);
      await expect(page.locator('#behem-tabora')).toBeHidden();
    });
  });

  test('the landing has the block only once the camp has dates', async ({ page }) => {
    await page.clock.setFixedTime(at('2027-07-15T10:00:00+02:00'));
    await open(page);
    await expect(page.locator('#behem-tabora')).toHaveCount(camp.od && camp.do ? 1 : 0);
  });

  test('the landing carries no letter while the address is missing', async ({ page }) => {
    await page.clock.setFixedTime(at('2027-07-15T10:00:00+02:00'));
    await open(page);
    // the envelope needs the camp's dates and the owner's address (docs/obsah-chybi.md)
    const shown = Boolean(camp.od && camp.do && site.behemTabora?.adresa);
    await expect(page.locator('.letter')).toHaveCount(shown ? 1 : 0);
  });

  test.describe('the letter with the address (ADR 0018)', () => {
    /** the sample address of src/lab/behem-tabora.astro */
    const ADRESA = ['Ukázka Příjmení', 'Ukázková 1', '123 45 Ukázkov'];
    /** what parents send, P40: a photo from their holiday, a postcard, a letter, sweets */
    const ITEMS = ['instax', 'postcard', 'message', 'sweets'];

    async function openLab(page: Page) {
      await page.clock.setFixedTime(at('2027-07-15T10:00:00+02:00'));
      await open(page, LAB);
      await expect(page.locator('.letter')).toBeVisible();
    }

    /** how the letter lies now: the envelope's drop, its flaps, what came out of it */
    const pose = (page: Page) =>
      page.evaluate((items) => {
        const letter = document.querySelector<HTMLElement>('.letter')!;
        const envelope = letter.querySelector('.letter__envelope')!;
        const css = (sel: string) => getComputedStyle(letter.querySelector(sel)!);
        // `scale: 1` serializes as one number; + 0 turns a -0 into 0
        const scaleY = (sel: string) => Number(css(sel).scale.split(' ')[1] ?? css(sel).scale) + 0;
        const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
        return {
          drop: getComputedStyle(letter).getPropertyValue('--letter-drop').trim(),
          dropPx: parseFloat(getComputedStyle(letter).getPropertyValue('--letter-drop')) * rem,
          moved: parseFloat(getComputedStyle(envelope).translate.split(' ')[1] ?? '0'),
          top: envelope.getBoundingClientRect().top,
          closedFlap: scaleY('.letter__flap--closed'),
          openFlap: scaleY('.letter__flap--open'),
          items: items.map((name) => {
            const el = letter.querySelector(`.letter__item--${name}`);
            if (!el) return { name, found: false, top: NaN, height: NaN, opacity: 0 };
            const r = el.getBoundingClientRect();
            return {
              name,
              found: true,
              top: r.top,
              height: r.height,
              opacity: Number(getComputedStyle(el).opacity),
            };
          }),
        };
      }, ITEMS);

    test('the letter carries the address as text and a stamp', async ({ page }) => {
      await openLab(page);
      const letter = page.locator('.letter');
      await expect(letter).toHaveAttribute('data-letter');
      await expect(letter.locator('address > *')).toHaveText(ADRESA);
      // words lie on paper only (DESIGN.md § Materials): the address is written on the envelope's
      // own Paper, as the documents of DocumentEnvelope are
      const onPaper = await letter
        .locator('address')
        .evaluate((el) => Boolean(el.closest('.m-paper > .m__lift > .m__paper')));
      expect(onPaper, 'the address lies on Paper').toBe(true);
      await expect(letter.locator('.letter__stamp')).toHaveCount(1);
      await expect(letter.locator('.letter__stamp')).toHaveAttribute('aria-hidden', 'true');
      await expect(letter.locator('.letter__contents')).toHaveAttribute('aria-hidden', 'true');
      const seal = letter.getByRole('button', { name: 'Otevřít obálku' });
      await expect(seal).toHaveCount(1);
      await expect(seal).toHaveClass(/letter__seal/);
      await expect(seal).toHaveAttribute('aria-expanded', 'false');
      // the seal is the heart on the flap: drawn there, and the button lies on it
      const onHeart = await page.evaluate(() => {
        const heart = document.querySelector('.letter__flap--closed .letter__heart')!;
        const seal = document.querySelector('.letter__seal')!.getBoundingClientRect();
        const h = heart.getBoundingClientRect();
        const x = h.left + h.width / 2;
        const y = h.top + h.height / 2;
        return x > seal.left && x < seal.right && y > seal.top && y < seal.bottom;
      });
      expect(onHeart, 'the seal lies on the heart').toBe(true);
    });

    test('hovering the letter opens it', async ({ page, isMobile }) => {
      test.skip(isMobile, 'a phone has no hover');
      await openLab(page);
      const closed = await pose(page);
      expect(closed.drop).toBe('5.5rem');
      expect(closed.moved, 'at rest').toBe(0);
      expect(closed.closedFlap).toBe(1);
      expect(closed.openFlap).toBe(0);
      await page.locator('.letter address').hover();
      await settled(page, '.letter');
      const open = await pose(page);
      expect(open.moved, 'the envelope drops by --letter-drop').toBeCloseTo(open.dropPx, 1);
      expect(open.closedFlap, 'the flap folds away').toBe(0);
      expect(open.openFlap, 'and lies open above').toBe(-1);
      for (const item of open.items) {
        expect(item.found, item.name).toBe(true);
        expect(item.opacity, item.name).toBe(1);
        // out of the envelope: a third of it at least above its top edge (the rest may still be
        // in the pocket, as a letter is half drawn out)
        expect(open.top - item.top, `${item.name} rises above the envelope`).toBeGreaterThan(
          item.height / 3,
        );
      }
      // the pointer leaves, the letter closes
      await page.mouse.move(2, 2);
      await settled(page, '.letter');
      expect((await pose(page)).moved).toBe(0);
    });

    test('the seal opens the letter without a mouse', async ({ page, isMobile }) => {
      await openLab(page);
      const state = () =>
        page.evaluate(() => {
          const seal = document.querySelector('.letter__seal')!;
          return {
            open: document.querySelector('.letter')!.hasAttribute('data-open'),
            expanded: seal.getAttribute('aria-expanded'),
            focused: document.activeElement === seal,
          };
        });
      // from the last link of the note beside it, Tab goes to the seal; the focus alone opens
      // nothing, or Escape could not leave it closed with the focus on the seal
      await page.locator('#behem-tabora .paper-note a').last().focus();
      await page.keyboard.press('Tab');
      expect(await state()).toEqual({ open: false, expanded: 'false', focused: true });
      await page.keyboard.press('Enter');
      expect(await state()).toEqual({ open: true, expanded: 'true', focused: true });
      await settled(page, '.letter');
      expect((await pose(page)).openFlap, 'open, not only said to be').toBe(-1);
      await page.keyboard.press('Escape');
      expect(await state()).toEqual({ open: false, expanded: 'false', focused: true });
      await settled(page, '.letter');
      expect((await pose(page)).closedFlap, 'closed again').toBe(1);
      // the button's other key, and a second press closes it
      await page.keyboard.press('Space');
      expect(await state()).toEqual({ open: true, expanded: 'true', focused: true });
      await page.keyboard.press('Space');
      expect(await state()).toEqual({ open: false, expanded: 'false', focused: true });
      if (isMobile) {
        // a finger taps the heart: open, and again: closed
        await page.locator('.letter__seal').tap();
        expect((await state()).open, 'a tap opens it').toBe(true);
        await page.locator('.letter__seal').tap();
        expect((await state()).open, 'a second tap closes it').toBe(false);
      }
    });

    test('the letter moves nobody else', async ({ page }) => {
      await openLab(page);
      const frames = () =>
        page.evaluate(() =>
          ['#behem-tabora .paper-note', '#o-tabore'].map((sel) => {
            const r = document.querySelector(sel)!.getBoundingClientRect();
            return [r.left, r.top + scrollY, r.width, r.height];
          }),
        );
      const closed = await frames();
      await page.locator('.letter__seal').click();
      await settled(page, '.letter');
      expect(await page.locator('.letter').getAttribute('data-open')).not.toBeNull();
      // the same frames, to a twentieth of a pixel (a turned note's box wobbles in the 4th decimal)
      const opened = await frames();
      closed.forEach((frame, i) =>
        frame.forEach((value, j) =>
          expect(opened[i]![j], 'the note beside it and the next block stay put').toBeCloseTo(
            value,
            1,
          ),
        ),
      );
      // the room it opens into is its own: off the note beside it, off the next block, on the sheet
      const s = await page.evaluate(() => {
        const box = (el: Element) => el.getBoundingClientRect();
        const meets = (a: DOMRect, b: DOMRect) =>
          a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        const parts = [
          ...document.querySelectorAll(
            '.letter__envelope, .letter__flap, .letter__item, .letter__seal',
          ),
        ];
        const note = box(document.querySelector('#behem-tabora .paper-note')!);
        const next = box(document.querySelector('#o-tabore')!);
        const sheet = box(document.querySelector('.page-sheet')!);
        const name = (el: Element) => [...el.classList].join('.');
        return {
          onNote: parts.filter((el) => meets(box(el), note)).map(name),
          onNext: parts.filter((el) => meets(box(el), next)).map(name),
          offSheet: parts.filter((el) => box(el).top < sheet.top).map(name),
          wide: document.documentElement.scrollWidth - innerWidth,
        };
      });
      expect(s.onNote).toEqual([]);
      expect(s.onNext).toEqual([]);
      expect(s.offSheet).toEqual([]);
      expect(s.wide, 'nothing sticks out of the window').toBeLessThanOrEqual(0);
    });

    test.describe('with reduced motion', () => {
      test.use({ reducedMotion: 'reduce' });
      test('reduced motion: the letter opens without moving', async ({ page }) => {
        await openLab(page);
        const read = () =>
          page.evaluate(() => ({
            envelope: getComputedStyle(document.querySelector('.letter__envelope')!).translate,
            items: [...document.querySelectorAll('.letter__item')].map((el) => {
              const css = getComputedStyle(el);
              return { translate: css.translate, rotate: css.rotate, opacity: css.opacity };
            }),
          }));
        const closed = await read();
        expect(closed.items).toHaveLength(ITEMS.length);
        for (const item of closed.items) expect(item.opacity, 'closed, nothing shows').toBe('0');
        await page.locator('.letter__seal').click();
        await settled(page, '.letter');
        const opened = await read();
        expect(['none', '0px', '0px 0px'], 'the envelope does not drop').toContain(opened.envelope);
        expect(
          opened.items.map(({ translate, rotate }) => [translate, rotate]),
          'what is in it does not travel',
        ).toEqual(closed.items.map(({ translate, rotate }) => [translate, rotate]));
        for (const item of opened.items) expect(item.opacity, 'it only shows').toBe('1');
      });
    });

    test('the instax holds a drawing, never a photo', async ({ page }) => {
      await openLab(page);
      const letter = page.locator('.letter');
      await expect(letter.locator('img, picture, image, video, canvas')).toHaveCount(0);
      // one drawing each, inline (the instax's window is a nested svg inside it)
      for (const item of ITEMS)
        await expect(letter.locator(`.letter__item--${item} > svg`)).toHaveCount(1);
      // and no picture through CSS either
      const pictures = await letter
        .locator('.letter__contents')
        .evaluate((el) =>
          [el, ...el.querySelectorAll('*')]
            .map((e) => getComputedStyle(e).backgroundImage)
            .filter((b) => b !== 'none'),
        );
      expect(pictures).toEqual([]);
    });
  });
});
