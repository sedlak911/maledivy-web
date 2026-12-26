/**
 * Guards the big sheet the whole page sits on (ADR 0016, 0017); the shared setup is in site-
 * fixtures.ts.
 */
import { expect, test } from './base';
import { NOTE, open, plain, rgb } from './site-fixtures';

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

test.describe('the notes on the big sheet (ADR 0016, 0017)', () => {
  test('the landing lies as notes on the big sheet', async ({ page }) => {
    await open(page);
    // three groups of notes; the day, the people, the year and the steps lie between them (ADR 0042)
    const s = await page.evaluate((note) => {
      const grids = [...document.querySelectorAll('.page-sheet .sheet .landing-notes')];
      return {
        notes: grids.map((grid) => grid.querySelectorAll(note).length),
        // a heading for the reader alone lies nowhere
        bare: grids
          .flatMap((grid) => [...grid.querySelectorAll('h2, h3, p')])
          .filter((el) => !el.matches('.visually-hidden'))
          .filter((el) => !el.closest(`${note}, .event-card`))
          .map((el) => el.textContent!.trim().slice(0, 40)),
      };
    }, NOTE);
    expect(s.bare, 'words lie on a note or the card').toEqual([]);
    // the camp beside its card; the four points; the album and the newest news
    expect(s.notes).toEqual([1, 4, 2]);
  });

  test("the notes come in the owner's order", async ({ page }) => {
    await open(page);
    const s = await page.evaluate((note) => {
      // the blocks' own anchors, not those inside them (#prihlaska is the card's)
      const ids = [...document.querySelectorAll('.landing-notes [id]')]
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
    // a line under the four on the sheet: a note of its own stood alone in its row (ADR 0048)
    expect(await more.evaluate((a, note) => a.closest(note) === null, NOTE)).toBe(true);
    const under = await more.evaluate((a, note) => {
      const points = [...document.querySelectorAll(`.about ${note}`)];
      return points.every(
        (p) => p.getBoundingClientRect().bottom <= a.getBoundingClientRect().bottom,
      );
    }, NOTE);
    expect(under).toBe(true);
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
      expect(color, tone).toMatch(/^var\(--paper-(wine|palm|sea)\)$/);
      if (tone === 'paper-note--sky') expect(color, 'no sea on a blue note').not.toContain('sea');
    }
    // the card is a note too, held by one strip in the camp's burgundy (ADR 0041)
    const card = page.locator('.landing-notes > :has(#termin) .m__fastener--paper');
    await expect(card).toHaveCount(1);
    expect(await card.evaluate((el) => el.style.getPropertyValue('--tape-color').trim())).toBe(
      'var(--paper-wine)',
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
        notes.forEach((a, i) =>
          notes.slice(i + 1).forEach((b) => {
            if (!near(a.box, b.box)) return;
            pairs++;
            if (Math.sign(a.turn) === Math.sign(b.turn)) {
              out.push(`${a.name} ${a.turn}° / ${b.name} ${b.turn}°`);
            }
          }),
        );
        const turn = (sel: string) =>
          Math.sign(parseFloat(getComputedStyle(document.querySelector(sel)!).rotate));
        return { pairs, out, album: turn('.gallery-preview__note'), news: turn('.news-note') };
      }, NOTE);
      // the album's note and the news stand further apart, with the prints between: still opposite
      expect(same.album, `${width} px`).toBe(-same.news);
      expect(same.pairs, `${width} px`).toBeGreaterThanOrEqual(3);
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
