import { readFileSync } from 'node:fs';
import sharp from 'sharp';
import { expect, test, type Page } from './base';
import { labAlbums } from '../../src/lab/album-samples';
import { LAB_EMPTY, labShelf } from '../../src/lab/shelf-samples';
import { photoId } from '../../src/lib/photo-id';
import { routes } from '../../src/lib/routes';
import type { GalleryData } from '../../src/lib/schemas';

/**
 * The album (plan 5A, Task 5): pages of cream paper on the big sheet, two side by side as an open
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
  const first = page.locator('.album .m__link').first();
  await expect(first).toHaveAttribute('href', routes.photo(album, photoId(fotky[0]!)));
  await first.click();
  await page.waitForURL(`**${routes.photo(album, photoId(fotky[0]!))}`);
  const back = page.locator(`main a[href="${routes.album(album)}"]`);
  await expect(back).toHaveCount(1);
  await back.click();
  await page.waitForURL(`**${routes.album(album)}`);
  await expect(page.locator('.album .m__link')).toHaveCount(fotky.length);
});

test('the photo page shows the print the album chose', async ({ page }) => {
  const album = 'tabor-2026';
  await open(page, routes.album(album));
  const chosen = await page.locator('.album .m-instax').evaluateAll((prints) =>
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
  const box = (await first.boundingBox())!;
  // a strip across the left side of the ring, at the middle of the print
  const ring = await first.evaluate((a) => {
    const css = getComputedStyle(a);
    return { offset: parseFloat(css.outlineOffset), width: parseFloat(css.outlineWidth) };
  });
  const at = box.x - ring.offset - ring.width / 2;
  const clip = { x: at - 8, y: box.y + box.height / 2 - 20, width: 16, height: 40 };
  const ringPixels = async () => {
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
 * build shows them (drafts are photos there), then on the lab's eight (lab/shelf-samples.ts).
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
  const box = (await first.boundingBox())!;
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
  const stripsOf = (b: typeof box) => [
    { x: b.x - 10, y: b.y + b.height / 2 - 10, width: 9, height: 20 },
    { x: b.x + b.width / 2 - 20, y: b.y - 10, width: 40, height: 9 },
  ];
  let strips = stripsOf(box);
  const ringPixels = async () => {
    const counts = [];
    for (const clip of strips) {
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
  strips = stripsOf((await first.boundingBox())!);
  await expect
    .poll(ringPixels, { message: 'the ring shows on both sides, not cut off by the cover' })
    .toBeGreaterThan(20);
});

test('the tabs over an album: Album is current, Stáhnout leaves for Rajče', async ({ page }) => {
  const album = realAlbums().find((a) => a.id === 'tabor-2026')!;
  expect(album.externi).toBeTruthy();
  await open(page, routes.album(album.id));
  const tabs = page.locator('main .mode-tabs a');
  await expect(tabs).toHaveCount(2);
  const current = tabs.nth(0);
  await expect(current).toHaveText('Album');
  await expect(current).toHaveAttribute('href', routes.album(album.id));
  await expect(current).toHaveAttribute('aria-current', 'page');
  const download = tabs.nth(1);
  await expect(download).toHaveText(/^Stáhnout/);
  await expect(download).toHaveAttribute('href', album.externi!);
  await expect(download).toHaveAttribute('rel', /\bnoopener\b/);
  expect(await download.getAttribute('aria-current')).toBeNull();
  // the current one is told by more than a colour, as on the board's filter
  const weights = await tabs.evaluateAll((links) =>
    links.map((a) => Number(getComputedStyle(a.querySelector('.paper-tag__text')!).fontWeight)),
  );
  expect(weights[0]).toBeGreaterThan(weights[1]!);
  // over the album, on the big sheet
  const tabsBox = (await page.locator('main .mode-tabs').boundingBox())!;
  const albumBox = (await page.locator('main .album').boundingBox())!;
  expect(tabsBox.y + tabsBox.height).toBeLessThan(albumBox.y);
  await expect(page.locator('.album .mode-tabs')).toHaveCount(0);

  // an album with no Rajče has nothing to download (lab/album)
  await open(page);
  await expect(page.locator('#album-jedna .mode-tabs a')).toHaveText(['Album']);
});
