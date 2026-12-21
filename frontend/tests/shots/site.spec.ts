/**
 * Guards the budgets, the head a search engine reads and the letter during the camp. These blocks
 * stay here because ADRs 0018, 0019, 0020, 0024 and 0025 name them by this file; the rest of the
 * site's tests are in site-*.spec.ts and share site-fixtures.ts.
 */
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { expect, test, type Page } from './base';
import { routes } from '../../src/lib/routes';
import { BUDGET } from '../../tools/lib/budget';
import { productionDir, settled } from './helpers';
import { camp, open, openWithBar, site } from './site-fixtures';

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
        '/galerie/tabor-2026/les-rano/',
        '/tabor/2027/',
      ]),
    );
  });

  test('the stand-in for Nunito is as wide as Nunito in Czech', async ({ page }) => {
    // until the font comes the lines must break the same, or the page shifts (CLS)
    await open(page, '/pro-rodice/');
    const ratios = await page.evaluate(async () => {
      const text = [...document.querySelectorAll('main p, main li, main h2, main h3')]
        .map((el) => el.textContent.replace(/\s+/g, ' ').trim())
        .join(' ');
      const [nunito, fallback] = getComputedStyle(document.body)
        .fontFamily.split(/,\s*/)
        .slice(0, 2);
      const context = document.createElement('canvas').getContext('2d')!;
      const width = (font: string) => {
        context.font = font;
        return context.measureText(text).width;
      };
      return Promise.all(
        [400, 700].map(async (weight) => {
          await document.fonts.load(`${weight} 16px ${nunito}`, text);
          await document.fonts.load(`${weight} 16px ${fallback}`, text);
          return width(`${weight} 16px ${nunito}`) / width(`${weight} 16px ${fallback}`);
        }),
      );
    });
    for (const ratio of ratios) expect(Math.abs(ratio - 1)).toBeLessThan(0.01);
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
    const DIST = productionDir();
    const built = readFileSync(`${DIST}/index.html`, 'utf8');
    const linked = [...built.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/g)].map(
      ([, href]) => readFileSync(`${DIST}${href}`, 'utf8'),
    );
    const inlined = [...built.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(([, css]) => css);
    expect(linked.length, 'the production page links its CSS').toBeGreaterThan(0);
    const gzipped = [...linked, ...inlined].reduce((sum, css) => sum + gzipSync(css).length, 0);
    // ADR 0047: with the day at camp, which the scroll plays
    expect(gzipped, 'CSS on the wire, gzipped').toBeLessThanOrEqual(BUDGET.cssLandingBytes);
    // ADR 0002: GSAP for the hero and nothing else, 60 kB on the landing page
    for (const src of found.external) expect(new URL(src).pathname).toMatch(/^\/_astro\//);
    for (const src of loaded.keys()) expect(new URL(src).pathname).toMatch(/^\/_astro\//);
    expect(loaded.size, 'the entry and what it imports').toBeGreaterThanOrEqual(
      found.external.length,
    );
    const scripts = await Promise.all(loaded.values());
    const js = scripts.reduce((sum, body) => sum + gzipSync(body).length, 0);
    expect(js, 'script on the wire, gzipped').toBeLessThanOrEqual(BUDGET.jsMotionBytes);
    const inlineBytes = Buffer.byteLength(found.inline.join(''));
    expect(inlineBytes, 'the one inline script').toBeLessThanOrEqual(BUDGET.headScriptBytes);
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
    expect(js, 'script on the wire, gzipped').toBeLessThanOrEqual(BUDGET.jsMotionBytes);
    // no library: GSAP is the hero's alone
    for (const body of scripts) expect(body.toString('utf8')).not.toMatch(/gsap|ScrollTrigger/i);
    // the shelf and an album's files run nothing but the head script
    for (const path of [routes.gallery, routes.album('tabor-2026')]) {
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
  // the shelf and the files of an album, under the logo of the bar (plans 5A and 5B); and
  // the cinema, which is paper alone under that cardboard logo: its photos are projected, no print
  // (plan 5C)
  const HALL = ['paper', 'cardboard'];
  for (const [path, only] of [
    ['/'],
    ['/ke-stazeni/'],
    ['/lab/album/'],
    ['/galerie/'],
    ['/lab/police/'],
    ['/galerie/tabor-2026/'],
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
