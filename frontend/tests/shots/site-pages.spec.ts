/**
 * Guards the inner pages (about us, parents, FAQ, articles, pages of their own) and how they read;
 * the shared setup is in site-fixtures.ts.
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { expect, test, type Page } from './base';
import { BRAND_FILES } from '../../src/lib/brand-kit';
import { formatDate, formatKc, formatTermin, formatVelikost } from '../../src/lib/format';
import { HEAD, PAGE_SCENES, sceneFrom, type PageSceneName } from '../../src/lib/page-scenes';
import { routes } from '../../src/lib/routes';
import { STOPS_2027 } from '../../src/theme/2027/film';
import { BUDGET } from '../../tools/lib/budget';
import { parseDesignMd } from '../../tools/tokens-from-design';
import { cookieNoteClosed, productionDir, productionPage } from './helpers';
import {
  type Album,
  anyDraft,
  articleCount,
  camp,
  content,
  cs,
  documentsOfTheYear,
  draftPhotos,
  landing,
  newestArticle,
  NOTE,
  open,
  plain,
  preparing,
  rgb,
  team,
} from './site-fixtures';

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

  test('the day is a list in time order, hour by hour, with rain', async ({ page }) => {
    await open(page, '/o-nas/');
    const times = (await page.locator('#den .day__time').allTextContents()).map((t) => t.trim());
    expect(times.length).toBeGreaterThanOrEqual(8);
    // 8:00 before 14:30: compared as minutes
    const minutes = times.map((time) => {
      const [h, m] = time.split(/[:.]/).map(Number);
      return h! * 60 + (m ?? 0);
    });
    expect([...minutes].sort((a, b) => a - b)).toEqual(minutes);
    for (const stop of await page.locator('#den ol > li').all()) {
      expect((await stop.textContent())!.trim()).not.toBe('');
    }
    await expect(page.locator('#den .day__rain')).toContainText('Když prší');
    const numbering = await page
      .locator('#den ol')
      .evaluate((el) => getComputedStyle(el).listStyleType);
    expect(numbering).toBe('none');
  });

  test('the main leader is bigger, and a person without a photo is a paper figure', async ({
    page,
  }) => {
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
    // drawn, never an empty frame: cut paper on the screen, its svg only on paper (ADR 0052)
    await expect(page.locator('#tym .team-card__window .cutting--cut .m').first()).toBeVisible();
    await expect(page.locator('#tym .team-card__window .cutting--printed').first()).toBeHidden();
    await expect(page.locator('#tym .team-card__window')).toHaveCount(team.length - withPhoto);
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

test.describe('the application page says what to have ready and what comes next', () => {
  type Line = { text: string; draft?: boolean };
  type Step = Line & { nadpis: string };
  const { pripravit = [], kroky = [] } = (landing.prihlaska ?? {}) as {
    pripravit?: Line[];
    kroky?: Step[];
  };

  test('the lab shows a box to tick for each thing and the steps in order', async ({ page }) => {
    test.skip(pripravit.length + kroky.length === 0, 'nothing written yet');
    await open(page, '/prihlaska/');
    const ready = page.locator('.application__ready li');
    expect((await ready.allTextContents()).map(plain)).toEqual(
      pripravit.map((line) => plain(line.text)),
    );
    const steps = page.locator('#kroky .steps__step');
    await expect(steps).toHaveCount(kroky.length);
    for (const [i, step] of kroky.entries()) {
      expect(plain(await steps.nth(i).textContent())).toContain(plain(step.nadpis));
    }
    const width = page.viewportSize()!.width;
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  });

  test('production shows only confirmed lines, and no empty note', () => {
    const html = plain(productionPage('/prihlaska/'));
    for (const line of [...pripravit, ...kroky]) {
      if (line.draft) expect(html.includes(plain(line.text)), line.text).toBe(false);
      else expect(html, line.text).toContain(plain(line.text));
    }
    // the class is in the page's styles either way: the list itself is looked for
    expect(
      /<[uo]l[^>]*application__ready/.test(html) ||
        /<[^>]*class="?[^">]*application__ready/.test(html),
    ).toBe(pripravit.some((line) => !line.draft));
  });
});

// owner, 2026-12-18: photos shown in a phone, on film, printed, lying about as on a table
test.describe('moments on the page about us', () => {
  const moments = (landing.momentky ?? []) as { ramecek: string; draft?: boolean }[];

  test('every moment lies in the frame of where it came from, and none is a link', async ({
    page,
  }) => {
    expect(moments.length).toBeGreaterThan(0);
    await open(page, '/o-nas/');
    const pieces = page.locator('.moments__piece');
    await expect(pieces).toHaveCount(moments.length);
    const frames = { phone: '.m-phone', gopro: '.m-gopro', drone: '.m-drone', dslr: '.m-dslr' };
    for (const [i, moment] of moments.entries()) {
      const piece = pieces.nth(i);
      const frame =
        frames[moment.ramecek as keyof typeof frames] ??
        (moment.ramecek === 'film' ? '.m-film' : '.m-instax');
      await expect(piece.locator(frame), `${i}: ${moment.ramecek}`).toHaveCount(1);
      await expect(piece.locator('img')).toHaveAttribute('alt', /\S/);
      await expect(piece.locator('a')).toHaveCount(0);
    }
    // a draft among them is said once
    await expect(page.locator('.moments .draft-note')).toHaveCount(
      moments.some((m) => m.draft) ? 1 : 0,
    );
    // nothing runs off the page, on a phone either
    const width = page.viewportSize()!.width;
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    for (const box of await pieces.evaluateAll((els) =>
      els.map((el) => el.getBoundingClientRect().toJSON() as DOMRect),
    )) {
      expect(box.left).toBeGreaterThanOrEqual(0);
      expect(box.right).toBeLessThanOrEqual(width);
    }
  });

  test('a phone is all screen: the photo fills it and nothing is written on it', async ({
    page,
  }) => {
    test.skip(!moments.some((m) => m.ramecek === 'phone'), 'no moment in a phone today');
    await open(page, '/o-nas/');
    const phone = page.locator('.moments .m-phone').first();
    await phone.scrollIntoViewIfNeeded();
    const s = await phone.evaluate((el) => {
      const frame = el.querySelector('.m__frame')!.getBoundingClientRect();
      const img = el.querySelector('img')!.getBoundingClientRect();
      return {
        upright: frame.height / frame.width,
        covered: (img.width * img.height) / (frame.width * frame.height),
        words: el.textContent!.trim(),
        fixed: el.classList.contains('static'),
      };
    });
    expect(s.upright).toBeGreaterThan(1.8);
    expect(s.covered).toBeGreaterThan(0.85);
    expect(s.words).toBe('');
    expect(s.fixed).toBe(true);
  });

  test('production shows no moment until the owner confirms one', () => {
    const html = productionPage('/o-nas/');
    const confirmed = moments.filter((m) => !m.draft).length;
    expect((html.match(/class="[^"]*\bmoments__piece\b/g) ?? []).length).toBe(confirmed);
  });
});

test.describe('the picture on the page about us (P27)', () => {
  test('/o-nas/ shows no picture until the owner chooses its photo', async ({ page }) => {
    // the lab hangs three on sample photos, so the page below is looked at for the right thing
    await open(page, '/lab/nastenka/');
    await expect(page.locator('#obraz .framed-photo')).toHaveCount(3);
    await open(page, '/o-nas/');
    await expect(page.locator('.framed-photo')).toHaveCount(landing.obraz ? 1 : 0);
  });

  // the real page has no picture yet, so the layout is looked at on the lab's copy of the page
  test('the picture on O nás lies where the page puts it', async ({ page }) => {
    await open(page, '/lab/o-nas/');
    const picture = page.locator('.framed-photo');
    await expect(picture).toHaveCount(1);
    // between the day and the team, in the middle of the page
    const s = await picture.evaluate((el) => {
      const follows = (a: Element, b: Element) =>
        Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
      const column = document.querySelector('.about-us')!.getBoundingClientRect();
      const box = el.getBoundingClientRect();
      return {
        order:
          follows(document.querySelector('#den')!, el) &&
          follows(el, document.querySelector('#tym')!),
        centre: (box.left + box.width / 2 - column.left) / column.width,
        sample: Boolean(document.querySelector('[data-lab-sample]')),
      };
    });
    expect(s.order).toBe(true);
    expect(s.sample, 'the page says the picture is a sample').toBe(true);
    expect(Math.abs(s.centre - 0.5)).toBeLessThan(0.05);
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
      '/galerie/tabor-2026/reka-v-mlze/',
      '/galerie/tabor-2026/les-rano/',
      '/galerie/tabor-2026/mlha-nad-lesy/',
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
    const DIST = productionDir();
    const built = readFileSync(`${DIST}/index.html`, 'utf8');
    for (const [, href] of built.matchAll(/href="(\/galerie\/[^"]+)"/g)) {
      expect(existsSync(`${DIST}${href}index.html`), href).toBe(true);
    }
  });

  test('the landing and the shelf agree on which albums are the newest', async ({ page }) => {
    // the album the landing leads into is the first one on the shelf with a page of its own
    const SHELF = '.shelf__title a';
    const links = (selector: string) =>
      page.locator(selector).evaluateAll((all) => all.map((a) => a.getAttribute('href')!));
    const own = (hrefs: string[]) =>
      hrefs.find((href) => href.startsWith('/galerie/') && href !== routes.gallery);
    // the lab build shows the drafts, so an album of drafts has its page there
    await open(page, routes.gallery);
    const onShelf = own(await links(SHELF));
    expect(onShelf).toBe(routes.album('tabor-2026'));
    await open(page);
    expect(own(await links('.gallery-preview__note a'))).toBe(onShelf);
    // production leaves the drafts out and the two still agree: on the album with photos of its
    // own, or, with none (as tabor-2026 is today), on the first three of the shelf, each print
    // leading where the shelf leads (ADR 0048)
    const DIST = productionDir();
    const built = async (file: string, selector: string) => {
      const html = readFileSync(`${DIST}/${file}`, 'utf8');
      await page.setContent(html.replace(/<script[\s\S]*?<\/script>/g, ''));
      return links(selector);
    };
    const shelf = await built('galerie/index.html', SHELF);
    const note = await built('index.html', '.gallery-preview__note a');
    const prints = await built('index.html', '.gallery-preview__print a');
    expect(own(note)).toBe(own(shelf));
    if (!own(shelf)) expect(prints).toEqual(shelf.slice(0, 3));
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

  test('without photos the prints are drawings, each leading to its album on Rajče', async ({
    page,
  }) => {
    await open(page, '/lab/sections/');
    const preview = page.locator('[data-fixture="galerie-bez-fotek"]');
    await expect(preview.locator('.clothesline')).toHaveCount(0);
    // a print an album, with a drawing in it: never a photo that is not the album's (ADR 0048)
    const prints = preview.locator('.m-instax');
    await expect(prints).toHaveCount(3);
    await expect(prints.locator('img')).toHaveCount(0);
    for (const link of await prints.locator('.m__link').all()) {
      await expect(link).toHaveAttribute('href', /rajce/);
    }
    // the words lie on the frame at any width: a print stretched to its row left them under it
    for (const width of [360, 390, 700, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const under = await prints.evaluateAll((els) =>
        els.map((el) => {
          const bottom = (selector: string) =>
            el.querySelector(selector)!.getBoundingClientRect().bottom;
          return Math.round(bottom('.m__caption') - bottom('.m__frame'));
        }),
      );
      for (const past of under) expect(past, `${width} px`).toBeLessThanOrEqual(0);
    }
    await expect(preview.locator('a', { hasText: cs.gallery.vsechnaAlba })).toHaveAttribute(
      'href',
      routes.gallery,
    );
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

  // the owner's gallery (2026-12-26): "Celá alba jsou na Rajčeti." ran into the crown of a tree
  test('the opening words of a page end before its picture begins', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop-1440', 'one run goes through all the widths');
    const over: string[] = [];
    for (const path of [
      '/aktuality/',
      '/galerie/',
      '/o-nas/',
      '/pro-rodice/',
      '/pro-rodice/co-sbalit/',
      '/prihlaska/',
      '/kontakty/',
      '/ke-stazeni/',
      '/kokosy/',
    ]) {
      await open(page, path);
      const scene = await page.locator('.page-head').getAttribute('data-scene');
      const from = sceneFrom(PAGE_SCENES[scene as PageSceneName]) / HEAD.width;
      for (const width of [800, 1024, 1280, 1440, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        const { words, picture } = await page.evaluate((share) => {
          const ruler = document.querySelector('.page-head__ruler')!.getBoundingClientRect();
          const ends = [...document.querySelectorAll('.page-head h1, .page-head__lead')].map(
            (el) => {
              const range = document.createRange();
              range.selectNodeContents(el);
              return range.getBoundingClientRect().right;
            },
          );
          return { words: Math.max(...ends), picture: ruler.left + ruler.width * share };
        }, from);
        if (words > picture)
          over.push(`${path} at ${width}: ${Math.round(words)} > ${Math.round(picture)}`);
      }
    }
    expect(over).toEqual([]);
  });

  // seen on a wide window (2026-12-26): the last letter of "Odpoledne" was an empty outline. A felt
  // pen heading is painted inside its box only (background-clip), so none may be wider than that
  test('no heading is wider than its box, whatever the width of the window', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'desktop-1440', 'one run goes through all the widths');
    test.slow();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const cut: string[] = [];
    for (const path of [
      '/',
      '/tabor/2027/',
      '/aktuality/',
      '/galerie/',
      '/o-nas/',
      '/pro-rodice/',
      '/pro-rodice/co-sbalit/',
      '/prihlaska/',
      '/kontakty/',
      '/ke-stazeni/',
      '/kokosy/',
      '/ochrana-osobnich-udaju/',
      '/lab/dilna/',
    ]) {
      await open(page, path);
      await page.addStyleTag({ content: '* { content-visibility: visible !important; }' });
      for (const width of [320, 360, 390, 600, 768, 834, 992, 1024, 1366, 1440, 1920, 2560]) {
        await page.setViewportSize({ width, height: 900 });
        const wide = await page.evaluate(() =>
          [...document.querySelectorAll<HTMLElement>('[class*="display-"], h1, h2, h3, h4')]
            // a heading for the ear alone is one pixel wide
            .filter((el) => el.offsetParent && el.clientWidth > 1 && el.textContent.trim())
            .filter((el) => el.scrollWidth > el.clientWidth)
            .map((el) => `"${el.textContent.trim()}" ${el.scrollWidth} > ${el.clientWidth}`),
        );
        cut.push(...wide.map((what) => `${path} at ${width}: ${what}`));
      }
    }
    expect(cut).toEqual([]);
  });

  // seen on a tablet (2026-12-26): the train of the last step touched its number
  test('the picture of a step keeps away from its number, whatever the width', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'desktop-1440', 'one run goes through all the widths');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const path of ['/', '/prihlaska/']) {
      await open(page, path);
      for (const width of [320, 390, 640, 768, 992, 1024, 1440, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        const gaps = await page.locator('.steps__top').evaluateAll((tops) =>
          tops.map((top) => {
            const number = top.querySelector('.steps__number')!.getBoundingClientRect();
            return Math.round(
              top.querySelector('.motif')!.getBoundingClientRect().left - number.right,
            );
          }),
        );
        expect(gaps, `${path} at ${width}`).toHaveLength(4);
        expect(Math.min(...gaps), `${path} at ${width}: ${gaps.join(', ')}`).toBeGreaterThan(15);
      }
    }
  });

  // the landing page at 1920 (2026-12-26): the measure of a paragraph took the link all its room
  test('a link on its own line keeps to one line on a wide window', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop-1440', 'one run goes through all the widths');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, '/');
    const link = page.locator('.day-stage__more a');
    for (const width of [768, 1440, 1920, 2560]) {
      await page.setViewportSize({ width, height: 900 });
      const lines = await link.evaluate((el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
      });
      expect(lines, `at ${width}`).toBe(1);
    }
  });

  // seen on a tablet (2026-12-26): the fifth stage and the fourth file on a row of their own
  test('no note is left alone under a row of others, whatever the width', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'desktop-1440', 'one run goes through all the widths');
    for (const [path, list] of [
      ['/pro-rodice/', '.parents__index'],
      ['/ke-stazeni/', '.for-children ul'],
      ['/ke-stazeni/', '.brand-kit__files'],
      ['/prihlaska/', '.steps__stairs'],
      ['/prihlaska/', '.next__steps'],
    ] as const) {
      await open(page, path);
      for (const width of [360, 390, 600, 768, 800, 900, 1024, 1280, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        const alone = await page.locator(list).evaluate((el) => {
          const items = [...el.children] as HTMLElement[];
          // two notes stand in one row when they share some height, stairs or not
          const last = items.at(-1)!;
          const top = last.offsetTop;
          const beside = items.some(
            (it) => it !== last && it.offsetTop + it.offsetHeight > top + 8,
          );
          const oneColumn = items.every((it) => it.offsetLeft === items[0]!.offsetLeft);
          return !beside && !oneColumn && last.offsetWidth < el.clientWidth * 0.9;
        });
        expect(alone, `${path} ${list} at ${width}`).toBe(false);
      }
    }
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

  test('FAQ is real details: 8 to 12 that the camp stands behind, the drafts marked', async ({
    page,
  }) => {
    await open(page, '/pro-rodice/');
    const all = page.locator('#faq details.faq');
    const drafts = await all.filter({ has: page.locator('.draft-note') }).count();
    const confirmed = (await all.count()) - drafts;
    expect(confirmed).toBeGreaterThanOrEqual(8);
    expect(confirmed).toBeLessThanOrEqual(12);
    expect(drafts > 0).toBe(anyDraft(Object.values(content('faq'))));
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
    // ADR 0042: what the camp is, the card, the day, the points, the year, the album, how to apply
    const order = ['#o-tabore', '#termin', '#den', '.about', '.teaser', '#galerie', '#kroky'];
    const inOrder = await page.evaluate((blocks) => {
      const els = blocks.map((sel) => document.querySelector(`main ${sel}`));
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
    expect(inOrder).toEqual(order.map(() => true));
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
    // without documents the title names only what the page offers (plan 8C, Z60)
    const { nazev, nazevBezDokumentu } = cs.pages.keStazeni;
    const title = documentsOfTheYear > 0 ? nazev : nazevBezDokumentu;
    await expect(page).toHaveTitle(`${title} — DT Maledivy`);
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
      const docs = document.querySelector('main .documents__papers')!;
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
    // the core of the palette and the camp's own burgundy (ADR 0041)
    expect(swatches.map(({ token }) => token)).toEqual([...core, 'paper-wine']);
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

  // PRODUCT.md § Stránka ročníku: before the theme is out the year is the workshop. The lab build
  // shows the sample theme at /tabor/2027/, so the workshop has a lab page and production is read
  test('production: the year is the workshop over its card, with one h1', () => {
    const html = productionPage(routes.year(camp.rok));
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    const at = (name: string) => html.search(new RegExp(`<section[^>]*class="[^"]*\\b${name}\\b`));
    expect(at('workshop')).toBeGreaterThan(-1);
    expect(at('workshop')).toBeLessThan(at('event'));
    expect(plain(html)).toContain(cs.workshop.tema);
    // the same card as on the landing page: its dates and its price
    expect(plain(html)).toContain(plain(formatTermin(camp.od, camp.do)));
    expect(plain(html)).toContain(plain(formatKc(camp.cena.castka)));
    // the workshop's loops are CSS: no script but the head one
    expect(html.match(/<script[^>]*\ssrc=/g)).toBeNull();
  });

  test('the workshop names the date and offers the button only once the date is known', async ({
    page,
  }) => {
    await open(page, '/lab/dilna/');
    const [bare, dated] = [page.locator('.workshop').first(), page.locator('.workshop').last()];
    await expect(bare.locator('.workshop__termin')).toHaveCount(0);
    await expect(bare.locator('.paper-button')).toHaveCount(1);
    await expect(bare.locator('.paper-button')).toHaveAttribute('href', '#termin');
    await expect(dated.locator('.workshop__termin')).toHaveText(
      plain(formatTermin('2027-07-12', '2027-07-26')),
    );
    await expect(dated.locator('.paper-button')).toHaveCount(2);
    // the picture says nothing to a screen reader, and nothing in it can be focused
    await expect(bare.locator('.workshop__bench')).toHaveAttribute('aria-hidden', 'true');
    await expect(bare.locator('.workshop__bench :is(a, button, [tabindex])')).toHaveCount(0);
  });

  test('the scissors cut in a loop that Animace stops, and never start under reduced motion', async ({
    page,
  }) => {
    const running = () =>
      page.evaluate(() =>
        document
          .querySelector('.workshop')!
          .getAnimations({ subtree: true })
          .map((a) => a.playState),
      );
    await open(page, '/lab/dilna/');
    expect(await running()).toEqual(['running', 'running', 'running']);
    await page.evaluate(() => (document.documentElement.dataset.motion = 'paused'));
    expect(await running()).toEqual(['paused', 'paused', 'paused']);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect(await running()).toEqual([]);
  });

  // the lab build shows the draft theme, so there the year plays its film (ADR 0033)
  test.describe('the film of a year whose theme is out', () => {
    const YEAR = routes.year(camp.rok);
    const shown = (page: Page, selector: string) =>
      page.evaluate(
        (sel) =>
          [...document.querySelectorAll(sel)].filter((el) => {
            const style = getComputedStyle(el);
            return style.visibility !== 'hidden' && Number(style.opacity) > 0.5;
          }).length,
        selector,
      );

    const to = (page: Page, part: number) =>
      page.evaluate((f) => {
        const film = document.querySelector<HTMLElement>('.film')!;
        window.scrollTo(0, film.offsetTop + (film.offsetHeight - window.innerHeight) * f);
      }, part);

    test('plays one line at a time on a stage that fills the window', async ({ page }) => {
      await open(page, YEAR);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('.film h1')).toHaveText(camp.nazev);
      await expect(page.locator('.film.film--live')).toHaveCount(1);
      const lines = await page.locator('.film__shot').count();
      expect(lines).toBeGreaterThanOrEqual(10);
      expect(await shown(page, '.film__shot')).toBe(1);
      expect(await shown(page, '.film__actions')).toBe(0);
      // the picture is for the eye: nothing in it is read out or focused
      await expect(page.locator('.film__view')).toHaveAttribute('aria-hidden', 'true');
      await expect(page.locator('.film__view :is(a, button, [tabindex])')).toHaveCount(0);
      // half way through, the stage has not moved from the top of the window
      const top = () =>
        page.evaluate(() =>
          Math.round(document.querySelector('.film__stage')!.getBoundingClientRect().top),
        );
      await to(page, 0.5);
      expect(await top()).toBe(0);
      await page.evaluate(() => window.scrollBy(0, 300));
      expect(await top()).toBe(0);
      await expect.poll(() => shown(page, '.film__shot'), { timeout: 5000 }).toBe(1);
    });

    // owner, 2026-12-18: the words are no label, they lie in the picture and come and go
    test('the words lie in the picture, on no paper, each in an ink its shot can carry', async ({
      page,
    }) => {
      await open(page, YEAR);
      // the only paper among the words is the camp's logo, the way home while the bar is away
      await expect(page.locator('.film__words .m:not(.film__home .m)')).toHaveCount(0);
      const inks = await page
        .locator('.film__shot')
        .evaluateAll((els) => els.map((el) => getComputedStyle(el).color));
      expect(new Set(inks).size).toBe(2);
      // the film keeps its own light: the page's night changes no ink of it
      await page.evaluate(() => (document.documentElement.dataset.lighting = 'night'));
      expect(
        await page
          .locator('.film__shot')
          .evaluateAll((els) => els.map((el) => getComputedStyle(el).color)),
      ).toEqual(inks);
      const stage = (await page.locator('.film__stage').boundingBox())!;
      for (const part of [0.1, 0.4, 0.63, 0.78, 0.93]) {
        await to(page, part);
        await expect.poll(() => shown(page, '.film__shot'), { timeout: 5000 }).toBe(1);
        const box = await page.evaluate(() => {
          const line = [...document.querySelectorAll('.film__shot')].find(
            (el) => Number(getComputedStyle(el).opacity) > 0.5,
          )!;
          return line.getBoundingClientRect().toJSON() as DOMRect;
        });
        expect(box.left, `line at ${part}`).toBeGreaterThanOrEqual(0);
        expect(box.right).toBeLessThanOrEqual(stage.width);
        expect(box.top).toBeGreaterThanOrEqual(0);
        expect(box.bottom).toBeLessThanOrEqual(stage.height);
      }
    });

    test('the bar leaves while the film plays and is back for its last picture', async ({
      page,
    }) => {
      await open(page, YEAR);
      const bar = page.locator('.site-nav');
      await expect(bar).toHaveCSS('opacity', '1');
      await to(page, 0.3);
      await expect(page.locator('html')).toHaveAttribute('data-film', 'playing');
      await expect(bar).toHaveCSS('opacity', '0');
      // the keyboard brings it back wherever the film is
      await bar.locator('a').first().focus();
      await expect(bar).toHaveCSS('opacity', '1');
      await page.evaluate(() => (document.activeElement as HTMLElement).blur());
      await to(page, 1);
      await expect(page.locator('html')).toHaveAttribute('data-film', 'still');
      await expect(bar).toHaveCSS('opacity', '1');
    });

    test('the page ends with the film: no footer, only the way to the application', async ({
      page,
    }) => {
      await open(page, YEAR);
      await expect(page.locator('.site-footer')).toHaveCount(0);
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await expect.poll(() => shown(page, '.film__actions'), { timeout: 8000 }).toBe(1);
      const stage = (await page.locator('.film__stage').boundingBox())!;
      expect(Math.round(stage.y)).toBe(0);
      const button = page.locator('.film__actions .paper-button');
      await expect(button).toHaveAttribute('href', routes.registration);
      await expect(page.locator('.film__words a:not(.film__home)')).toHaveCount(1);
      await expect(page.locator('.film__home')).toHaveAttribute('href', routes.home);
      // every other page keeps its footer
      await open(page, routes.home);
      await expect(page.locator('.site-footer')).toHaveCount(1);
    });

    // the ride is a tween on the page's own clock, which the suite otherwise holds still
    test.describe('with the clock running', () => {
      test.use({ fixedClock: false });

      test('one push of the wheel plays one line and stops, however hard the push', async ({
        page,
      }, testInfo) => {
        test.skip(testInfo.project.name === 'mobile-390', 'a wheel');
        await open(page, YEAR);
        const line = () =>
          page.evaluate(() =>
            [...document.querySelectorAll<HTMLElement>('.film__shot')].findIndex(
              (shot) => +getComputedStyle(shot).opacity > 0.9,
            ),
          );
        const top = () => page.evaluate(() => Math.round(window.scrollY));
        expect(await top(), 'the film begins at the top of the page: nothing to scroll to it').toBe(
          0,
        );
        expect(await line()).toBe(0);
        // a hard push of a touchpad with its coasting, timed by the page itself: a busy machine
        // sends the events of page.mouse so far apart that they are pushes of their own
        await page.evaluate(async () => {
          const stage = document.querySelector('.film__stage')!;
          for (let i = 0; i < 40; i++) {
            const deltaY = i < 4 ? 100 * (i + 1) : 400 * 0.9 ** (i - 4);
            stage.dispatchEvent(
              new WheelEvent('wheel', { deltaY, bubbles: true, cancelable: true }),
            );
            await new Promise((later) => setTimeout(later, 14));
          }
        });
        await page.mouse.move(600, 400);
        await page.waitForTimeout(3200);
        const first = await top();
        expect(first, 'it moved').toBeGreaterThan(0);
        expect(await line(), 'still the first line: the ship has come, the line has not left').toBe(
          0,
        );
        await page.waitForTimeout(600);
        expect(await top(), 'and it stays there').toBe(first);
        await page.mouse.wheel(0, 100);
        await page.waitForTimeout(3200);
        expect(await line(), 'the next push brings the second line').toBe(1);
        await page.keyboard.press('ArrowDown');
        await page.waitForTimeout(3200);
        expect(await line(), 'a key steps too').toBe(2);
        await page.mouse.wheel(0, -100);
        await page.waitForTimeout(3200);
        expect(await line(), 'and a push up goes back one').toBe(1);
      });

      // a visitor's report, 2026-12-22: "as it went over to the next chapter it broke". The ones at
      // the end of a touchpad's coasting stopped the picture on its way and left it between lines.
      test('a touchpad with all its coasting brings the film to a line, in one move', async ({
        page,
      }, testInfo) => {
        test.skip(testInfo.project.name === 'mobile-390', 'a wheel');
        await open(page, YEAR);
        // what the film moves has its own layer, and its picture lies inside it, not in the style
        // the film writes: either one missing, the browser draws the scene anew in every frame
        await expect(
          page.locator('.film :is(.film__piece, .film__on-map)[style*="url("]'),
        ).toHaveCount(0);
        await expect(page.locator('.film--live .film__world')).toHaveCSS(
          'will-change',
          'transform',
        );
        const push = (peak: number) =>
          page.evaluate(async (peak) => {
            const film = document.querySelector<HTMLElement>('.film')!;
            const stage = document.querySelector('.film__stage')!;
            const at = () => (window.scrollY / (film.offsetHeight - window.innerHeight)) * 100;
            const from = at();
            const moves: [number, number][] = [0.2, 0.6, 1].map((part) => [16, peak * part]);
            for (let v = peak; v > 1.5; v *= 0.92) moves.push([16, Math.round(v)]);
            for (const gap of [33, 60, 90, 130, 170, 210, 240]) moves.push([gap, 1]);
            moves.push([40, -1]);
            const way: number[] = [];
            let on = true;
            const look = () => {
              way.push(at());
              if (on) requestAnimationFrame(look);
            };
            look();
            for (const [gap, deltaY] of moves) {
              await new Promise((later) => setTimeout(later, gap));
              const wheel = { deltaY, bubbles: true, cancelable: true };
              stage.dispatchEvent(new WheelEvent('wheel', wheel));
            }
            // until it stands: how long the way takes depends on how busy the machine is
            for (let still = 0, last = -1, i = 0; still < 6 && i < 100; i++) {
              await new Promise((later) => setTimeout(later, 100));
              still = Math.abs(at() - last) < 0.01 ? still + 1 : 0;
              last = at();
            }
            on = false;
            const back = Math.max(...way.slice(1).map((place, i) => way[i]! - place));
            return { from, to: at(), back };
          }, peak);
        for (const [i, peak] of [12, 60, 24].entries()) {
          const move = await push(peak);
          const line = STOPS_2027[i + 1]!;
          expect(Math.abs(move.to - line), `push ${i + 1} ends at its line`).toBeLessThan(0.3);
          expect(move.back, 'never back on the way').toBeLessThan(0.1);
        }
      });
    });

    test('Přeskočit příběh lands on the last picture, which holds the way to the application', async ({
      page,
    }) => {
      await open(page, YEAR);
      // it shows only to the keyboard
      await expect(page.locator('.film__skip')).toHaveCSS('opacity', '0');
      await page.locator('.film__skip').focus();
      await page.keyboard.press('Enter');
      await expect.poll(() => shown(page, '.film__actions'), { timeout: 8000 }).toBe(1);
      await expect(page.locator('.film__actions .paper-button')).toBeVisible();
      await expect(page.locator('.film__shot').last()).toBeVisible();
      expect(await shown(page, '.film__shot')).toBe(1);
      // the sea has become a map, seen from above
      expect(await shown(page, '.film__map')).toBe(1);
      expect(await shown(page, '.film__view')).toBe(0);
      expect(await shown(page, '.film__veil')).toBe(0);
    });

    test('under reduced motion and with Animace off it is a picture and the whole story as text', async ({
      page,
    }) => {
      const plainPage = async () => {
        await expect(page.locator('.film.film--live')).toHaveCount(0);
        const lines = await page.locator('.film__shot').count();
        expect(await shown(page, '.film__shot')).toBe(lines);
        await expect(page.locator('.film__actions .paper-button')).toBeVisible();
        await expect(page.locator('.film__skip')).toBeHidden();
      };
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await open(page, YEAR);
      await plainPage();
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.evaluate(() => localStorage.setItem('motion-paused', '1'));
      await open(page, YEAR);
      await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused');
      await plainPage();
    });

    test('its script is of the site and within the budget of a page with motion', async ({
      page,
    }) => {
      const loaded = new Map<string, Promise<Buffer>>();
      page.on('response', (response) => {
        if (response.request().resourceType() === 'script' && !loaded.has(response.url())) {
          loaded.set(response.url(), response.body());
        }
      });
      await open(page, YEAR);
      expect(loaded.size).toBeGreaterThanOrEqual(1);
      for (const src of loaded.keys()) expect(new URL(src).pathname).toMatch(/^\/_astro\//);
      const scripts = await Promise.all(loaded.values());
      const js = scripts.reduce((sum, body) => sum + gzipSync(body).length, 0);
      expect(js, 'script on the wire, gzipped').toBeLessThanOrEqual(BUDGET.jsMotionBytes);
    });

    test.describe('without JavaScript', () => {
      test.use({ javaScriptEnabled: false });
      test('the story is all there as text, with the way to the application', async ({ page }) => {
        await page.goto(YEAR);
        const lines = await page.locator('.film__shot').count();
        expect(lines).toBeGreaterThanOrEqual(6);
        for (const line of await page.locator('.film__shot').all())
          await expect(line).toBeVisible();
        await expect(page.locator('.film__actions .paper-button')).toBeVisible();
      });
    });
  });

  for (const path of [
    '/aktuality/',
    '/aktuality/kokosy/',
    '/kontakty/',
    '/pro-rodice/',
    '/o-nas/',
    '/ke-stazeni/',
    '/prihlaska/',
    // the year tells its story here and has a script of its own; its workshop, which production
    // shows, is held to no script above
    '/lab/dilna/',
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

test.describe('how the page reads', () => {
  const left = (page: Page, selector: string) =>
    page
      .locator(selector)
      .first()
      .evaluate((el) => el.getBoundingClientRect().left);

  test('storno is rows a parent can scan', async ({ page }) => {
    await open(page, '/pro-rodice/');
    const rows = page.locator('[data-block="storno"] .parents__rows > div');
    // four dates and the illness with a doctor's report (the camp's application of 2026)
    await expect(rows).toHaveCount(5);
    const text = plain(await page.locator('[data-block="storno"]').textContent());
    for (const part of ['do konce dubna', '100 %', '50 %', '25 %', '30 %', 'v roce 2026']) {
      expect(text).toContain(part);
    }
  });

  test("a heading of the parents' notes is larger than their text", async ({ page }) => {
    await open(page, '/pro-rodice/');
    const m = await page.evaluate(() => {
      const size = (sel: string) =>
        parseFloat(getComputedStyle(document.querySelector(sel)!).fontSize);
      return { title: size('.parents__title'), text: size('.parents__block p.body') };
    });
    expect(m.title).toBeGreaterThanOrEqual(20);
    expect(m.title).toBeGreaterThan(m.text);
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
    // about 45 characters: the notes stand beside the path of the preparations
    expect(width).toBeGreaterThanOrEqual(380);
  });

  // the prints of the landing's gallery are alike, so one size for all of them; the prints of an
  // album are as big as their page lets them be, one alone on its page bigger than four together;
  // the files of an album are small prints, two in a row, and are measured in album.spec.ts
  for (const path of ['/', '/lab/album/']) {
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
    // the card leans half a degree, so what lies lower starts further along: measured level
    await page
      .locator('.event-card')
      .first()
      .evaluate((el) => {
        (el as HTMLElement).style.rotate = '0deg';
      });
    const facts = page.locator('.event-card__fact');
    const edges = await facts.evaluateAll((els) =>
      Object.fromEntries(
        els.map((el) => [el.querySelector('dt')!.textContent!, el.getBoundingClientRect().left]),
      ),
    );
    const life = await left(page, '.event-card__life');
    expect(Math.abs(edges['Kde']! - edges['Cena']!)).toBeLessThan(1);
    expect(Math.abs(edges['Kde']! - life)).toBeLessThan(1);
    expect(Math.abs(edges['Kdy']! - edges['Délka']!)).toBeLessThan(1);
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
    // with the tags of a sample date and price (ADR 0038), which production has not: even so it
    // fits a phone under the bar
    expect(m.height, 'it was a whole screen').toBeLessThanOrEqual(844 - 72);
    expect(m.rotate).toBeLessThanOrEqual(0.25);
    expect(m.tel, '"tel." stays with its number').toBe(1);
  });

  test('the team reads as rows: the name written on the print, the role under it', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, '/o-nas/');
    const m = await page.evaluate(() => {
      const core = [...document.querySelectorAll('.team__core .team-card')];
      const words = (el: Element) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        return range;
      };
      const lineOf = (el: Element) =>
        new Set([...words(el).getClientRects()].map((r) => Math.round(r.top))).size;
      const middle = (el: Element) => {
        const r = words(el).getBoundingClientRect();
        return r.left + r.width / 2;
      };
      const tops = [...document.querySelectorAll('.team__instructors .team-card')].map((el) =>
        Math.round(el.getBoundingClientRect().top),
      );
      const [name, role] = ['name', 'role'].map((part) =>
        core[0]!.querySelector(`.team-card__${part}`)!,
      );
      return {
        lines: core.map((el) => lineOf(el.querySelector('.team-card__name')!)),
        off: Math.abs(middle(name!) - middle(role!)),
        under: role!.getBoundingClientRect().top >= name!.getBoundingClientRect().bottom,
        firstRow: tops.filter((top) => Math.abs(top - tops[0]!) < 12).length,
      };
    });
    // on a small print the first name and the surname may take a line each
    for (const lines of m.lines) expect(lines).toBeLessThanOrEqual(2);
    expect(m.under).toBe(true);
    expect(m.off, 'the role sits under the middle of the name').toBeLessThan(16);
    expect(m.firstRow).toBeGreaterThanOrEqual(4);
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
    const m = await page.evaluate(() => {
      const [ask, last] = ['.faq-list__ask', '#faq details.faq:last-of-type'].map((sel) =>
        [...document.querySelectorAll(sel)].at(-1)!.getBoundingClientRect(),
      );
      return { ask: ask!.top, last: last!.bottom };
    });
    expect(m.ask, 'after the last question').toBeGreaterThanOrEqual(m.last - 1);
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
    await open(page, '/o-nas/');
    await expect(page.locator('.day__rain .m__fastener--tape')).toHaveCount(1);
  });
});
