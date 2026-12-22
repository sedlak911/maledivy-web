import { readFileSync } from 'node:fs';
import sharp from 'sharp';
import { expect, test, type Page } from './base';
import { animatedProps, settled, sizesInPx, stopClock } from './helpers';
import { labAlbums } from '../../src/lab/album-samples';
import { LAB_EMPTY, labShelf } from '../../src/lab/shelf-samples';
import { photoId } from '../../src/lib/photo-id';
import { PHOTO_WAIT_MS } from '../../src/lib/kino';
import { routes } from '../../src/lib/routes';
import type { GalleryData } from '../../src/lib/schemas';

/**
 * The album (plan 5A, Task 5): pages of sand paper on the big sheet, two side by side as an open
 * album from 62 rem and one across the screen below it, prints glued on them and a few taped, each
 * print leading to its own page. First on the lab's albums (48 photos, 3 and 1), then on the real
 * album as the lab build shows it, its drafts included.
 */
const LAB = '/lab/album/';
const SPREAD_FROM = 62 * 16;

async function open(page: Page, path = LAB) {
  await page.goto(path, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
}

/** every picture loaded, the lazy ones far down too: a size or ratio is read from them */
const loadAll = (page: Page) =>
  page.evaluate(() =>
    Promise.all(
      [...document.images].map(async (img) => {
        img.loading = 'eager';
        await img.decode().catch(() => undefined);
      }),
    ),
  );

const pagesOf = (page: Page, album: string) =>
  page.locator(`#${album} .album-page`).evaluateAll((els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect();
      return {
        top: r.top + scrollY,
        bottom: r.bottom + scrollY,
        left: r.left,
        right: r.right,
        width: r.width,
        height: r.height,
        blank: el.classList.contains('album-page--blank'),
        shown: el.getClientRects().length > 0,
      };
    }),
  );

test('two pages side by side from 62 rem, one page on a phone', async ({ page }) => {
  for (const width of [390, SPREAD_FROM - 1, SPREAD_FROM, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await open(page);
    const long = await pagesOf(page, 'album-dlouhe');
    const album = (await page.locator('#album-dlouhe .album').boundingBox())!;
    const [left, right] = long;
    expect(long.length, `${width}`).toBeGreaterThan(10);
    if (width >= SPREAD_FROM) {
      expect(Math.abs(left!.top - right!.top), `${width}: one spread`).toBeLessThanOrEqual(1);
      expect(Math.abs(left!.height - right!.height), `${width}: one height`).toBeLessThanOrEqual(1);
      expect(Math.abs(right!.left - left!.right), `${width}: they meet at the spine`).toBeLessThan(
        4,
      );
      expect(left!.width, `${width}: half the album each`).toBeGreaterThan(album.width * 0.45);
      expect(left!.width).toBeLessThan(album.width * 0.55);
    } else {
      expect(right!.top, `${width}: one page under the other`).toBeGreaterThan(left!.bottom);
      expect(left!.width, `${width}: one page across`).toBeGreaterThan(album.width * 0.95);
    }
    // a page is a page of an album: it stands taller than it is wide, every one alike
    for (const p of long.filter((p) => p.shown)) {
      expect(p.height / p.width, `${width}`).toBeGreaterThanOrEqual(1.3);
    }

    // the album of one photo: open, its right page is left empty; on a phone there is no spread
    const one = await pagesOf(page, 'album-jedna');
    expect(one.filter((p) => !p.blank)).toHaveLength(1);
    const blank = one.filter((p) => p.blank);
    expect(blank).toHaveLength(1);
    expect(blank[0]!.shown, `${width}: the empty right page`).toBe(width >= SPREAD_FROM);
  }
});

test('an album page stands apart from the sheet by day and by night', async ({ page }) => {
  await open(page);
  for (const lighting of ['day', 'night']) {
    const s = await page.evaluate((lighting) => {
      document.documentElement.dataset.lighting = lighting;
      /** WCAG 2.x contrast of two computed rgb() colours */
      const ratio = (a: string, b: string) => {
        const lum = (css: string) => {
          const [r, g, bl] = css
            .match(/[\d.]+/g)!
            .slice(0, 3)
            .map((v) => {
              const c = Number(v) / 255;
              return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
            });
          return 0.2126 * r! + 0.7152 * g! + 0.0722 * bl!;
        };
        const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
        return (x! + 0.05) / (y! + 0.05);
      };
      const bg = (el: Element) => getComputedStyle(el).backgroundColor;
      const paper = document.querySelector('#album-dlouhe .album-page > .m__lift > .m__paper')!;
      return {
        page: ratio(bg(paper), bg(document.body)),
        // what is written on a page: the captions under classic prints
        words: [...document.querySelectorAll('#album-dlouhe .m-instax--classic > .m__caption')].map(
          (c) => ratio(getComputedStyle(c).color, bg(paper)),
        ),
        // and on the chin of an instax, on the print's own coated paper
        chins: [
          ...document.querySelectorAll(
            '#album-dlouhe .m-instax:not(.m-instax--classic) > .m__caption',
          ),
        ].map((c) =>
          ratio(getComputedStyle(c).color, bg(c.parentElement!.querySelector('.m__frame')!)),
        ),
      };
    }, lighting);
    expect(s.page, `${lighting}: the page against the sheet`).toBeGreaterThanOrEqual(1.15);
    expect(s.words.length).toBeGreaterThan(5);
    for (const w of s.words)
      expect(w, `${lighting}: a caption on the page`).toBeGreaterThanOrEqual(4.5);
    expect(s.chins.length).toBeGreaterThan(5);
    for (const w of s.chins)
      expect(w, `${lighting}: a caption on a print`).toBeGreaterThanOrEqual(4.5);
  }
});

test('every print has the shape the page fits it by', async ({ page }) => {
  // the instax shape comes from its real borders (printFrameRatio), as materials.css draws them
  await open(page);
  await loadAll(page);
  const prints = await page.locator('.album .album-page__slot').evaluateAll((slots) =>
    slots.map((slot) => {
      const frame = slot.querySelector<HTMLElement>('.m-instax > .m__lift > .m__frame')!;
      return {
        fitted: parseFloat(getComputedStyle(slot).getPropertyValue('--album-ratio')),
        drawn: frame.offsetWidth / frame.offsetHeight,
        instax: !slot.querySelector('.m-instax--classic'),
      };
    }),
  );
  expect(prints.filter((p) => p.instax).length).toBeGreaterThan(5);
  for (const { fitted, drawn } of prints) {
    expect(Math.abs(drawn / fitted - 1), `${drawn} drawn for ${fitted}`).toBeLessThanOrEqual(0.01);
  }
});

test('the spine is in shade, deeper on the page turned from the light', async ({ page }) => {
  await open(page);
  const shade = (dx?: string) =>
    page.evaluate((dx) => {
      if (dx) document.documentElement.style.setProperty('--light-dx', dx);
      // the alpha the gradient starts at, by the spine
      const at = (side: string) =>
        parseFloat(
          getComputedStyle(
            document.querySelector(`#album-dlouhe .album-page--${side} .album-page__spine`)!,
          ).backgroundImage.match(/rgba\([^)]*?([\d.]+)\)/)![1]!,
        );
      return { left: at('left'), right: at('right') };
    }, dx);
  const day = await shade();
  expect(day.left, 'in the day the left page slopes away from the light').toBeGreaterThan(
    day.right,
  );
  expect(day.right).toBeGreaterThan(0);
  const evening = await shade('-0.82');
  expect(evening.right, 'with the light from the right the pages swap').toBeGreaterThan(
    evening.left,
  );
});

test('every photo leads to its own page and back', async ({ page }) => {
  await open(page);
  for (const { key, id, photos } of labAlbums) {
    const hrefs = await page
      .locator(`#${id} .album .m__link`)
      .evaluateAll((links) => links.map((a) => a.getAttribute('href')));
    expect(hrefs).toEqual(photos.map((p) => routes.photo(key, p.id)));
    expect(new Set(hrefs).size).toBe(photos.length);
  }

  // the real album, its drafts shown in the lab: a print opens its page, and the page leads back
  const album = 'tabor-2026';
  const fotky = JSON.parse(readFileSync('src/content/gallery.json', 'utf8'))[album].fotky as {
    soubor: string;
    id?: string;
  }[];
  await open(page, routes.album(album));
  const first = page.locator('.files .m__link').first();
  await expect(first).toHaveAttribute('href', routes.photo(album, photoId(fotky[0]!)));
  await first.click();
  await page.waitForURL(`**${routes.photo(album, photoId(fotky[0]!))}`);
  const back = page.locator(`main a[href="${routes.album(album)}"]`);
  await expect(back).toHaveCount(1);
  await back.click();
  await page.waitForURL(`**${routes.album(album)}`);
  await expect(page.locator('.files .m__link')).toHaveCount(fotky.length);
});

test('the photo page shows the print its file has: its own shape and no filter', async ({
  page,
}) => {
  const album = 'tabor-2026';
  await open(page, routes.album(album));
  const chosen = await page.locator('.files .m-instax').evaluateAll((prints) =>
    prints.map((print) => ({
      href: print.querySelector('.m__link')!.getAttribute('href')!,
      classic: print.classList.contains('m-instax--classic'),
      filtr: [...print.querySelector('.m__photo')!.classList].find((c) =>
        c.startsWith('m__photo--'),
      ),
    })),
  );
  expect(chosen.length).toBeGreaterThan(0);
  for (const { href, classic, filtr } of chosen) {
    await open(page, href);
    const print = page.locator('main .m.lift-5');
    await expect(print).toHaveCount(1);
    expect(await print.evaluate((el) => el.classList.contains('m-instax--classic')), href).toBe(
      classic,
    );
    const own = await print
      .locator('.m__photo')
      .evaluate((el) => [...el.classList].find((c) => c.startsWith('m__photo--')));
    expect(own, href).toBe(filtr);
  }
});

test('a standing classic print fits on a laptop screen', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, '/lab/fotka/');
  await loadAll(page);
  const print = page.locator('main .m.lift-5');
  await expect(print).toHaveClass(/m-instax--classic/);
  // the print the album chose for it, its filter too (lab/album-samples.ts)
  await expect(print.locator('.m__photo')).toHaveClass(/\bm__photo--teply\b/);
  const s = await print.evaluate((el) => {
    const img = el.querySelector('img')!;
    return {
      bottom: el.getBoundingClientRect().bottom,
      ratio: img.naturalWidth / img.naturalHeight,
      width: el.getBoundingClientRect().width,
    };
  });
  expect(s.ratio, 'the print stands').toBeLessThan(1);
  expect(s.bottom, 'the print and its caption above the fold').toBeLessThanOrEqual(900);
  expect(s.width, 'and is no stamp').toBeGreaterThan(300);
});

test('nothing tall sits in a filter, mask or clip-path', async ({ page }) => {
  // Safari blurs or drops a layer thousands of px tall under any of them (Sheet.astro)
  await open(page);
  const s = await page.evaluate(() => {
    const out: string[] = [];
    let tall = 0;
    for (const album of document.querySelectorAll('.album')) {
      for (const el of [album, ...album.querySelectorAll('*')]) {
        if (el.getBoundingClientRect().height <= 1500) continue;
        tall++;
        const css = getComputedStyle(el);
        for (const [name, value] of [
          ['filter', css.filter],
          ['clip-path', css.clipPath],
          ['mask-image', css.maskImage],
        ])
          if (value !== 'none') out.push(`${el.className}: ${name} ${value.slice(0, 40)}`);
      }
    }
    return { tall, out };
  });
  expect(s.tall, 'the lab has an album taller than 1500 px').toBeGreaterThan(0);
  expect(s.out).toEqual([]);
});

test('a classic print keeps the shape of its picture', async ({ page }) => {
  await open(page);
  await loadAll(page);
  const prints = await page.locator('.album .m-instax--classic img').evaluateAll((imgs) =>
    imgs.map((img) => {
      const i = img as HTMLImageElement;
      return { shown: i.offsetWidth / i.offsetHeight, own: i.naturalWidth / i.naturalHeight };
    }),
  );
  expect(prints.length).toBeGreaterThan(10);
  expect(
    prints.some((p) => p.own < 1),
    'standing prints',
  ).toBe(true);
  expect(
    prints.some((p) => p.own > 1),
    'prints on their side',
  ).toBe(true);
  for (const { shown, own } of prints) {
    expect(Math.abs(shown / own - 1), `${shown} for ${own}`).toBeLessThanOrEqual(0.02);
  }
});

test('focus is visible on a photo', async ({ page }) => {
  // on a phone too: a keyboard can be paired with one, and there the page is alone across the screen
  await open(page);
  const first = page.locator('.album .m__link').first();
  await first.scrollIntoViewIfNeeded();
  const ringPixels = async () => {
    // Tab can scroll the album. Read the current position for each sample.
    const box = (await first.boundingBox())!;
    // a strip across the left side of the ring, at the middle of the print
    const ring = await first.evaluate((a) => {
      const css = getComputedStyle(a);
      return { offset: parseFloat(css.outlineOffset), width: parseFloat(css.outlineWidth) };
    });
    const at = box.x - ring.offset - ring.width / 2;
    const clip = { x: at - 8, y: box.y + box.height / 2 - 20, width: 16, height: 40 };
    const { data, info } = await sharp(await page.screenshot({ clip }))
      .raw()
      .toBuffer({ resolveWithObject: true });
    const color = await page.evaluate(() => {
      const probe = document.createElement('i');
      probe.style.color = 'var(--color-focus-ring)';
      document.querySelector('.album')!.append(probe);
      const rgb = getComputedStyle(probe).color.match(/\d+/g)!.map(Number);
      probe.remove();
      return rgb;
    });
    let n = 0;
    for (let i = 0; i < data.length; i += info.channels) {
      const d = Math.hypot(
        data[i]! - color[0]!,
        data[i + 1]! - color[1]!,
        data[i + 2]! - color[2]!,
      );
      if (d < 40) n++;
    }
    return n;
  };
  expect(await ringPixels(), 'no ring before the focus').toBe(0);

  for (let i = 0; i < 80; i++) {
    await page.keyboard.press('Tab');
    if (await page.evaluate(() => document.activeElement?.matches('.album .m__link'))) break;
  }
  expect(
    await page.evaluate(() => document.activeElement === document.querySelector('.album .m__link')),
    'Tab reaches the first photo',
  ).toBe(true);
  await expect
    .poll(ringPixels, { message: 'the ring shows, not cut off by the page' })
    .toBeGreaterThan(40);
});

/**
 * The shelf (plan 5A, Task 6): bought boards of cardboard, one for each row of albums, and on them
 * the albums standing as covers of paper, newest top left. First on the real albums as the lab
 * build shows them (drafts are photos there), then on the lab's (lab/shelf-samples.ts).
 */
type Shelved = GalleryData & { id: string };
const EVENT_ORDER = { tabor: 0, vikendovka: 1 } as const;
/** what stands on the shelf, in the order it stands: photos or Rajče, the newest first */
const onTheShelf = (albums: Shelved[]) =>
  albums
    .filter((a) => a.fotky.length > 0 || a.externi)
    .toSorted((a, b) => b.rok - a.rok || EVENT_ORDER[a.typ] - EVENT_ORDER[b.typ]);
const realAlbums = () =>
  Object.entries(
    JSON.parse(readFileSync('src/content/gallery.json', 'utf8')) as Record<string, GalleryData>,
  ).map(([id, album]) => ({ ...album, id }));

const coversOf = (page: Page) =>
  page.locator('.shelf__album').evaluateAll((albums) =>
    albums.map((album) => {
      const cover = album.querySelector('.shelf__cover')!;
      const link = album.querySelector('h2 > a')!;
      // the cover's own box, not the one its lean widens
      const el = cover as HTMLElement;
      const r = cover.getBoundingClientRect();
      return {
        href: link.getAttribute('href'),
        rel: link.getAttribute('rel'),
        text: link.textContent!.replace(/\u00a0/g, ' ').trim(),
        line: album
          .querySelector('.shelf__count')!
          .textContent!.replace(/\u00a0/g, ' ')
          .trim(),
        classes: cover.className,
        top: r.top + scrollY,
        bottom: r.bottom + scrollY,
        left: r.left,
        right: r.right,
        width: el.offsetWidth,
        height: el.offsetHeight,
      };
    }),
  );
const boardsOf = (page: Page) =>
  page.locator('.shelf__board').evaluateAll((boards) =>
    boards
      .filter((board) => board.getClientRects().length > 0)
      .map((board) => {
        const r = board.getBoundingClientRect();
        return {
          classes: board.className,
          top: r.top + scrollY,
          bottom: r.bottom + scrollY,
          left: r.left,
          right: r.right,
        };
      }),
  );

test('the shelf holds every album, newest first, and an album without photos leads to its Rajče page', async ({
  page,
}) => {
  await open(page, routes.gallery);
  const expected = onTheShelf(realAlbums());
  expect(expected.length).toBeGreaterThan(1);
  const covers = await coversOf(page);
  expect(covers.map((c) => c.href)).toEqual(
    expected.map((a) => (a.fotky.length > 0 ? routes.album(a.id) : a.externi)),
  );
  covers.forEach((cover, i) => {
    const album = expected[i]!;
    if (album.fotky.length > 0) {
      expect(cover.text).toBe(album.nazev);
      expect(cover.line).toMatch(/^\d+ fot(ka|ky|ek)$/);
      expect(cover.rel).toBeNull();
    } else {
      // it leaves the site and says so, on the cover and in the words of its link
      expect(cover.text).toMatch(new RegExp(`^${album.nazev}.* na Rajčeti$`));
      expect(cover.line).toBe('Album na Rajčeti');
      expect(cover.rel).toContain('noopener');
    }
  });
  // newest top left: the reading order of the covers is the order of the albums
  for (let i = 1; i < covers.length; i++) {
    const [prev, next] = [covers[i - 1]!, covers[i]!];
    const sameShelf = Math.abs(next.bottom - prev.bottom) < prev.height / 2;
    expect(sameShelf ? next.left > prev.left : next.top > prev.bottom, `${i}`).toBe(true);
  }
  await expect(page.locator('main h1')).toHaveText('Galerie');
});

test('an album with nothing at all is not on the shelf', async ({ page }) => {
  await open(page, '/lab/police/');
  const empty = labShelf.find((a) => a.id === LAB_EMPTY)!;
  expect(empty.fotky).toHaveLength(0);
  expect(empty.externi).toBeUndefined();
  const covers = await coversOf(page);
  expect(covers.map((c) => c.href)).toEqual(
    onTheShelf(labShelf).map((a) => (a.fotky.length > 0 ? routes.album(a.id) : a.externi)),
  );
  expect(covers.some((c) => c.text.startsWith(empty.nazev))).toBe(false);
  await expect(page.locator('main')).not.toContainText(empty.nazev);
});

test('one shelf for each row of albums, two on a phone, every album standing on one', async ({
  page,
}) => {
  await open(page, '/lab/police/');
  const covers = await coversOf(page);
  const boards = await boardsOf(page);
  const n = onTheShelf(labShelf).length;
  expect(covers).toHaveLength(n);
  const phone = (page.viewportSize()?.width ?? 0) < 600;
  const shelfOf = (c: (typeof covers)[number]) =>
    boards.findIndex((b) => c.top >= b.top && c.bottom <= b.bottom);
  const on = boards.map((_, i) => covers.filter((c) => shelfOf(c) === i));
  expect(
    covers.every((c) => shelfOf(c) >= 0),
    'every cover lies on a board',
  ).toBe(true);
  const perShelf = Math.max(...on.map((row) => row.length));
  if (phone) expect(perShelf, 'two albums on a shelf on a phone').toBe(2);
  else expect(perShelf).toBeGreaterThanOrEqual(3);
  expect(boards, 'a shelf for each row, none empty').toHaveLength(Math.ceil(n / perShelf));
  on.forEach((row, i) => {
    expect(row.length, `shelf ${i}`).toBeGreaterThan(0);
    if (i < on.length - 1) expect(row.length, `shelf ${i} is full`).toBe(perShelf);
    // they stand on the shelf: their feet on one line, near its bottom
    for (const c of row) {
      expect(Math.abs(c.bottom - row[0]!.bottom), `shelf ${i}`).toBeLessThanOrEqual(4);
      expect(boards[i]!.bottom - c.bottom, `shelf ${i}`).toBeLessThan(c.top - boards[i]!.top + 1);
    }
  });
  for (const { classes } of boards) {
    expect(classes).toMatch(/\bm-cardboard\b/);
    expect(classes).toMatch(/\bedge-straight\b/);
    expect(classes).toMatch(/\blift-3\b/);
  }
  for (const c of covers) {
    expect(c.classes).toMatch(/\bm-paper\b/);
    expect(c.classes).toMatch(/\blift-4\b/);
    expect(c.classes).toMatch(/\bstatic\b/);
    expect(c.classes).toMatch(/\bcast-1\b/);
    // an album stands taller than it is wide, as its pages do
    expect(c.height / c.width).toBeGreaterThan(1.2);
  }
});

test('the words on a cover read by day and by night', async ({ page }) => {
  await open(page, '/lab/police/');
  for (const lighting of ['day', 'night']) {
    const ratios = await page.evaluate((lighting) => {
      document.documentElement.dataset.lighting = lighting;
      const lum = (css: string) => {
        const [r, g, b] = css
          .match(/[\d.]+/g)!
          .slice(0, 3)
          .map((v) => {
            const c = Number(v) / 255;
            return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
          });
        return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
      };
      const ratio = (a: string, b: string) => {
        const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
        return (x! + 0.05) / (y! + 0.05);
      };
      // the two papers a cover is made of, as this lighting paints them
      const tone = (name: string) => {
        const probe = document.createElement('i');
        probe.style.backgroundColor = `var(--paper-${name})`;
        document.body.append(probe);
        const css = getComputedStyle(probe).backgroundColor;
        probe.remove();
        return css;
      };
      const papers = { deep: tone('deep'), wine: tone('wine') };
      const words = [...document.querySelectorAll('.shelf__cover')].flatMap((cover) => {
        const paper = getComputedStyle(
          cover.querySelector(':scope > .m__lift > .m__paper')!,
        ).backgroundColor;
        return [...cover.querySelectorAll('h2 a, .shelf__count')].map((el) => ({
          paper,
          ratio: ratio(getComputedStyle(el).color, paper),
        }));
      });
      return { papers, words };
    }, lighting);
    expect(ratios.words.length).toBeGreaterThan(10);
    // both papers are on the shelf, and nothing else carries words there
    expect(new Set(ratios.words.map((w) => w.paper))).toEqual(
      new Set([ratios.papers.deep, ratios.papers.wine]),
    );
    for (const { paper, ratio } of ratios.words)
      expect(ratio, `${lighting} on ${paper}`).toBeGreaterThanOrEqual(4.5);
  }
});

test('focus is visible on the title of a cover, not cut by its paper', async ({ page }) => {
  // on a phone too: a keyboard can be paired with one, and there two covers share a shelf
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, routes.gallery);
  const first = page.locator('.shelf__album h2 a').first();
  await first.scrollIntoViewIfNeeded();
  // the ring's colour where the link is: the light ring of dark paper (base.css, .on-dark)
  const ring = await first.evaluate((a) => {
    const probe = document.createElement('i');
    probe.style.color = 'var(--color-focus-ring)';
    a.closest('.shelf__body')!.append(probe);
    const rgb = getComputedStyle(probe).color.match(/\d+/g)!.map(Number);
    probe.remove();
    return { rgb };
  });
  // a strip just outside the link's left side and one just over its top, where the cut is
  // nearest: the ring of a link lies there (base.css), and no letter does
  const stripsOf = (b: { x: number; y: number; width: number; height: number }) => [
    { x: b.x - 10, y: b.y + b.height / 2 - 10, width: 9, height: 20 },
    { x: b.x + b.width / 2 - 20, y: b.y - 10, width: 40, height: 9 },
  ];
  const ringPixels = async () => {
    const counts = [];
    // where the link is now: the page may still be scrolling to it
    for (const clip of stripsOf((await first.boundingBox())!)) {
      const { data, info } = await sharp(await page.screenshot({ clip }))
        .raw()
        .toBuffer({ resolveWithObject: true });
      let n = 0;
      for (let i = 0; i < data.length; i += info.channels) {
        const d = Math.hypot(
          data[i]! - ring.rgb[0]!,
          data[i + 1]! - ring.rgb[1]!,
          data[i + 2]! - ring.rgb[2]!,
        );
        if (d < 40) n++;
      }
      counts.push(n);
    }
    return Math.min(...counts);
  };
  expect(await ringPixels(), 'no ring before the focus').toBe(0);

  for (let i = 0; i < 80; i++) {
    await page.keyboard.press('Tab');
    if (await page.evaluate(() => document.activeElement?.matches('.shelf__album h2 a'))) break;
  }
  expect(
    await page.evaluate(
      () => document.activeElement === document.querySelector('.shelf__album h2 a'),
    ),
    'Tab reaches the title of the first cover',
  ).toBe(true);
  await expect
    .poll(ringPixels, { message: 'the ring shows on both sides, not cut off by the cover' })
    .toBeGreaterThan(20);
});

/**
 * A print on every cover (plan 5B, Task 1): the album's first photo as a square instax without a
 * caption, glued on, or a drawing where the album has no photos of its own. It lies still on its
 * cover and leads nowhere: the title does. First on the real albums as the lab build shows them
 * (drafts are photos there), then on the lab's.
 */
const printsOf = (page: Page) =>
  page.locator('.shelf__album').evaluateAll((albums) =>
    albums.map((album) => {
      const box = (el: Element) => {
        const r = el.getBoundingClientRect();
        return { top: r.top, bottom: r.bottom, left: r.left, right: r.right };
      };
      /** where the letters of the title are: not the heading's whole line, nor the words only a
          screen reader gets (.visually-hidden), which lie wherever they are put */
      const title = () => {
        const lines = [...album.querySelector('h2 > a')!.childNodes]
          .filter((node) => node.nodeType === Node.TEXT_NODE)
          .flatMap((node) => {
            const range = document.createRange();
            range.selectNodeContents(node);
            return [...range.getClientRects()];
          });
        return {
          top: Math.min(...lines.map((r) => r.top)),
          bottom: Math.max(...lines.map((r) => r.bottom)),
        };
      };
      /** the width `sizes` tells the browser the picture shows at, at this viewport */
      const sizesPx = (sizes: string | null) => {
        if (!sizes) return null;
        for (const entry of ((depth = 0) =>
          [...sizes]
            .reduce<string[]>(
              (parts, ch) => {
                depth += ch === '(' ? 1 : ch === ')' ? -1 : 0;
                if (ch === ',' && depth === 0) parts.push('');
                else parts[parts.length - 1] += ch;
                return parts;
              },
              [''],
            )
            .map((e) => e.trim()))()) {
          const media = entry.match(/^\(.*?\)(?=\s)/)?.[0];
          if (media && !matchMedia(media).matches) continue;
          const probe = document.createElement('div');
          probe.style.cssText = `position: absolute; inline-size: ${entry.slice(media?.length ?? 0)}`;
          document.body.append(probe);
          const width = probe.getBoundingClientRect().width;
          probe.remove();
          return width;
        }
        return null;
      };
      const prints = [...album.querySelectorAll('.m-instax')];
      const print = prints[0];
      const img = print?.querySelector('img');
      return {
        prints: prints.length,
        classes: print?.className ?? '',
        links: print ? print.querySelectorAll('a').length + (print.closest('a') ? 1 : 0) : 0,
        caption: Boolean(print?.querySelector('figcaption')),
        src: img ? img.getAttribute('src') : null,
        widths: (img?.getAttribute('srcset') ?? '')
          .split(',')
          .filter(Boolean)
          .map((candidate) => candidate.trim().split(/\s+/)[1]),
        sizes: sizesPx(img?.getAttribute('sizes') ?? null),
        shown: (print?.querySelector('.m__photo') as HTMLElement | null)?.offsetWidth ?? 0,
        drawing: Boolean(print?.querySelector('svg.drawing')),
        print: print ? box(print.querySelector('.m__frame')!) : null,
        printWidth: (print as HTMLElement | undefined)?.offsetWidth ?? 0,
        coverWidth: (album.querySelector('.shelf__cover') as HTMLElement).offsetWidth,
        body: box(album.querySelector('.shelf__body')!),
        title: title(),
        line: box(album.querySelector('.shelf__count')!),
      };
    }),
  );
const stemOf = (soubor: string) => soubor.replace(/^.*\//, '').replace(/\.[^.]*$/, '');

for (const [path, albumsOf] of [
  [routes.gallery, realAlbums],
  ['/lab/police/', () => labShelf],
] as const) {
  test(`every cover carries a print that lies still and leads nowhere: ${path}`, async ({
    page,
  }) => {
    await open(page, path);
    const expected = onTheShelf(albumsOf());
    const prints = await printsOf(page);
    expect(prints).toHaveLength(expected.length);
    prints.forEach((p, i) => {
      const album = expected[i]!;
      const name = album.id;
      expect(p.prints, `${name}: one print on a cover`).toBe(1);
      // glued on its cover: lift 5 on the cover's 4, static, never a link, no caption
      expect(p.classes, name).toMatch(/\blift-5\b/);
      expect(p.classes, name).toMatch(/\bcast-1\b/);
      expect(p.classes, name).toMatch(/\bstatic\b/);
      expect(p.classes, name).toMatch(/\bfastener-none\b/);
      expect(p.classes, name).not.toMatch(/\bis-link\b|\bm-instax--classic\b/);
      expect(p.links, `${name}: the print is no link`).toBe(0);
      expect(p.caption, `${name}: no caption`).toBe(false);
      // the first photo of the album, or a drawing where it has none
      const first = album.fotky[0];
      if (first) {
        expect(p.drawing, name).toBe(false);
        expect(p.src, name).toMatch(new RegExp(`/${stemOf(first.soubor)}\\.`));
        // small pictures for a small print, and `sizes` close to the width it really shows at,
        // so a phone fetches no picture made for a desktop
        expect(p.widths, name).toEqual(['160w', '320w', '480w']);
        const off = p.sizes! / p.shown;
        expect(off, `${name}: sizes ${p.sizes} for ${p.shown} px`).toBeGreaterThan(0.8);
        expect(off, `${name}: sizes ${p.sizes} for ${p.shown} px`).toBeLessThan(1.25);
      } else {
        expect(p.drawing, name).toBe(true);
        expect(p.src, name).toBeNull();
      }
      // in the middle of the cover, about three fifths of it, between the title and the count
      const share = p.printWidth / p.coverWidth;
      expect(share, `${name}: ${share}`).toBeGreaterThan(0.5);
      expect(share, `${name}: ${share}`).toBeLessThan(0.7);
      expect(p.print!.top, `${name}: under its title`).toBeGreaterThanOrEqual(p.title.bottom);
      expect(p.print!.bottom, `${name}: over its count`).toBeLessThanOrEqual(p.line.top);
      expect(p.print!.left, name).toBeGreaterThan(p.body.left);
      expect(p.print!.right, name).toBeLessThan(p.body.right);
    });
    // a draft on a cover is said once, over the shelf, where its red reads on the sheet
    const drafts = expected.filter((a) => a.fotky[0]?.draft).length;
    await expect(page.locator('main .draft-note')).toHaveCount(drafts > 0 ? 1 : 0);
    await expect(page.locator('.shelf__album .draft-note')).toHaveCount(0);
  });

  test(`a print on a cover adds no hardware: ${path}`, async ({ page }) => {
    await open(page, path);
    await expect(page.locator('.shelf__album')).not.toHaveCount(0);
    await expect(page.locator('.shelf .m__fastener')).toHaveCount(0);
  });
}

test('a cover asks for the width it shows at with three albums on a shelf (640 and 900 px)', async ({
  page,
}, testInfo) => {
  // one project is enough: `sizes` reads the viewport, not the engine
  test.skip(
    testInfo.project.name !== 'mobile-390',
    'one project is enough: sizes reads the viewport',
  );
  for (const width of [640, 900]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of [routes.gallery, '/lab/police/']) {
      await open(page, path);
      const prints = (await printsOf(page)).filter((p) => p.sizes !== null);
      expect(prints.length, path).toBeGreaterThan(0);
      for (const p of prints) {
        const off = p.sizes! / p.shown;
        expect(off, `${width} ${path}: sizes ${p.sizes} for ${p.shown} px`).toBeGreaterThan(0.8);
        expect(off, `${width} ${path}: sizes ${p.sizes} for ${p.shown} px`).toBeLessThan(1.25);
      }
    }
  }
});

test('on a phone a title fits its cover beside the print, which covers none of it', async ({
  page,
}) => {
  // two covers on a shelf leave a title a hundred pixels: "Víkendovka 2025" breaks between its
  // words, never inside one, and the print, the count and the cover make room for it
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of [routes.gallery, '/lab/police/']) {
    await open(page, path);
    const covers = await page.locator('.shelf__album').evaluateAll((albums) =>
      albums.map((album) => {
        const words = [...album.querySelector('h2 > a')!.childNodes]
          .filter((node) => node.nodeType === Node.TEXT_NODE)
          .flatMap((node) =>
            [...node.textContent!.matchAll(/\S+/g)].map((word) => {
              const range = document.createRange();
              range.setStart(node, word.index);
              range.setEnd(node, word.index + word[0].length);
              const lines = new Set([...range.getClientRects()].map((r) => Math.round(r.top)));
              return { word: word[0], lines: lines.size };
            }),
          );
        return { words };
      }),
    );
    for (const { words } of covers) {
      for (const { word, lines } of words) expect(lines, `${path}: ${word}`).toBe(1);
    }
    const prints = await printsOf(page);
    for (const p of prints) {
      expect(p.print!.top, path).toBeGreaterThanOrEqual(p.title.bottom);
      expect(p.print!.bottom, path).toBeLessThanOrEqual(p.line.top);
      expect(p.line.bottom, `${path}: the count on its cover`).toBeLessThanOrEqual(p.body.bottom);
    }
  }
});

/**
 * The files of an album (owner, 2026-12-18): every photo a small print with the name of its file
 * and an arrow that downloads it, under two tabs and no more, Soubory and Kino. On the real album
 * as the lab build shows it, its drafts included.
 */
const LONG = labAlbums[0];
const REAL = 'tabor-2026';
const realPhotos = () =>
  realAlbums()
    .find((a) => a.id === REAL)!
    .fotky.map((foto) => ({ ...foto, id: photoId(foto) }));

test('the tabs over an album: Soubory is current, Kino is the only other way', async ({ page }) => {
  await open(page, routes.album(REAL));
  const tabs = page.locator('main .mode-tabs a');
  await expect(tabs).toHaveText(['Soubory', 'Kino']);
  await expect(tabs.nth(0)).toHaveAttribute('href', routes.album(REAL));
  await expect(tabs.nth(0)).toHaveAttribute('aria-current', 'page');
  await expect(tabs.nth(1)).toHaveAttribute('href', routes.show(REAL));
  expect(await tabs.nth(1).getAttribute('aria-current')).toBeNull();
  // the current one is told by more than a colour, as on the board's filter
  const weights = await tabs.evaluateAll((links) =>
    links.map((a) => Number(getComputedStyle(a.querySelector('.paper-tag__text')!).fontWeight)),
  );
  expect(weights[0]).toBeGreaterThan(weights[1]!);
  // over the files, on the big sheet
  const tabsBox = (await page.locator('main .mode-tabs').boundingBox())!;
  const filesBox = (await page.locator('main .files').boundingBox())!;
  expect(tabsBox.y + tabsBox.height).toBeLessThan(filesBox.y);
});

test("the files: every photo once, in the album's order, each to open and to download", async ({
  page,
}) => {
  const album = realAlbums().find((a) => a.id === REAL)!;
  const photos = realPhotos();
  await open(page, routes.album(REAL));
  const files = await page.locator('main .files__file').evaluateAll((items) =>
    items.map((li) => {
      const open = li.querySelector<HTMLAnchorElement>('.m__link')!;
      const get = li.querySelector<HTMLAnchorElement>('.files__get')!;
      const box = get.getBoundingClientRect();
      return {
        open: open.getAttribute('href'),
        alt: li.querySelector('img')!.getAttribute('alt'),
        name: li.querySelector('.files__title')!.textContent!.trim(),
        size: li
          .querySelector('.files__size')!
          .textContent!.replace(/\u00a0/g, ' ')
          .trim(),
        get: get.getAttribute('href'),
        download: get.getAttribute('download'),
        label: get.getAttribute('aria-label'),
        target: Math.min(box.width, box.height),
        fasteners: li.querySelectorAll('.m__fastener').length,
      };
    }),
  );
  expect(files.map((f) => f.open)).toEqual(photos.map((p) => routes.photo(REAL, p.id)));
  expect(files.map((f) => f.alt)).toEqual(photos.map((p) => p.alt));
  for (const [i, file] of files.entries()) {
    const name = photos[i]!.soubor.replace(/^.*\//, '').replace(/\.[^.]*$/, '') + '.jpg';
    expect(file.name).toBe(name);
    expect(file.download).toBe(name);
    expect(file.label).toContain(name);
    expect(file.size).toMatch(/^\d+ × \d+$/);
    expect(file.get, name).toMatch(/\.jpe?g$/);
    expect(file.target, `${name}: a target of 44 px`).toBeGreaterThanOrEqual(44);
    expect(file.fasteners).toBe(0);
    // the file is there, and it is a JPEG
    const response = await page.request.get(file.get!);
    expect(response.status(), file.get!).toBe(200);
    expect(response.headers()['content-type']).toContain('image/jpeg');
  }
  // the whole album on Rajče, once, leaving the site
  const rajce = page.locator('main .files a[rel="noopener"]');
  await expect(rajce).toHaveCount(1);
  await expect(rajce).toHaveAttribute('href', album.externi!);
  // a draft among the photos is said once
  await expect(page.locator('main .draft-note')).toHaveCount(1);
});

test('a file opens on its own page, which downloads it too and leads back', async ({ page }) => {
  const [first] = realPhotos();
  await open(page, routes.album(REAL));
  await page.locator('main .files__file .m__link').first().click();
  await page.waitForURL(`**${routes.photo(REAL, first!.id)}`);
  const get = page.locator('main .photo-download');
  await expect(get).toHaveAttribute('download', /\.jpg$/);
  expect((await page.request.get((await get.getAttribute('href'))!)).status()).toBe(200);
  await page.locator('main .photo-back').click();
  await page.waitForURL(`**${routes.album(REAL)}`);
  await expect(page.locator('main .files')).toHaveCount(1);
});

test('the files fit two in a row on a phone and nothing is cut', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, routes.album(REAL));
  const boxes = await page
    .locator('main .files__file')
    .evaluateAll((items) => items.map((li) => li.getBoundingClientRect().toJSON() as DOMRect));
  expect(boxes.length).toBeGreaterThanOrEqual(2);
  expect(Math.abs(boxes[0]!.bottom - boxes[1]!.bottom)).toBeLessThan(2);
  for (const box of boxes) {
    expect(box.left).toBeGreaterThanOrEqual(0);
    expect(box.right).toBeLessThanOrEqual(390);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

/**
 * The cinema (plan 5C, Task 1): a hall of paper, a cream screen between two wine curtains and a
 * row of deep seats under it, and on the screen the photos of the album as one row that scrolls
 * sideways, so without a script every photo can still be seen. First on the lab's album of 48
 * photos (lab/kino), then on the real album as the lab build shows it, its drafts included.
 */
const CINEMA_LAB = '/lab/kino/';
const realCinema = () => routes.mode(REAL, 'kino');
const PHONE = 40 * 16;

type Box = {
  left: number;
  right: number;
  top: number;
  bottom: number;
  width: number;
  height: number;
};
/** how far two boxes lie over each other: the smaller side of what they share, 0 when apart */
const overlap = (a: Box, b: Box) =>
  Math.max(
    0,
    Math.min(
      Math.min(a.right, b.right) - Math.max(a.left, b.left),
      Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top),
    ),
  );

const hallOf = (page: Page) =>
  page.evaluate(() => {
    const box = (el: Element) => {
      const r = el.getBoundingClientRect();
      return {
        left: r.left,
        right: r.right,
        top: r.top,
        bottom: r.bottom,
        width: r.width,
        height: r.height,
      };
    };
    const sheet = document.querySelector('main .sheet')!;
    const css = getComputedStyle(sheet);
    const page = box(sheet);
    return {
      screen: box(document.querySelector('main .cinema__screen')!),
      reel: box(document.querySelector('main .cinema__reel')!),
      left: [...document.querySelectorAll('main .cinema__curtain--left')].map(box),
      right: [...document.querySelectorAll('main .cinema__curtain--right')].map(box),
      seats: [...document.querySelectorAll('main .cinema__seat')].map(box),
      column: {
        left: page.left + parseFloat(css.paddingLeft),
        right: page.right - parseFloat(css.paddingRight),
      },
      width: document.documentElement.clientWidth,
      window: innerHeight,
      stop: parseFloat(getComputedStyle(document.documentElement).scrollPaddingBlockStart),
    };
  });

test.describe('the cinema without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('without JavaScript every photo of the cinema can be reached', async ({ page }) => {
    // the keyboard steps through all 48, one photo a press
    test.setTimeout(120_000);
    await open(page, CINEMA_LAB);
    const reel = page.locator('main .cinema__reel');
    await expect(reel).toHaveAttribute('tabindex', '0');
    await expect(reel).toHaveAccessibleName(/\S/);
    const ids = await reel
      .locator('li')
      .evaluateAll((items) => items.map((li) => (li as HTMLElement).dataset.photoId));
    expect(ids).toEqual(LONG.photos.map((p) => p.id));
    // the photo on the screen is the one whose middle is the middle of the row
    const shown = () =>
      reel.evaluate((ol) => {
        const r = ol.getBoundingClientRect();
        const middle = r.left + r.width / 2;
        const on = [...ol.children].find((li) => {
          const b = li.getBoundingClientRect();
          return Math.abs(b.left + b.width / 2 - middle) < 1;
        });
        return (on as HTMLElement | undefined)?.dataset.photoId ?? null;
      });
    await reel.focus();
    for (const [i, id] of ids.entries()) {
      if (i > 0) await page.keyboard.press('ArrowRight');
      await expect.poll(shown, { message: `photo ${i + 1} comes to the screen` }).toBe(id);
    }
    // the last one has come, whole on the screen, and nothing lies over it
    const last = reel.locator('li').last().locator('img');
    await expect
      .poll(() => last.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0))
      .toBe(true);
    const s = await last.evaluate((img) => {
      const box = (r: DOMRect) => ({ left: r.left, right: r.right, top: r.top, bottom: r.bottom });
      const i = img.getBoundingClientRect();
      const hit = document.elementFromPoint(i.left + i.width / 2, i.top + i.height / 2);
      return {
        img: box(i),
        reel: box(img.closest('ol')!.getBoundingClientRect()),
        width: document.documentElement.clientWidth,
        window: innerHeight,
        hit: hit === img,
      };
    });
    expect(s.img.left).toBeGreaterThanOrEqual(s.reel.left - 0.5);
    expect(s.img.right).toBeLessThanOrEqual(s.reel.right + 0.5);
    expect(s.img.top).toBeGreaterThanOrEqual(s.reel.top - 0.5);
    expect(s.img.bottom).toBeLessThanOrEqual(s.reel.bottom + 0.5);
    expect(s.img.top, 'in the window').toBeGreaterThanOrEqual(-0.5);
    expect(s.img.left, 'in the window').toBeGreaterThanOrEqual(-0.5);
    expect(s.img.right, 'in the window').toBeLessThanOrEqual(s.width + 0.5);
    expect(s.img.bottom, 'in the window').toBeLessThanOrEqual(s.window + 0.5);
    expect(s.hit, 'nothing over the photo').toBe(true);
  });
});

test('no curtain covers the screen while nothing plays', async ({ page }) => {
  for (const path of [CINEMA_LAB, realCinema()]) {
    await open(page, path);
    const s = await hallOf(page);
    expect(s.left, path).toHaveLength(1);
    expect(s.right, path).toHaveLength(1);
    const [left, right] = [s.left[0]!, s.right[0]!];
    for (const [side, curtain] of [
      ['left', left],
      ['right', right],
    ] as const) {
      expect(overlap(curtain, s.screen), `${path}: the ${side} curtain`).toBeLessThanOrEqual(2);
      // a curtain drawn back hangs down the screen's side
      expect(curtain.height, `${path}: the ${side} curtain`).toBeGreaterThanOrEqual(
        s.screen.height - 1,
      );
    }
    // drawn back to the screen's edges, one on each side
    expect(Math.abs(left.right - s.screen.left), path).toBeLessThanOrEqual(2);
    expect(Math.abs(right.left - s.screen.right), path).toBeLessThanOrEqual(2);
    // nor does anything else of the hall lie on the photos
    for (const seat of s.seats) expect(overlap(seat, s.reel), path).toBe(0);
    const middle = await page.locator('main .cinema__reel').evaluate((ol) => {
      ol.scrollIntoView({ block: 'center' });
      const r = ol.getBoundingClientRect();
      return (
        document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('ol') === ol
      );
    });
    expect(middle, `${path}: the middle of the screen is the row of photos`).toBe(true);
  }
});

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 1440, height: 560 },
  { width: 390, height: 844 },
]) {
  test(`the screen is 16 : 9 and fits under the bar at ${viewport.width} × ${viewport.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await open(page, CINEMA_LAB);
    const s = await hallOf(page);
    expect(s.screen.width / s.screen.height).toBeCloseTo(16 / 9, 2);
    // the whole screen fits the window under the bar and the stop of a jump
    expect(s.screen.height).toBeLessThanOrEqual(s.window - s.stop + 0.5);
    if (viewport.width <= PHONE) {
      // on a phone the screen runs across the whole big sheet
      expect(s.screen.left).toBeLessThanOrEqual(0.5);
      expect(s.screen.right).toBeGreaterThanOrEqual(s.width - 0.5);
    } else {
      // across the column, or less where the window is too short for that, in its middle
      expect(s.screen.left).toBeGreaterThanOrEqual(s.column.left - 0.5);
      expect(s.screen.right).toBeLessThanOrEqual(s.column.right + 0.5);
      const room = s.column.right - s.column.left;
      if (s.screen.width < room - 1) {
        expect(s.screen.height).toBeGreaterThan(s.window - s.stop - 3 * 16);
        expect(
          Math.abs(s.screen.left - s.column.left - (s.column.right - s.screen.right)),
        ).toBeLessThanOrEqual(1);
      }
    }
    // the seats lie under the screen, inside the page
    expect(s.seats.length).toBeGreaterThan(3);
    for (const seat of s.seats) {
      expect(seat.top).toBeGreaterThanOrEqual(s.screen.bottom);
      expect(seat.left).toBeGreaterThanOrEqual(0);
      expect(seat.right).toBeLessThanOrEqual(s.width);
    }
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, 'no sideways scroll of the page').toBeLessThanOrEqual(0);
  });
}

test('a photo on the screen keeps its shape', async ({ page }) => {
  for (const path of [CINEMA_LAB, realCinema()]) {
    await open(page, path);
    await loadAll(page);
    const photos = await page.locator('main .cinema__reel li').evaluateAll((items) =>
      items.map((li) => {
        const img = li.querySelector('img')!;
        const r = img.getBoundingClientRect();
        const b = li.getBoundingClientRect();
        return {
          id: (li as HTMLElement).dataset.photoId,
          shown: r.width / r.height,
          own: img.naturalWidth / img.naturalHeight,
          fit: getComputedStyle(img).objectFit,
          filter: getComputedStyle(img).filter,
          width: r.width / b.width,
          height: r.height / b.height,
        };
      }),
    );
    if (path === CINEMA_LAB) {
      expect(
        photos.some((p) => p.own < 1),
        'standing photos',
      ).toBe(true);
      expect(
        photos.some((p) => p.own > 16 / 9 - 0.01),
        'photos as wide as the screen',
      ).toBe(true);
    }
    for (const p of photos) {
      const name = `${path}: ${p.id}`;
      // nothing cut or squeezed, nothing tinted
      expect(Math.abs(p.shown / p.own - 1), `${name}: ${p.shown} for ${p.own}`).toBeLessThanOrEqual(
        0.02,
      );
      expect(p.fit, name).toBe('contain');
      expect(p.filter, name).toBe('none');
      // whole on the screen, as big as the screen lets it be
      expect(Math.max(p.width, p.height), name).toBeLessThanOrEqual(1.005);
      expect(Math.max(p.width, p.height), name).toBeGreaterThan(0.99);
    }
  }
});

test('only the first photo of the cinema loads at once', async ({ page }) => {
  // 48 photos: opening the cinema fetches the first one, the others as they come to the screen
  const fetched = new Set<string>();
  page.on('response', (res) => {
    if (res.request().resourceType() === 'image') fetched.add(new URL(res.url()).pathname);
  });
  await open(page, CINEMA_LAB);
  const pictures = await page.locator('main .cinema__reel img').evaluateAll((imgs) =>
    imgs.map((img) => {
      const sources = [img, ...(img.closest('picture')?.querySelectorAll('source') ?? [])];
      return {
        loading: img.getAttribute('loading'),
        sizes: img.getAttribute('sizes'),
        ratio: Number(img.getAttribute('width')) / Number(img.getAttribute('height')),
        files: sources.flatMap((el) =>
          (el.getAttribute('srcset') ?? '')
            .split(',')
            .filter(Boolean)
            .map((c) => new URL(c.trim().split(/\s+/)[0]!, location.href).pathname),
        ),
      };
    }),
  );
  expect(pictures).toHaveLength(LONG.photos.length);
  await expect(page.locator('main .cinema img[loading="eager"]')).toHaveCount(1);
  expect(pictures[0]!.loading).toBe('eager');
  for (const [i, p] of pictures.entries()) {
    if (i > 0) expect(p.loading, `photo ${i + 1}`).toBe('lazy');
  }
  // of all the photos of the album, one has come. Counted by photo, not by file: under the
  // emulation of a phone Chrome first lays the page out 980 px wide and may fetch the first photo
  // in two sizes (the quick viewer's too)
  const photo = (file: string) => file.replace(/_[^_/.]+\.\w+$/, '');
  const came = new Set(
    pictures
      .flatMap((p) => p.files)
      .filter((file) => fetched.has(file))
      .map(photo),
  );
  expect([...came], 'photos of the album fetched at once').toEqual([photo(pictures[0]!.files[0]!)]);
  // `sizes` is the width a photo takes when the hall fills the screen: the whole width of the
  // window, or less for a photo narrower than the window, which the height holds back
  const window = page.viewportSize()!;
  for (const [i, p] of pictures.entries()) {
    const said = (await sizesInPx(page, p.sizes!))!;
    const projected = Math.min(window.width, window.height * p.ratio);
    expect(said / projected, `photo ${i + 1}: sizes ${said} for ${projected} px`).toBeGreaterThan(
      0.99,
    );
    expect(said / projected, `photo ${i + 1}: sizes ${said} for ${projected} px`).toBeLessThan(
      1.01,
    );
  }
});

test('the tabs over the cinema: Kino is current', async ({ page }) => {
  const album = realAlbums().find((a) => a.id === REAL)!;
  await open(page, realCinema());
  await expect(page.locator('main h1')).toHaveText(album.nazev);
  const tabs = page.locator('main .mode-tabs a');
  await expect(tabs).toHaveText(['Soubory', 'Kino']);
  await expect(tabs.nth(1)).toHaveAttribute('href', routes.show(REAL));
  const current = await tabs.evaluateAll((links) =>
    links.map((a) => a.getAttribute('aria-current')),
  );
  expect(current).toEqual([null, 'page']);
  // under the heading, over the hall
  const tabsBox = (await page.locator('main .mode-tabs').boundingBox())!;
  const hall = (await page.locator('main .cinema').boundingBox())!;
  expect(tabsBox.y + tabsBox.height).toBeLessThan(hall.y);
  // a draft among the photos is said once, over the hall
  await expect(page.locator('main .draft-note')).toHaveCount(1);
  // and the album leads here
  await open(page, routes.album(REAL));
  await page.locator('main .mode-tabs a').nth(1).click();
  await page.waitForURL(`**${routes.show(REAL)}`);
  await expect(page.locator('main .cinema__reel li')).toHaveCount(realPhotos().length);
});

/**
 * The projection (plan 5C, Task 2): Přehrát takes the hall to the whole screen, the lights go down,
 * the curtains open and the album plays from its first photo, five seconds each. The seconds are
 * the page's own clock, which stands still until a test moves it (stopClock); the curtains, the
 * lights and the fades are CSS, which that clock does not drive, so a look waits for them to settle.
 * On the lab's album of 48 photos (lab/kino).
 */
test.describe('the projection', () => {
  test.use({ fixedClock: false });

  const IDS = LONG.photos.map((p) => p.id);
  /** the curtains take 1.6 s to open and to close (plan 5C, decision 3) */
  // the curtains' way (--cinema-draw) and the title after it (--cinema-title)
  const CURTAINS = 3200;

  /** the hall of the lab's long album, its clock stopped, Přehrát in sight and the page scrolled */
  async function openHall(page: Page, at?: Date) {
    await stopClock(page, at);
    await open(page, CINEMA_LAB);
    await page.evaluate(() => window.scrollTo({ top: 150, behavior: 'instant' }));
    const play = page.locator('main .cinema__play');
    await expect(play).toBeVisible();
    await play.scrollIntoViewIfNeeded();
    expect(await page.evaluate(() => scrollY), 'the page is scrolled down').toBeGreaterThan(0);
    return play;
  }

  const hall = (page: Page) => page.locator('main .cinema');

  /** what is on the screen and round it: the photo is the one the middle of the screen shows */
  const look = (page: Page) =>
    page.evaluate(() => {
      const box = (el: Element) => {
        const r = el.getBoundingClientRect();
        return {
          left: r.left,
          right: r.right,
          top: r.top,
          bottom: r.bottom,
          width: r.width,
          height: r.height,
        };
      };
      const cinema = document.querySelector<HTMLElement>('main .cinema')!;
      const reel = cinema.querySelector('.cinema__reel')!;
      const r = reel.getBoundingClientRect();
      // the photo on the screen is the top one of the row at its middle, the curtains in front of
      // it or not (they are CSS, on the real clock); `seen` says nothing lies over it
      const under = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      const li = under.map((el) => el.closest<HTMLElement>('.cinema__reel li')).find(Boolean);
      // the frame of the projected photo: inside it the picture comes slowly nearer (ADR 0046)
      const img = li?.querySelector('.cinema__frame');
      return {
        phase: cinema.dataset.show,
        full: document.fullscreenElement === cinema,
        position: getComputedStyle(cinema).position,
        hall: box(cinema),
        reel: box(reel),
        curtains: [...cinema.querySelectorAll('.cinema__curtain')].map(box),
        shown: li?.dataset.photoId ?? null,
        seen: !!li && li.contains(under[0] ?? null),
        photo: img ? box(img) : null,
        window: { width: document.documentElement.clientWidth, height: innerHeight },
        scrollY,
      };
    });

  /** the photo on the screen, by its id */
  const onScreen = async (page: Page) => (await look(page)).shown;

  /** the photo the row shows while nothing plays: the one in the middle of the row */
  const inRow = (page: Page) =>
    page.locator('main .cinema__reel').evaluate((ol) => {
      const r = ol.getBoundingClientRect();
      const middle = r.left + r.width / 2;
      const on = [...ol.children].find((li) => {
        const b = li.getBoundingClientRect();
        return Math.abs(b.left + b.width / 2 - middle) < 1;
      });
      return (on as HTMLElement | undefined)?.dataset.photoId ?? null;
    });

  /** how light the hall is above the screen, 0 to 1: the paper of the hall, or the dark */
  async function lightAboveScreen(page: Page) {
    const s = await look(page);
    const y = Math.max(2, s.reel.top / 2);
    const png = await page.screenshot({
      clip: { x: s.window.width / 2 - 20, y: y - 2, width: 40, height: 4 },
    });
    const { data } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    return data.reduce((sum, v) => sum + v, 0) / data.length / 255;
  }

  /** how much of the controls shows, 0 to 1 */
  const controlsShown = (page: Page) =>
    page
      .locator('main .cinema__controls')
      .evaluate((el: HTMLElement) => (el.hidden ? 0 : +getComputedStyle(el).opacity));

  /** a move of the mouse, as a hand moves it: from one point of the hall to another */
  async function reveal(page: Page) {
    const { width, height } = page.viewportSize()!;
    await page.mouse.move(width / 2, height / 3);
    await page.mouse.move(width / 2 + 30, height / 3 + 10);
    await expect.poll(() => controlsShown(page)).toBe(1);
  }

  /**
   * what moves in the hall, its controls aside (a control under the mouse answers it as any
   * button does): the curtains, the lights and the photos. A @keyframes animation is an error
   */
  const hallMoving = async (page: Page) => {
    const { props, keyframes } = await page.evaluate(() => {
      const all = document
        .querySelector('main .cinema')!
        .getAnimations({ subtree: true })
        .filter((a) => {
          const target = (a.effect as KeyframeEffect | null)?.target;
          return !target?.closest('.cinema__controls');
        });
      return {
        props: all.flatMap((a) => (a instanceof CSSTransition ? [a.transitionProperty] : [])),
        keyframes: all.filter((a) => !(a instanceof CSSTransition)).length,
      };
    });
    expect(keyframes, 'no @keyframes animation in the hall').toBe(0);
    return [...new Set(props)].sort();
  };

  const control = (page: Page, name: string) =>
    page.locator('main .cinema__controls').getByRole('button', { name, exact: true });

  /** the picture of the photo after the one on the screen has arrived (or failed): the tick waits for it */
  const nextPhotoLoaded = (page: Page) =>
    page.waitForFunction(() => {
      const items = [...document.querySelectorAll<HTMLElement>('main .cinema__reel li')];
      const at = items.findIndex((li) => li.dataset.shown === 'now');
      const img = items[(at + 1) % items.length]?.querySelector('img');
      return !!img && img.complete;
    });

  /** the files of one photo of the row asked for again under a new address, so a route can answer them */
  const askAgain = (page: Page, id: string) =>
    page.evaluate((photo) => {
      const li = document.querySelector(`main .cinema__reel li[data-photo-id="${photo}"]`)!;
      const again = (list: string) =>
        list
          .split(',')
          .map((c) => c.trim().replace(/^(\S+)/, '$1?held'))
          .join(', ');
      for (const source of li.querySelectorAll('source'))
        source.setAttribute('srcset', again(source.getAttribute('srcset') ?? ''));
      const img = li.querySelector('img')!;
      img.setAttribute('srcset', again(img.getAttribute('srcset') ?? ''));
      img.setAttribute('src', `${img.getAttribute('src')}?held`);
    }, id);

  test('the show waits for the next photo to arrive', async ({ page }) => {
    const play = await openHall(page);
    const held: (() => void)[] = [];
    await page.route(/[?]held/, (route) => {
      held.push(() => void route.continue());
    });
    await askAgain(page, IDS[1]!);
    await play.click();
    await page.clock.runFor(CURTAINS + 5100);
    expect(await onScreen(page), 'the next photo is not here: the show stays').toBe(IDS[0]);
    for (const release of held.splice(0)) release();
    await expect.poll(() => onScreen(page)).toBe(IDS[1]);
  });

  test('a photo that fails to load does not stop the show', async ({ page }) => {
    const play = await openHall(page);
    // the answer comes after the tick, so the show is waiting for it when it is a failure
    const failed: (() => void)[] = [];
    await page.route(/[?]held/, (route) => {
      failed.push(() => void route.fulfill({ status: 404, body: '' }));
    });
    await askAgain(page, IDS[1]!);
    await play.click();
    await page.clock.runFor(CURTAINS + 5100);
    expect(await onScreen(page)).toBe(IDS[0]);
    for (const fail of failed.splice(0)) fail();
    await expect.poll(() => onScreen(page)).toBe(IDS[1]);
    await nextPhotoLoaded(page);
    await page.clock.runFor(5000);
    expect(await onScreen(page)).toBe(IDS[2]);
  });

  test('a photo that never comes does not hold the show past ten seconds', async ({ page }) => {
    const play = await openHall(page);
    const held: (() => void)[] = [];
    await page.route(/[?]held/, (route) => {
      held.push(() => void route.abort());
    });
    await askAgain(page, IDS[1]!);
    await play.click();
    await page.clock.runFor(CURTAINS + 5100);
    expect(await onScreen(page)).toBe(IDS[0]);
    await page.clock.runFor(PHOTO_WAIT_MS - 200);
    expect(await onScreen(page)).toBe(IDS[0]);
    await page.clock.runFor(400);
    await expect.poll(() => onScreen(page)).toBe(IDS[1]);
    for (const release of held.splice(0)) release();
  });

  test('a photo that comes after the ceiling does not move the show again', async ({ page }) => {
    const play = await openHall(page);
    const held: (() => void)[] = [];
    await page.route(/[?]held/, (route) => {
      held.push(() => void route.continue());
    });
    await askAgain(page, IDS[1]!);
    await play.click();
    await page.clock.runFor(CURTAINS + 5100);
    await page.clock.runFor(PHOTO_WAIT_MS + 200);
    await expect.poll(() => onScreen(page)).toBe(IDS[1]);
    for (const release of held.splice(0)) release();
    await expect
      .poll(() =>
        page.evaluate(
          (id) =>
            document.querySelector<HTMLImageElement>(
              `main .cinema__reel li[data-photo-id="${id}"] img`,
            )!.complete,
          IDS[1]!,
        ),
      )
      .toBe(true);
    expect(await onScreen(page)).toBe(IDS[1]);
    await nextPhotoLoaded(page);
    await page.clock.runFor(5000);
    expect(await onScreen(page)).toBe(IDS[2]);
  });

  for (const way of ["the browser's Esc", 'pagehide', 'Odejít after a refused full screen'])
    test(`every way out gives the page back: ${way}`, async ({ page }) => {
      if (way.startsWith('Odejít'))
        await page.addInitScript(() => {
          Element.prototype.requestFullscreen = () => Promise.reject(new Error('refused'));
        });
      const play = await openHall(page);
      await play.click();
      if (!way.startsWith('Odejít'))
        await expect.poll(async () => (await look(page)).full, 'the full screen').toBe(true);
      await page.clock.runFor(CURTAINS);
      expect(
        await page.evaluate(() => document.querySelectorAll('[inert]').length),
      ).toBeGreaterThan(0);
      if (way === "the browser's Esc") await page.evaluate(() => document.exitFullscreen());
      else if (way === 'pagehide')
        await page.evaluate(() =>
          window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })),
        );
      else {
        await reveal(page);
        await control(page, 'Odejít').click();
        await page.clock.runFor(CURTAINS);
      }
      await expect
        .poll(() => page.evaluate(() => document.querySelectorAll('[inert]').length))
        .toBe(0);
    });

  test('at night the hall has the night paper of the big sheet', async ({ page }) => {
    const play = await openHall(page, new Date('2026-07-15T23:30:00+02:00'));
    await play.click();
    await page.clock.runFor(CURTAINS);
    const paper = (selector: string) =>
      page.evaluate((sel) => {
        const style = getComputedStyle(document.querySelector(sel)!);
        return `${style.backgroundColor}|${style.backgroundImage}`;
      }, selector);
    expect(await paper('main .cinema')).toEqual(await paper('body'));
  });

  test('play fills the screen, dims the lights and opens the curtains', async ({ page }) => {
    const play = await openHall(page);
    await expect(hall(page)).toHaveAttribute('data-show', 'idle');
    await play.click();
    await expect(hall(page)).toHaveAttribute('data-show', 'opening');
    // at once: the lights are down in 1.2 s of the real clock. On their way: the curtains by translate, the lights by opacity, the hand of the title round
    // once, and nothing else
    const moving = await hallMoving(page);
    expect(moving).toEqual(expect.arrayContaining(['opacity', 'rotate', 'translate']));
    for (const property of moving) expect(['opacity', 'rotate', 'translate']).toContain(property);
    await expect
      .poll(async () => (await look(page)).full, 'the hall is the full screen')
      .toBe(true);
    // meanwhile the screen says what is on
    await expect(page.locator('main .cinema__card--title')).toContainText(LONG.nazev);
    await expect(page.locator('main .cinema__card--title')).toHaveCSS('opacity', '1');
    await page.clock.runFor(CURTAINS);
    await expect(hall(page)).toHaveAttribute('data-show', 'playing');
    await settled(page, 'main .cinema');
    const s = await look(page);
    // the hall covers the window
    expect(s.hall.left).toBeCloseTo(0, 0);
    expect(s.hall.top).toBeCloseTo(0, 0);
    expect(s.hall.right).toBeCloseTo(s.window.width, 0);
    expect(s.hall.bottom).toBeCloseTo(s.window.height, 0);
    // the curtains are drawn back to the sides of the screen, none of them over it
    expect(s.curtains).toHaveLength(2);
    const [left, right] = [...s.curtains].sort((a, b) => a.left - b.left);
    expect(left!.right).toBeLessThanOrEqual(s.reel.left + 2);
    expect(right!.left).toBeGreaterThanOrEqual(s.reel.right - 2);
    // still there in the hall, at its edges
    expect(left!.right).toBeGreaterThan(0);
    expect(right!.left).toBeLessThan(s.window.width);
    // the lights are down: the hall above the screen is dark
    expect(await lightAboveScreen(page), 'the lights are down').toBeLessThan(0.3);
    // the first photo of the album is on the screen, nothing over it, whole, as big as the screen
    // lets it be
    expect(s.shown).toBe(IDS[0]);
    expect(s.seen).toBe(true);
    expect(s.photo!.left).toBeGreaterThanOrEqual(s.reel.left - 0.5);
    expect(s.photo!.right).toBeLessThanOrEqual(s.reel.right + 0.5);
    expect(s.photo!.top).toBeGreaterThanOrEqual(s.reel.top - 0.5);
    expect(s.photo!.bottom).toBeLessThanOrEqual(s.reel.bottom + 0.5);
    expect(
      Math.max(s.photo!.width / s.reel.width, s.photo!.height / s.reel.height),
    ).toBeGreaterThan(0.99);
    // the screen takes most of the window
    expect(s.reel.width * s.reel.height).toBeGreaterThan(0.6 * s.window.width * s.window.height);
    // the browser's own way out of the full screen (its Esc) ends the show at once, no curtains
    await page.evaluate(() => document.exitFullscreen());
    await expect(hall(page)).toHaveAttribute('data-show', 'idle');
    await expect(play).toBeFocused();
    await nextPhotoLoaded(page);
    await page.clock.runFor(10_000);
    await expect(hall(page)).toHaveAttribute('data-show', 'idle');
  });

  test('without fullscreen on an element the hall covers the window', async ({ page }) => {
    // an iPhone: no Fullscreen API on an element
    await page.addInitScript(() => {
      delete (Element.prototype as Partial<Element>).requestFullscreen;
    });
    const play = await openHall(page);
    const before = await page.evaluate(() => scrollY);
    await play.click();
    await page.clock.runFor(CURTAINS);
    await expect(hall(page)).toHaveAttribute('data-show', 'playing');
    const s = await look(page);
    expect(s.full).toBe(false);
    expect(s.position).toBe('fixed');
    expect(s.hall.left).toBeCloseTo(0, 0);
    expect(s.hall.top).toBeCloseTo(0, 0);
    expect(s.hall.right).toBeCloseTo(s.window.width, 0);
    expect(s.hall.bottom).toBeCloseTo(s.window.height, 0);
    // nothing of the page lies over it, not even the bar
    const covered = await page.evaluate(() =>
      [
        [2, 2],
        [innerWidth - 3, 2],
        [2, innerHeight - 3],
        [innerWidth - 3, innerHeight - 3],
        [innerWidth / 2, 30],
      ].every(([x, y]) => document.elementFromPoint(x!, y!)?.closest('.cinema') !== null),
    );
    expect(covered, 'the hall lies over everything').toBe(true);
    expect(s.shown).toBe(IDS[0]);
    // the page under it does not scroll. The hall has left it, so it may be shorter now and the
    // browser may have moved it up by that: what counts is that the wheel and the keys move nothing
    const under = await page.evaluate(() => scrollY);
    const { width, height } = page.viewportSize()!;
    await page.mouse.move(width / 2, height / 2);
    await page.mouse.wheel(0, 600);
    await page.keyboard.press('PageDown');
    await page.keyboard.press('End');
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => scrollY)).toBe(under);
    // leaving puts the page back where it was, and it scrolls again
    await reveal(page);
    await control(page, 'Odejít').click();
    await page.clock.runFor(CURTAINS);
    await expect(hall(page)).toHaveAttribute('data-show', 'idle');
    expect((await look(page)).position).not.toBe('fixed');
    expect(await page.evaluate(() => scrollY)).toBe(before);
    await expect(play).toBeFocused();
    // Esc closes it there too, the page again where it was
    await play.click();
    await page.clock.runFor(CURTAINS);
    await expect(hall(page)).toHaveAttribute('data-show', 'playing');
    await page.keyboard.press('Escape');
    // while the curtains close the controls are gone, and Tab takes the focus nowhere into them
    await expect(hall(page)).toHaveAttribute('data-show', 'closing');
    await page.keyboard.press('Tab');
    expect(
      await page.evaluate(() => !!document.activeElement?.closest('.cinema__controls')),
      'Tab while closing',
    ).toBe(false);
    await page.clock.runFor(CURTAINS);
    await expect(hall(page)).toHaveAttribute('data-show', 'idle');
    expect(await page.evaluate(() => scrollY)).toBe(before);
    await expect(play).toBeFocused();
    await page.mouse.wheel(0, 300);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before);
  });

  test('the show moves on every five seconds and the speed can change it', async ({ page }) => {
    const play = await openHall(page);
    await play.click();
    await page.clock.runFor(CURTAINS);
    await expect(hall(page)).toHaveAttribute('data-show', 'playing');
    expect(await onScreen(page)).toBe(IDS[0]);
    await nextPhotoLoaded(page);
    await page.clock.runFor(4900);
    expect(await onScreen(page)).toBe(IDS[0]);
    await page.clock.runFor(200);
    expect(await onScreen(page)).toBe(IDS[1]);
    await nextPhotoLoaded(page);
    await page.clock.runFor(5000);
    expect(await onScreen(page)).toBe(IDS[2]);
    // the desk: three seconds a photo, counted from the choice
    await reveal(page);
    await control(page, 'Rychlost').click();
    const desk = page.locator('#cinema-desk');
    await expect(desk).toBeVisible();
    await expect(desk.getByRole('radio', { name: /^5\s+s$/ })).toBeChecked();
    await desk.getByText(/^3\s+s$/).click();
    await expect(desk.getByRole('radio', { name: /^3\s+s$/ })).toBeChecked();
    expect(await onScreen(page), 'a choice of speed never changes the photo').toBe(IDS[2]);
    await nextPhotoLoaded(page);
    await page.clock.runFor(2900);
    expect(await onScreen(page)).toBe(IDS[2]);
    await page.clock.runFor(200);
    expect(await onScreen(page)).toBe(IDS[3]);
    await nextPhotoLoaded(page);
    await page.clock.runFor(3000);
    expect(await onScreen(page)).toBe(IDS[4]);
    // and twelve
    await desk.getByText(/^12\s+s$/).click();
    await nextPhotoLoaded(page);
    await page.clock.runFor(11_900);
    expect(await onScreen(page)).toBe(IDS[4]);
    await page.clock.runFor(200);
    expect(await onScreen(page)).toBe(IDS[5]);
    // one photo into the next: they cross-fade by opacity and the camera comes nearer, no more
    await nextPhotoLoaded(page);
    await page.clock.runFor(12_000);
    expect((await animatedProps(page, 'main .cinema__reel')).sort()).toEqual(['opacity', 'scale']);
    expect(await onScreen(page)).toBe(IDS[6]);
  });

  // owner, 2026-12-18: a real cinema, with rows of seats, people coming in and the projector's light
  // review 2026-12-21, R11: the phone has it too, under a photo as wide as the window
  test('the show has a house: three rows, guests who come and sit, the beam', async ({ page }) => {
    const play = await openHall(page);
    // at rest there is no house
    await expect(page.locator('main .cinema__house')).toBeHidden();
    await play.click();
    await expect(hall(page)).toHaveAttribute('data-show', 'opening');
    const house = () =>
      page.evaluate(() => {
        const box = (el: Element) => el.getBoundingClientRect();
        const rows = [...document.querySelectorAll('main .cinema__row')].map(box);
        const screen = box(document.querySelector('main .cinema__screen')!);
        return {
          rows: rows.map((r) => ({ height: r.height, bottom: r.bottom })),
          screenBottom: screen.bottom,
          window: { width: innerWidth, height: innerHeight },
          guests: [...document.querySelectorAll('main .cinema__guest')].map((g) => {
            const r = box(g);
            return { left: r.left, right: r.right, top: r.top };
          }),
          beam: Number(getComputedStyle(document.querySelector('main .cinema__beam')!).opacity),
          hidden: document.querySelector('main .cinema__house')!.getAttribute('aria-hidden'),
          reach: document.querySelectorAll('main .cinema__house :is(a, button, [tabindex])').length,
        };
      });
    // they are on their way: out of the window, or not yet in their seats
    const coming = await house();
    expect(coming.guests.length).toBeGreaterThanOrEqual(8);
    expect(
      coming.guests.some((g) => g.right < 0 || g.left > coming.window.width),
      'somebody is still outside',
    ).toBe(true);
    await page.clock.runFor(CURTAINS);
    await expect(hall(page)).toHaveAttribute('data-show', 'playing');
    await settled(page, 'main .cinema');
    const s = await house();
    // three rows under the screen, the far one small and the near one big
    expect(s.rows).toHaveLength(3);
    expect(s.rows[0]!.height).toBeLessThan(s.rows[1]!.height);
    expect(s.rows[1]!.height).toBeLessThan(s.rows[2]!.height);
    for (const row of s.rows) expect(row.bottom).toBeGreaterThan(s.screenBottom);
    // everybody sits inside the window, and the light is on
    for (const g of s.guests) {
      expect(g.left).toBeGreaterThanOrEqual(0);
      expect(g.right).toBeLessThanOrEqual(s.window.width);
    }
    expect(s.beam).toBe(1);
    // drawn shapes only: nothing to read out and nothing to reach
    expect(s.hidden).toBe('true');
    expect(s.reach).toBe(0);
  });

  test('Zvuk is off until asked for, and hums only while the show plays', async ({ page }) => {
    await page.addInitScript(() => {
      const made: { gain: number[] }[] = [];
      (window as unknown as { hums: typeof made }).hums = made;
      const Real = window.AudioContext;
      window.AudioContext = class extends Real {
        constructor() {
          super();
          const hum = { gain: [] as number[] };
          made.push(hum);
          const create = this.createGain.bind(this);
          this.createGain = () => {
            const node = create();
            const set = node.gain.setTargetAtTime.bind(node.gain);
            node.gain.setTargetAtTime = (value: number, at: number, constant: number) => {
              hum.gain.push(value);
              return set(value, at, constant);
            };
            return node;
          };
        }
      };
    });
    const hums = () =>
      page.evaluate(() => (window as unknown as { hums: { gain: number[] }[] }).hums);
    const play = await openHall(page);
    await play.click();
    await page.clock.runFor(CURTAINS);
    await expect(hall(page)).toHaveAttribute('data-show', 'playing');
    // nothing is built before the visitor asks
    expect(await hums()).toEqual([]);
    await page.mouse.move(40, 40);
    await page.mouse.move(60, 60);
    const sound = control(page, 'Zvuk projektoru');
    await expect(sound).toHaveAttribute('aria-pressed', 'false');
    await sound.click();
    await expect(sound).toHaveAttribute('aria-pressed', 'true');
    let [hum] = await hums();
    expect(hum!.gain.at(-1)).toBeGreaterThan(0);
    // a pause is silent
    await control(page, 'Pozastavit').click();
    await expect(hall(page)).toHaveAttribute('data-show', 'paused');
    [hum] = await hums();
    expect(hum!.gain.at(-1)).toBe(0);
    await control(page, 'Pokračovat').click();
    await expect(hall(page)).toHaveAttribute('data-show', 'playing');
    [hum] = await hums();
    expect(hum!.gain.at(-1)).toBeGreaterThan(0);
    await sound.click();
    await expect(sound).toHaveAttribute('aria-pressed', 'false');
    [hum] = await hums();
    expect(hum!.gain.at(-1)).toBe(0);
    expect(await hums()).toHaveLength(1);
  });

  test('space pauses, the arrows step, escape leaves', async ({ page }) => {
    const play = await openHall(page);
    await play.focus();
    await page.keyboard.press('Enter');
    await expect.poll(async () => (await look(page)).full).toBe(true);
    await page.clock.runFor(CURTAINS);
    await expect(hall(page)).toHaveAttribute('data-show', 'playing');
    // focus stays in the hall while it plays
    expect(await page.evaluate(() => !!document.activeElement?.closest('.cinema'))).toBe(true);
    await page.keyboard.press(' ');
    await expect(hall(page)).toHaveAttribute('data-show', 'paused');
    await nextPhotoLoaded(page);
    await page.clock.runFor(20_000);
    expect(await onScreen(page)).toBe(IDS[0]);
    await page.keyboard.press(' ');
    await expect(hall(page)).toHaveAttribute('data-show', 'playing');
    for (const [key, at] of [
      ['ArrowRight', 1],
      ['ArrowRight', 2],
      ['ArrowLeft', 1],
      ['ArrowLeft', 0],
      // there is nothing before the first photo
      ['ArrowLeft', 0],
    ] as const) {
      await page.keyboard.press(key);
      expect(await onScreen(page), `${key} to photo ${at + 1}`).toBe(IDS[at]);
    }
    // a step gives the photo its five seconds again
    await page.keyboard.press('ArrowRight');
    await nextPhotoLoaded(page);
    await page.clock.runFor(4900);
    expect(await onScreen(page)).toBe(IDS[1]);
    await page.clock.runFor(200);
    expect(await onScreen(page)).toBe(IDS[2]);
    await page.keyboard.press('Escape');
    await page.clock.runFor(CURTAINS);
    await expect(hall(page)).toHaveAttribute('data-show', 'idle');
    expect((await look(page)).full).toBe(false);
    await expect(play).toBeFocused();
  });

  test('leaving puts everything back', async ({ page }) => {
    const play = await openHall(page);
    const before = await page.evaluate(() => scrollY);
    const rest = await hallOf(page);
    /** what of the page is out of reach: everything outside the hall and not round it */
    const inertness = () =>
      page.evaluate(() => {
        const cinema = document.querySelector('main .cinema')!;
        const outside = [...document.body.querySelectorAll('*')].filter(
          (el) => !cinema.contains(el) && !el.contains(cinema),
        );
        return {
          outside: outside.length,
          reachable: outside
            .filter((el) => !el.closest('[inert]'))
            .map((el) => `${el.tagName}.${el.className}`),
          hall: !!cinema.closest('[inert]') || !!cinema.querySelector('[inert]'),
          marked: document.querySelectorAll('[inert]').length,
        };
      });
    expect((await inertness()).marked).toBe(0);
    await play.click();
    await page.clock.runFor(CURTAINS);
    await nextPhotoLoaded(page);
    await page.clock.runFor(5000);
    expect(await onScreen(page)).toBe(IDS[1]);
    // the page behind the hall is out of reach while the show runs, for a screen reader too
    const during = await inertness();
    expect(during.outside).toBeGreaterThan(5);
    expect(during.reachable).toEqual([]);
    expect(during.hall, 'nothing of the hall').toBe(false);
    await reveal(page);
    await control(page, 'Odejít').click();
    await expect(hall(page)).toHaveAttribute('data-show', 'closing');
    await page.clock.runFor(CURTAINS);
    await expect(hall(page)).toHaveAttribute('data-show', 'idle');
    await expect(play).toBeFocused();
    await expect.poll(async () => (await look(page)).full).toBe(false);
    await settled(page, 'main .cinema');
    expect(await page.evaluate(() => scrollY)).toBe(before);
    // the hall as it was: the curtains drawn back, no lights down, no controls
    const back = await hallOf(page);
    for (const side of ['left', 'right'] as const) {
      for (const edge of ['left', 'right', 'top', 'bottom'] as const) {
        expect(back[side][0]![edge], `${side} curtain, ${edge}`).toBeCloseTo(
          rest[side][0]![edge],
          0,
        );
      }
    }
    for (const edge of ['left', 'right', 'top', 'bottom'] as const) {
      expect(back.screen[edge], `screen, ${edge}`).toBeCloseTo(rest.screen[edge], 0);
    }
    expect(await controlsShown(page)).toBe(0);
    await expect(page.locator('main .cinema__controls')).toBeHidden();
    expect((await inertness()).marked, 'the page in reach again').toBe(0);
    // the row is on the photo the show was on
    await expect.poll(() => inRow(page)).toBe(IDS[1]);
    // and nothing moves on
    await nextPhotoLoaded(page);
    await page.clock.runFor(10_000);
    await expect(hall(page)).toHaveAttribute('data-show', 'idle');
    expect(await inRow(page)).toBe(IDS[1]);
    expect(await hallMoving(page)).toEqual([]);
    expect(await page.evaluate(() => scrollY)).toBe(before);
    // the page scrolls again
    const { width, height } = page.viewportSize()!;
    await page.mouse.move(width / 2, height / 4);
    await page.mouse.wheel(0, 300);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before);
  });

  test('the controls hide after three calm seconds, but not while a key holds them', async ({
    page,
  }) => {
    const play = await openHall(page);
    const { width, height } = page.viewportSize()!;
    await play.click();
    // the click brings them. The mouse goes off them (where Přehrát was, they are now, and the
    // pointer over them holds them), and three calm seconds take them away
    await expect.poll(() => controlsShown(page)).toBe(1);
    const x = width / 2;
    const y = height / 3;
    await page.mouse.move(x, y);
    await nextPhotoLoaded(page);
    await page.clock.runFor(2900);
    await page.waitForTimeout(300);
    expect(await controlsShown(page)).toBe(1);
    await page.clock.runFor(200);
    await expect.poll(() => controlsShown(page)).toBe(0);
    // a mouse that only trembles has not moved
    await page.mouse.move(x + 2, y + 1);
    await page.waitForTimeout(300);
    expect(await controlsShown(page)).toBe(0);
    // a move brings them, and the calm takes them again
    await page.mouse.move(x + 40, y + 10);
    await expect.poll(() => controlsShown(page)).toBe(1);
    await nextPhotoLoaded(page);
    await page.clock.runFor(2900);
    expect(await controlsShown(page)).toBe(1);
    await page.clock.runFor(200);
    await expect.poll(() => controlsShown(page)).toBe(0);
    // so does a key
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => controlsShown(page)).toBe(1);
    await nextPhotoLoaded(page);
    await page.clock.runFor(3100);
    await expect.poll(() => controlsShown(page)).toBe(0);
    // focus from the keyboard holds them: Tab goes into the controls and round them, never out
    await page.keyboard.press('Tab');
    await expect.poll(() => controlsShown(page)).toBe(1);
    const focused = () =>
      page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        return {
          inControls: !!el?.closest('.cinema__controls'),
          visible: !!el?.matches(':focus-visible') && getComputedStyle(el).outlineStyle !== 'none',
          name: el?.innerText.replace(/\s+/g, ' ').trim() ?? '',
        };
      });
    const first = await focused();
    expect(first.inControls).toBe(true);
    expect(first.visible).toBe(true);
    const names = [first.name];
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press('Tab');
      const now = await focused();
      expect(now.inControls, `Tab ${i + 2}: ${now.name}`).toBe(true);
      names.push(now.name);
    }
    // six controls, and the seventh Tab is the first one again
    expect(names.slice(0, 6)).toEqual([
      'Pozastavit',
      'Předchozí',
      'Další',
      'Odejít',
      'Rychlost',
      'Zvuk projektoru',
    ]);
    expect(names[6]).toBe(names[0]);
    await page.keyboard.press('Shift+Tab');
    expect((await focused()).name).toBe('Zvuk projektoru');
    await nextPhotoLoaded(page);
    await page.clock.runFor(10_000);
    expect(await controlsShown(page), 'focus from the keyboard holds them').toBe(1);
    // the reel and Přehrát are out of reach while the show plays
    await expect(play).toBeHidden();
    // a click on the hall takes the focus out of them, and the calm takes them away again
    await page.mouse.click(x, y);
    expect((await focused()).inControls).toBe(false);
    await nextPhotoLoaded(page);
    await page.clock.runFor(3100);
    await expect.poll(() => controlsShown(page)).toBe(0);
    // the open desk holds them
    await reveal(page);
    await control(page, 'Rychlost').click();
    await expect(page.locator('#cinema-desk')).toBeVisible();
    await page.mouse.move(x, y);
    await page.mouse.move(x + 40, y);
    await nextPhotoLoaded(page);
    await page.clock.runFor(10_000);
    expect(await controlsShown(page), 'the open desk holds them').toBe(1);
    await control(page, 'Rychlost').click();
    await expect(page.locator('#cinema-desk')).toBeHidden();
    await page.mouse.move(x, y);
    await nextPhotoLoaded(page);
    await page.clock.runFor(3100);
    await expect.poll(() => controlsShown(page)).toBe(0);
    await expect(hall(page)).toHaveAttribute('data-show', 'playing');
  });

  for (const [still, setUp] of [
    ['reduced motion', (page: Page) => page.emulateMedia({ reducedMotion: 'reduce' })],
    [
      'Animace off',
      (page: Page) =>
        page.addInitScript(() => {
          localStorage.setItem('motion-paused', '1');
        }),
    ],
  ] as const) {
    test(`with ${still} the show waits for the visitor`, async ({ page }) => {
      await setUp(page);
      const play = await openHall(page);
      if (still === 'Animace off') {
        await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused');
      }
      await play.click();
      // Přehrát works, and everything is at once where it goes: no curtains to wait for
      await expect(hall(page)).toHaveAttribute('data-show', 'playing');
      expect(await hallMoving(page)).toEqual([]);
      const s = await look(page);
      const [left, right] = [...s.curtains].sort((a, b) => a.left - b.left);
      expect(left!.right).toBeLessThanOrEqual(s.reel.left + 2);
      expect(right!.left).toBeGreaterThanOrEqual(s.reel.right - 2);
      expect(await lightAboveScreen(page), 'the lights are down').toBeLessThan(0.3);
      expect(s.shown).toBe(IDS[0]);
      // the show never moves on by itself
      await nextPhotoLoaded(page);
      await page.clock.runFor(20_000);
      expect(await onScreen(page)).toBe(IDS[0]);
      // the visitor steps through it: the arrows and the buttons
      await page.keyboard.press('ArrowRight');
      expect(await onScreen(page)).toBe(IDS[1]);
      await page.keyboard.press('ArrowLeft');
      await page.keyboard.press('ArrowLeft');
      expect(await onScreen(page)).toBe(IDS[0]);
      await reveal(page);
      await control(page, 'Další').click();
      expect(await onScreen(page)).toBe(IDS[1]);
      await control(page, 'Předchozí').click();
      expect(await onScreen(page)).toBe(IDS[0]);
      expect(await animatedProps(page, 'main .cinema__reel'), 'a photo is simply there').toEqual(
        [],
      );
      // there is nothing to pause
      await expect(control(page, 'Pozastavit')).toBeHidden();
      await nextPhotoLoaded(page);
      await page.clock.runFor(20_000);
      expect(await onScreen(page)).toBe(IDS[0]);
      // and leaving is at once too
      await control(page, 'Odejít').click();
      await expect(hall(page)).toHaveAttribute('data-show', 'idle');
      await expect(play).toBeFocused();
    });
  }

  test('play loads at most two photos', async ({ page }) => {
    // every picture the page fetches, from its start
    const came: string[] = [];
    page.on('response', (res) => {
      const url = new URL(res.url());
      if (res.request().resourceType() === 'image' && url.pathname.startsWith('/_astro/')) {
        came.push(url.pathname);
      }
    });
    const play = await openHall(page);
    await page.waitForLoadState('networkidle');
    // the files each photo of the row may come as
    const files = await page.locator('main .cinema__reel img').evaluateAll((imgs) =>
      imgs.map((img) =>
        [img, ...(img.closest('picture')?.querySelectorAll('source') ?? [])].flatMap((el) =>
          (el.getAttribute('srcset') ?? '')
            .split(',')
            .filter(Boolean)
            .map((c) => new URL(c.trim().split(/\s+/)[0]!, location.href).pathname),
        ),
      ),
    );
    expect(files).toHaveLength(IDS.length);
    /** which photos of the row have come, by their place in it */
    const photos = () =>
      [...new Set(came.map((file) => files.findIndex((own) => own.includes(file))))]
        .filter((i) => i >= 0)
        .sort((a, b) => a - b);
    // before Přehrát the first photo alone (under a phone's emulation maybe in two sizes, as the
    // quick viewer's: Chrome first lays the page out 980 px wide)
    expect(photos(), 'photos before Přehrát').toEqual([0]);
    const before = came.length;
    await play.click();
    await page.clock.runFor(CURTAINS);
    await expect(hall(page)).toHaveAttribute('data-show', 'playing');
    const pictures = () =>
      page.locator('main .cinema__reel img').evaluateAll((imgs) =>
        (imgs as HTMLImageElement[]).map((img) => ({
          loading: img.getAttribute('loading'),
          loaded: img.complete && img.naturalWidth > 0,
        })),
      );
    // the photo on the screen and the next one, ready for its turn; none of the others
    await expect.poll(async () => (await pictures())[1]!.loaded).toBe(true);
    await page.waitForTimeout(500);
    const now = await pictures();
    expect(now[0]!.loaded).toBe(true);
    expect(now[1]!.loading).toBe('eager');
    for (const [i, p] of now.entries()) {
      if (i > 1) expect(p, `photo ${i + 1}`).toEqual({ loading: 'lazy', loaded: false });
    }
    expect(came.length - before, came.slice(before).join(', ')).toBeLessThanOrEqual(2);
    expect(photos(), 'photos after Přehrát').toEqual([0, 1]);
    // a photo later the third is the next, and still nothing else
    await nextPhotoLoaded(page);
    await page.clock.runFor(5000);
    await expect.poll(async () => (await pictures())[2]!.loaded).toBe(true);
    await page.waitForTimeout(500);
    for (const [i, p] of (await pictures()).entries()) {
      if (i > 2) expect(p, `photo ${i + 1}`).toEqual({ loading: 'lazy', loaded: false });
    }
  });

  test('after the last photo comes the end, which plays the show again or leaves', async ({
    page,
  }) => {
    const play = await openHall(page);
    await play.click();
    // whoever does not want the title steps past it
    await expect(hall(page)).toHaveAttribute('data-show', 'opening');
    await page.keyboard.press('ArrowRight');
    await expect(hall(page)).toHaveAttribute('data-show', 'playing');
    expect(await onScreen(page)).toBe(IDS[0]);
    for (let i = 1; i < IDS.length; i++) await page.keyboard.press('ArrowRight');
    expect(await onScreen(page)).toBe(IDS.at(-1));
    const end = page.locator('main .cinema__card--end');
    await expect(end).toBeHidden();
    // the last photo has its five seconds as well, then the show is over by itself
    await page.clock.runFor(5100);
    await expect(hall(page)).toHaveAttribute('data-show', 'end');
    await expect(end).toBeVisible();
    await expect(end).toHaveCSS('opacity', '1');
    const again = end.getByRole('button', { name: 'Pustit znovu' });
    await expect(again).toBeFocused();
    await page.clock.runFor(30_000);
    await expect(hall(page), 'and it stays there').toHaveAttribute('data-show', 'end');
    await again.press('Enter');
    await expect(hall(page)).toHaveAttribute('data-show', 'playing');
    expect(await onScreen(page)).toBe(IDS[0]);
    for (let i = 0; i < IDS.length; i++) await page.keyboard.press('ArrowRight');
    await end.getByRole('button', { name: 'Odejít' }).click();
    await page.clock.runFor(CURTAINS);
    await expect(hall(page)).toHaveAttribute('data-show', 'idle');
    await expect(play).toBeFocused();
  });

  test('a finger turns the photos and drawn down leaves', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile-390', 'a finger');
    const play = await openHall(page);
    await play.click();
    await page.clock.runFor(CURTAINS);
    await expect(hall(page)).toHaveAttribute('data-show', 'playing');
    const touch = await page.context().newCDPSession(page);
    const swipe = async (dx: number, dy: number) => {
      const at = (x: number, y: number) => [{ x, y }];
      await touch.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: at(200, 300),
      });
      await touch.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: at(200 + dx, 300 + dy),
      });
      await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    };
    await swipe(-90, 10);
    await expect.poll(() => onScreen(page)).toBe(IDS[1]);
    await swipe(-20, 0);
    expect(await onScreen(page), 'a tremble is no swipe').toBe(IDS[1]);
    await swipe(90, 0);
    await expect.poll(() => onScreen(page)).toBe(IDS[0]);
    await swipe(5, 160);
    await expect(hall(page)).toHaveAttribute('data-show', 'closing');
  });

  test('each photo brings its own light into the hall, and a paused one stands still', async ({
    page,
  }) => {
    const play = await openHall(page);
    await play.click();
    await page.clock.runFor(CURTAINS);
    const read = () =>
      hall(page).evaluate((el) => ({
        hall: (el as HTMLElement).style.getPropertyValue('--cinema-light'),
        photo: el
          .querySelector<HTMLElement>('li[data-shown="now"]')!
          .style.getPropertyValue('--cinema-light'),
        near: +getComputedStyle(el.querySelector('li[data-shown="now"] img')!).scale,
      }));
    const first = await read();
    expect(first.photo).toMatch(/^#[0-9a-f]{6}$/);
    expect(first.hall).toBe(first.photo);
    // the camera comes nearer, at most a twentieth
    await expect.poll(async () => (await read()).near).toBeGreaterThan(1.002);
    await page.keyboard.press(' ');
    const held = (await read()).near;
    await page.waitForTimeout(400);
    expect((await read()).near).toBeCloseTo(held, 2);
    expect(held).toBeLessThanOrEqual(1.05);
    await page.keyboard.press('ArrowRight');
    const second = await read();
    expect(second.hall).toBe(second.photo);
  });

  test('stepping back fetches the photo before the one on the screen', async ({ page }) => {
    const play = await openHall(page);
    await play.click();
    await page.clock.runFor(CURTAINS);
    await expect(hall(page)).toHaveAttribute('data-show', 'playing');
    // jumping to the end and back leaves photos on the way that were never asked for
    for (let i = 1; i < IDS.length; i++) await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowLeft');
    const now = IDS.length - 2;
    expect(await onScreen(page)).toBe(IDS[now]);
    // the one before it is the next step back
    const before = page.locator('main .cinema__reel img').nth(now - 1);
    await expect(before).toHaveAttribute('loading', 'eager');
    await expect
      .poll(() => before.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0))
      .toBe(true);
  });

  test('after a click on a control, space still pauses the show', async ({ page }) => {
    const play = await openHall(page);
    await play.click();
    await page.clock.runFor(CURTAINS);
    await reveal(page);
    await control(page, 'Další').click();
    expect(await onScreen(page)).toBe(IDS[1]);
    // the mouse goes off the controls and the calm takes them away, with the focus a click left
    const { width, height } = page.viewportSize()!;
    await page.mouse.move(width / 2, height / 3);
    await nextPhotoLoaded(page);
    await page.clock.runFor(3100);
    await expect.poll(() => controlsShown(page)).toBe(0);
    await page.keyboard.press(' ');
    await expect(hall(page)).toHaveAttribute('data-show', 'paused');
    expect(await onScreen(page), 'no second press of Další').toBe(IDS[1]);
  });

  test('Animace off in the middle of the show stops it moving on', async ({ page }) => {
    const play = await openHall(page);
    await play.click();
    await nextPhotoLoaded(page);
    await page.clock.runFor(CURTAINS + 5000);
    expect(await onScreen(page)).toBe(IDS[1]);
    // Animace in the settings, as the head script tells it (head.source.ts)
    const animace = (on: boolean) =>
      page.evaluate((on) => {
        if (on) delete document.documentElement.dataset.motion;
        else document.documentElement.dataset.motion = 'paused';
        document.dispatchEvent(new Event('settings:motion'));
      }, on);
    await page.clock.runFor(2000);
    await reveal(page);
    await control(page, 'Pozastavit').focus();
    await animace(false);
    await expect(control(page, 'Předchozí')).toBeFocused();
    await nextPhotoLoaded(page);
    await page.clock.runFor(20_000);
    expect(await onScreen(page)).toBe(IDS[1]);
    await expect(control(page, 'Pozastavit')).toBeHidden();
    await page.keyboard.press('ArrowRight');
    expect(await onScreen(page)).toBe(IDS[2]);
    // on again: five seconds a photo, from now
    await animace(true);
    await nextPhotoLoaded(page);
    await page.clock.runFor(4900);
    expect(await onScreen(page)).toBe(IDS[2]);
    await page.clock.runFor(200);
    expect(await onScreen(page)).toBe(IDS[3]);
    await reveal(page);
    await control(page, 'Pozastavit').focus();
    // and the system's reduced motion, chosen while the show plays, stops it too
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(control(page, 'Předchozí')).toBeFocused();
    // the change comes as a task of its own, after which the page has nothing to pause
    await expect(control(page, 'Pozastavit')).toBeHidden();
    await nextPhotoLoaded(page);
    await page.clock.runFor(20_000);
    expect(await onScreen(page)).toBe(IDS[3]);
  });

  test('leaving the page in the middle of the show leaves the hall at rest at once', async ({
    page,
  }) => {
    const play = await openHall(page);
    await play.click();
    await page.clock.runFor(CURTAINS);
    await expect.poll(async () => (await look(page)).full).toBe(true);
    // a page frozen into the back-forward cache keeps what its pagehide left, no promise after it
    const left = await page.evaluate(() => {
      window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }));
      return document.querySelector<HTMLElement>('main .cinema')!.dataset.show;
    });
    expect(left).toBe('idle');
    await expect(play).toBeVisible();
  });

  test('on a very tall window nothing of the hall under a filter passes 1500 px', async ({
    page,
  }) => {
    // a monitor on its side: the screen's paper and the curtains are cut and cast their shadow by a
    // clip-path and a filter, and Safari blurs or drops anything taller than 1500 px under those
    await page.setViewportSize({ width: 1440, height: 2400 });
    await stopClock(page);
    await open(page, CINEMA_LAB);
    await page.locator('main .cinema__play').click();
    await page.clock.runFor(CURTAINS);
    await expect(hall(page)).toHaveAttribute('data-show', 'playing');
    await settled(page, 'main .cinema');
    const pieces = await page.evaluate(() =>
      [...document.querySelectorAll('main :is(.cinema__screen-paper, .cinema__curtain)')].map(
        (el) => ({
          name: [...el.classList].filter((c) => c.startsWith('cinema__')).join(' '),
          height: el.getBoundingClientRect().height,
          lift: el.querySelector('.m__lift')!.getBoundingClientRect().height,
        }),
      ),
    );
    expect(pieces).toHaveLength(3);
    for (const piece of pieces) {
      expect(piece.height, piece.name).toBeLessThanOrEqual(1500);
      expect(piece.lift, piece.name).toBeLessThanOrEqual(1500);
    }
    // the screen still takes the room it may, the rest of the window is the wall of the hall
    const s = await look(page);
    expect(s.reel.height).toBeGreaterThan(1400);
    expect(s.shown).toBe(IDS[0]);
  });
});

// owner, 2026-12-18: no page in between; the tab Kino is the show
test.describe('the tab Kino leads straight into the show', () => {
  test('the show plays as soon as the page is there, and leaving it is the album again', async ({
    page,
  }) => {
    await open(page, routes.album(REAL));
    await page.locator('.mode-tabs a', { hasText: 'Kino' }).click();
    await expect(page).toHaveURL(new RegExp(`${routes.mode(REAL, 'kino')}#promitani$`));
    const hall = page.locator('.cinema');
    await expect(hall).toHaveAttribute('data-show', /opening|playing/);
    await expect(hall).toHaveAttribute('data-show', 'playing', { timeout: 10_000 });
    await expect(page.locator('.cinema__play')).toBeHidden();
    await expect(page.locator('.cinema__reel [data-shown="now"]')).toHaveCount(1);
    await page.keyboard.press('Escape');
    await expect(page).toHaveURL(new RegExp(`${routes.album(REAL)}$`), { timeout: 10_000 });
    await expect(page.locator('.files')).toBeVisible();
  });

  test('the hall by its plain address still waits for Přehrát', async ({ page }) => {
    await open(page, routes.mode(REAL, 'kino'));
    await expect(page.locator('.cinema')).toHaveAttribute('data-show', 'idle');
    await expect(page.locator('.cinema__play')).toBeVisible();
  });
});

// owner, 2026-12-18: arrows turn the photos, and the album can be taken home whole
test.describe('a photo page has keys, and the album a package', () => {
  test('the arrows turn to the neighbours and Escape goes back to the album', async ({ page }) => {
    const photos = realPhotos();
    test.skip(photos.length < 2, 'one photo has no neighbour');
    await open(page, routes.photo(REAL, photoId(photos[0]!)));
    await page.keyboard.press('ArrowRight');
    await expect(page).toHaveURL(new RegExp(`${routes.photo(REAL, photoId(photos[1]!))}$`));
    await page.keyboard.press('ArrowLeft');
    await expect(page).toHaveURL(new RegExp(`${routes.photo(REAL, photoId(photos[0]!))}$`));
    // the first photo has nothing before it: the key does nothing
    await page.keyboard.press('ArrowLeft');
    await expect(page).toHaveURL(new RegExp(`${routes.photo(REAL, photoId(photos[0]!))}$`));
    await page.keyboard.press('Escape');
    await expect(page).toHaveURL(new RegExp(`${routes.album(REAL)}$`));
  });

  test('Stáhnout celé album gives a ZIP with every photo of the album', async ({ page }) => {
    await open(page, routes.album(REAL));
    const button = page.locator('.files__zip');
    await expect(button).toHaveAttribute('href', routes.albumZip(REAL));
    await expect(button).toHaveAttribute('download', `${REAL}.zip`);
    const response = await page.request.get(routes.albumZip(REAL));
    expect(response.status()).toBe(200);
    const body = await response.body();
    // a ZIP: its first record, and an end record that counts the album's photos
    expect(body.readUInt32LE(0)).toBe(0x04034b50);
    expect(body.readUInt32LE(body.length - 22)).toBe(0x06054b50);
    expect(body.readUInt16LE(body.length - 12)).toBe(realPhotos().length);
    // nothing of the camera is left in it
    expect(body.includes(Buffer.from('Exif'))).toBe(false);
  });
});
