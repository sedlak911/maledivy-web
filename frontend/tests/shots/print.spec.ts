import type { Page } from '@playwright/test';
import { expect, test } from './base';
import { open } from './site-fixtures';
import baleni from '../../src/content/baleni.json' with { type: 'json' };
import kokosy from '../../src/content/kokosy.json' with { type: 'json' };
import { routes } from '../../src/lib/routes';

/** A4 between the margins of styles/print.css, in CSS pixels */
const SHEET = { width: Math.round(((210 - 24) / 25.4) * 96), height: 1000 };

/** the pages somebody may want to have at hand */
const PAGES = [
  routes.home,
  routes.parents,
  routes.packing,
  routes.coconuts,
  routes.registration,
  routes.about,
  routes.contacts,
  routes.downloads,
  routes.news,
];

async function onPaper(page: Page, path: string): Promise<void> {
  await page.setViewportSize(SHEET);
  await open(page, path);
  await page.emulateMedia({ media: 'print' });
}

test.describe('the site on paper (ADR 0052)', () => {
  test('a page printed at night has the ink of the day', async ({ page }) => {
    const ink = () =>
      page.evaluate(() => {
        const color = (selector: string) =>
          getComputedStyle(document.querySelector(selector)!).color;
        return {
          words: color('.page-sheet .body'),
          heading: color('h1'),
          box: color('.ink-check'),
        };
      });
    await onPaper(page, routes.packing);
    await page.locator('html').evaluate((el) => (el.dataset.lighting = 'day'));
    const day = await ink();
    await page.locator('html').evaluate((el) => (el.dataset.lighting = 'night'));
    expect(await ink()).toEqual(day);
    // and it is the emulation that did it, not a page without a night
    await page.emulateMedia({ media: 'screen' });
    expect(await ink()).not.toEqual(day);
  });

  test('nothing that answers a click lies on the sheet', async ({ page }) => {
    for (const path of [routes.packing, routes.parents, routes.coconuts, routes.registration]) {
      await onPaper(page, path);
      for (const furniture of [
        '.site-nav',
        '.notice-bar',
        '.cookie-note',
        '.site-footer',
        '.next',
        '.paper-button',
        '.page-head__scene',
      ]) {
        const shown = await page
          .locator(furniture)
          .evaluateAll((els) => els.filter((el) => el.getClientRects().length).length);
        expect(shown, `${path}: ${furniture}`).toBe(0);
      }
      const { over } = await page.evaluate(() => ({
        over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      }));
      expect(over, `${path}: wider than the sheet`).toBe(0);
    }
  });

  // review of the print, 2026-12-26: four piles of nine were not on the paper, the train's and the
  // one for the hands of the leader among them
  test('the packing list is one sheet for the lid of the case, with every pile', async ({
    page,
  }) => {
    await onPaper(page, routes.packing);
    const piles = page.locator('.packing__pile');
    await expect(piles).toHaveCount(baleni.main.hromadky.length);
    const boxes = await piles.evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        return { left: r.left, right: r.right, height: r.height };
      }),
    );
    for (const { left, right, height } of boxes) {
      expect(left).toBeGreaterThanOrEqual(0);
      expect(right).toBeLessThanOrEqual(SHEET.width + 1);
      expect(height).toBeGreaterThan(20);
    }
    const pdf = await page.pdf({ preferCSSPageSize: true, format: 'A4' });
    expect(pdf.toString('latin1').match(/\/Type\s*\/Page\b(?!s)/g)).toHaveLength(1);
  });

  // Safari prints them as one column and cuts whatever lies in them between two sheets
  test('nothing on paper is set in CSS columns, and no heading measures the window', async ({
    page,
  }) => {
    for (const path of PAGES) {
      await onPaper(page, path);
      const columns = await page.evaluate(() =>
        [...document.querySelectorAll('body *')]
          .filter((el) => {
            const { columnCount, columnWidth, display } = getComputedStyle(el);
            return display !== 'none' && (columnCount !== 'auto' || columnWidth !== 'auto');
          })
          .map((el) => el.className),
      );
      expect(columns, path).toEqual([]);
      const size = () =>
        page.locator('h1').evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      const narrow = await size();
      await page.setViewportSize({ width: 1440, height: 900 });
      expect(await size(), path).toBe(narrow);
    }
  });

  // Safari lays the page out on the sheet, but asks the window it prints from how wide it is: what
  // a large screen puts in five columns would run over the edge of the paper
  test('no word runs out of its note or over the edge, whatever the window', async ({ page }) => {
    for (const path of PAGES) {
      await open(page, path);
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.emulateMedia({ media: 'print' });
      await page.addStyleTag({ content: `html { inline-size: ${SHEET.width}px }` });
      const over = await page.evaluate((sheet) => {
        const words = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const out: string[] = [];
        for (let node = words.nextNode(); node; node = words.nextNode()) {
          const el = node.parentElement!;
          if (!node.textContent?.trim() || el.closest('.visually-hidden, svg, script, style'))
            continue;
          const range = document.createRange();
          range.selectNodeContents(node);
          const right = Math.max(0, ...[...range.getClientRects()].map((r) => r.right));
          // what the sheet leaves out has no box at all
          if (!right) continue;
          const note = el.closest('.m-paper--sheet .m__paper');
          const margin = note ? parseFloat(getComputedStyle(note).paddingInlineEnd) : 0;
          const edge = note ? note.getBoundingClientRect().right - margin : sheet;
          if (right > Math.min(sheet, edge) + 1) out.push(node.textContent.trim());
        }
        return out;
      }, SHEET.width);
      expect(over, path).toEqual([]);
    }
  });

  test('a question that is closed on the screen has its answer on paper', async ({ page }) => {
    await onPaper(page, routes.parents);
    const answers = page.locator('.faq:not([open]) .faq__answer');
    expect(await answers.count()).toBeGreaterThan(3);
    for (const answer of await answers.all()) {
      const box = await answer.evaluate((el) => ({
        opacity: getComputedStyle(el).opacity,
        height: el.getBoundingClientRect().height,
        // the slot that closes over it
        slot: getComputedStyle(el.parentElement!, '::details-content').blockSize,
      }));
      expect(box.opacity).toBe('1');
      expect(box.height).toBeGreaterThan(20);
      expect(parseFloat(box.slot)).toBeGreaterThan(20);
    }
  });

  test('the Morse signs keep their colour without the backgrounds', async ({ page }) => {
    await onPaper(page, routes.coconuts);
    const kept = await page
      .locator('.signs i')
      .evaluateAll((els) => els.map((el) => getComputedStyle(el).printColorAdjust));
    expect(kept.length).toBeGreaterThan(Object.keys(kokosy.main.sifry.slova).length * 2);
    expect(new Set(kept)).toEqual(new Set(['exact']));
    // the paper under the words stays the printer's own
    const notes = await page
      .locator('.things > .m__lift > .m__paper')
      .evaluateAll((els) => els.map((el) => getComputedStyle(el).printColorAdjust));
    expect(new Set(notes)).toEqual(new Set(['economy']));
  });

  // a mask prints with a hairline round its box, in Safari as a black shape on a coloured one
  test('a drawing that says something is there, as an svg and never as cut paper', async ({
    page,
  }) => {
    for (const [path, drawings] of [
      [routes.coconuts, '.motif'],
      [routes.about, '.motif, .team-card__window, .camp-map__drawing'],
      [routes.contacts, '.motif, .way'],
      [routes.downloads, '.motif'],
      [routes.parents, '.motif'],
    ] as const) {
      await onPaper(page, path);
      const { cut, empty, count } = await page.evaluate((selector) => {
        const shown = (el: Element) => {
          const { width, height } = el.getBoundingClientRect();
          return width > 0 && height > 0;
        };
        // the scenery stays on the screen, and what stands in it
        const all = [...document.querySelectorAll(selector)].filter(shown);
        return {
          cut: [...document.querySelectorAll('.cutting .m__paper')].filter(shown).length,
          empty: all.filter((el) => ![...el.querySelectorAll('svg.cutting')].some(shown)).length,
          count: all.length,
        };
      }, drawings);
      expect(cut, `${path}: cut paper`).toBe(0);
      expect(empty, `${path}: drawings missing`).toBe(0);
      expect(count, path).toBeGreaterThan(0);
    }
  });

  test('the day at camp is a list of its parts, not four sheets of an empty scene', async ({
    page,
  }) => {
    await onPaper(page, routes.home);
    const { height, words } = await page.locator('#den').evaluate((el) => ({
      height: el.getBoundingClientRect().height,
      words: [...el.querySelectorAll('.day-stage__word')].map(
        (word) => getComputedStyle(word).opacity,
      ),
    }));
    expect(height).toBeLessThan(900);
    expect(new Set(words)).toEqual(new Set(['1']));
  });
});
