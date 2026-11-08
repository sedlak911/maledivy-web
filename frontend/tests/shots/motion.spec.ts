import { expect, type Page, test } from '@playwright/test';

/** Spec § 4.8 and § 6 row D: what moves, how long, around what, and nothing else. */
const ALLOWED = new Set([
  'translate',
  'rotate',
  'scale',
  'opacity',
  'block-size',
  // discrete bookkeeping of opening and closing: paints nothing by itself
  'display',
  'overlay',
  'content-visibility',
]);

async function open(page: Page) {
  await page.goto('/lab/motion', { waitUntil: 'networkidle' });
}

/** long enough that a running transition can still be read after Playwright's next call returns */
async function slowMotion(page: Page) {
  await page.addStyleTag({
    content: ':root { --dur-instant: 2s; --dur-fast: 2s; --dur-base: 2s; }',
  });
}

/** every property in transition under a root; a @keyframes animation there is an error */
async function animatedProps(page: Page, selector = 'body'): Promise<string[]> {
  const { props, keyframes } = await page.evaluate((sel) => {
    const all = document.querySelector(sel)!.getAnimations({ subtree: true });
    return {
      props: all.flatMap((a) => (a instanceof CSSTransition ? [a.transitionProperty] : [])),
      keyframes: all.filter((a) => !(a instanceof CSSTransition)).length,
    };
  }, selector);
  expect(keyframes, 'no @keyframes animation on a control').toBe(0);
  return [...new Set(props)].sort();
}

/**
 * runs after every animation under a root has finished. A transition caught in a subtree that has
 * just gone content-visibility: hidden stops ticking and never finishes, hence the bound
 */
async function settled(page: Page, selector = 'body') {
  await page.evaluate((sel) => {
    const finished = document
      .querySelector(sel)!
      .getAnimations({ subtree: true })
      .map((a) => a.finished.catch(() => undefined)); // a cancelled transition has settled too
    return Promise.race([Promise.all(finished), new Promise((done) => setTimeout(done, 3000))]);
  }, selector);
}

/** what a --lift-N token resolves to, to compare with a computed filter */
function liftFilter(page: Page, n: number): Promise<string> {
  return page.evaluate((lift) => {
    const probe = document.createElement('i');
    probe.style.filter = `var(--lift-${lift})`;
    document.body.append(probe);
    const filter = getComputedStyle(probe).filter;
    probe.remove();
    return filter;
  }, n);
}

test('the motion tokens are there, and reduced motion takes them away', async ({ page }) => {
  await open(page);
  const read = () =>
    page.evaluate(() => {
      const root = getComputedStyle(document.documentElement);
      const body = getComputedStyle(document.body);
      return {
        swing: root.getPropertyValue('--dur-swing').trim(),
        delta: root.getPropertyValue('--swing-delta').trim(),
        stagger: root.getPropertyValue('--stagger').trim(),
        ease: root.getPropertyValue('--ease-swing').trim(),
        press: body.getPropertyValue('--press-shift').trim(),
      };
    });
  const day = await read();
  expect(day.swing).toBe('2s');
  expect(parseFloat(day.delta), 'minified, so .6deg').toBe(0.6);
  expect(day.stagger).toBe('60ms');
  expect(day.ease).toMatch(/^linear\(0, /);
  expect(day.press, 'away from the light, by day right and down').toMatch(/^calc\(0?\.55 \* 1px\)/);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const reduced = await read();
  expect(parseFloat(reduced.swing)).toBe(0.01);
  expect(parseFloat(reduced.stagger)).toBe(0);
});

test('nothing outside the allowed list is in transition on a fresh page', async ({ page }) => {
  await open(page);
  await slowMotion(page);
  for (const prop of await animatedProps(page)) expect(ALLOWED.has(prop), prop).toBe(true);
});

test.describe('button', () => {
  const button = '#button .paper-button';
  const lift = `${button} > .paper-button__lift`;

  /** how the button sits now: its own move and tilt, the shadow its static span casts */
  const pose = (page: Page, selector = button) =>
    page.evaluate((sel) => {
      const el = document.querySelector(sel)!;
      const css = getComputedStyle(el);
      return {
        translate: css.translate,
        rotate: css.rotate,
        filter: getComputedStyle(el.querySelector('.paper-button__lift')!).filter,
        duration: css.transitionDuration,
        outline: css.outlineStyle,
      };
    }, selector);

  test.describe('with a mouse', () => {
    test.skip(({ isMobile }) => isMobile, 'a phone has no hover');

    test('hover lifts the button toward the light, flat, without moving its neighbours', async ({
      page,
    }) => {
      await open(page);
      const neighbour = page.locator('#button .lab-motion__neighbour');
      const before = await neighbour.boundingBox();
      await page.hover(button);
      await settled(page, button);
      const now = await pose(page);
      expect(now.translate).toBe('-1.1px -1.7px');
      expect(now.rotate).toBe('0deg');
      expect(now.filter).toBe(await liftFilter(page, 3));
      expect(await neighbour.boundingBox()).toEqual(before);
    });

    test('the flipped light moves it the other way', async ({ page }) => {
      await open(page);
      await page.hover('#flip .paper-button');
      await settled(page, '#flip .paper-button');
      expect((await pose(page, '#flip .paper-button')).translate).toBe('1.1px -1.7px');
    });

    test('keyboard focus moves the paper as hover does and keeps the ring', async ({ page }) => {
      await open(page);
      for (let i = 0; i < 30; i++) {
        await page.keyboard.press('Tab');
        const focused = await page.evaluate(
          (sel) => document.activeElement === document.querySelector(sel),
          button,
        );
        if (focused) break;
      }
      await settled(page, button);
      const now = await pose(page);
      expect(now.translate).toBe('-1.1px -1.7px');
      expect(now.rotate).toBe('0deg');
      expect(now.filter).toBe(await liftFilter(page, 3));
      expect(now.outline).toBe('solid');
    });

    test('a press goes away from the light, on lift 1, in dur-instant', async ({ page }) => {
      await open(page);
      await page.hover(button);
      await settled(page, button);
      await page.mouse.down();
      await settled(page, button);
      const now = await pose(page);
      await page.mouse.up();
      expect(now.translate).toBe('0.55px 0.85px');
      expect(now.duration).toBe('0.09s');
      expect(now.filter).toBe(await liftFilter(page, 1));
    });

    test('only translate and rotate animate; the shadow is switched', async ({ page }) => {
      await open(page);
      await slowMotion(page);
      await page.hover(button);
      const props = await animatedProps(page, button);
      expect(props).toEqual(['rotate', 'translate']);
      const onLift = await page.evaluate(
        (sel) => document.querySelector(sel)!.getAnimations().length,
        lift,
      );
      expect(onLift).toBe(0);
    });
  });

  test.describe('on touch', () => {
    test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

    test('a tap leaves nothing lifted', async ({ page }) => {
      await open(page);
      const rest = await pose(page);
      await page.tap(button);
      // the browser holds :active a moment after the finger is gone, then the paper comes back
      const atRest = await liftFilter(page, 2);
      await expect
        .poll(async () => {
          const { translate, rotate, filter } = await pose(page);
          return [translate, rotate, filter];
        })
        .toEqual([rest.translate, rest.rotate, atRest]);
    });
  });
});

test.describe('links', () => {
  test.skip(({ isMobile }) => isMobile, 'a phone has no hover');

  const look = (page: Page, selector: string) =>
    page.evaluate((sel) => {
      const el = document.querySelector(sel)!;
      const css = getComputedStyle(el);
      return {
        decoration: css.textDecorationLine,
        image: css.backgroundImage,
        duration: css.transitionDuration,
        clone: css.boxDecorationBreak,
        color: css.color,
        rects: el.getClientRects().length,
        running: el.getAnimations().length,
      };
    }, selector);

  test('a text link swaps its underline for the wave at once, and nothing moves', async ({
    page,
  }) => {
    await open(page);
    const link = '#links .lab-motion__text a:nth-of-type(1)';
    const next = page.locator('#links .lab-motion__after');
    const [widthBefore, nextBefore] = [
      (await page.locator(link).boundingBox())!.width,
      await next.boundingBox(),
    ];
    expect((await look(page, link)).decoration).toBe('underline');
    await page.hover(link);
    const now = await look(page, link);
    expect(now.decoration).toBe('none');
    expect(now.image).toContain('underline-1');
    expect(now.duration).toBe('0s');
    expect(now.running).toBe(0);
    expect((await page.locator(link).boundingBox())!.width).toBe(widthBefore);
    expect(await next.boundingBox()).toEqual(nextBefore);
  });

  test('focus and active show the wave too; the three variants take turns', async ({ page }) => {
    await open(page);
    const nth = (n: number) => `#links .lab-motion__text a:nth-of-type(${n})`;
    await page.locator(nth(1)).focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    expect((await look(page, nth(1))).image, 'keyboard focus').toContain('underline-1');
    await page.hover(nth(2));
    expect((await look(page, nth(2))).image).toContain('underline-2');
    await page.hover(nth(3));
    await page.mouse.down();
    expect((await look(page, nth(3))).image, 'while pressed').toContain('underline-3');
    await page.mouse.up();
  });

  test('a link on dark paper takes the on-dark tile, on a light piece in dark paper the navy one', async ({
    page,
  }) => {
    await open(page);
    const probe = (value: string) =>
      page.evaluate((v) => {
        const el = document.createElement('i');
        el.style.color = v;
        document.body.append(el);
        const color = getComputedStyle(el).color;
        el.remove();
        return color;
      }, value);
    const dark = '#links .lab-motion__dark > .m__lift > .m__paper > p a';
    const light = '#links .lab-motion__on-dark-light a';
    await page.hover(dark);
    expect((await look(page, dark)).image).toContain('underline-on-dark-1');
    expect((await look(page, dark)).color, 'readable on navy').toBe(
      await probe('var(--color-on-dark)'),
    );
    await page.hover(light);
    expect((await look(page, light)).image).toMatch(/underline-1/);
    expect((await look(page, light)).color).toBe(await probe('var(--ink-navy)'));
  });

  test('the text around a link on dark paper reads too, and a light piece goes back to the ink', async ({
    page,
  }) => {
    await open(page);
    const ink = (sel: string) =>
      page.evaluate((s) => getComputedStyle(document.querySelector(s)!).color, sel);
    const probe = (value: string) =>
      page.evaluate((v) => {
        const el = document.createElement('i');
        el.style.color = v;
        document.body.append(el);
        const color = getComputedStyle(el).color;
        el.remove();
        return color;
      }, value);
    expect(await ink('#links .lab-motion__dark > .m__lift > .m__paper > p')).toBe(
      await probe('var(--color-on-dark)'),
    );
    expect(await ink('#links .lab-motion__on-dark-light p')).toBe(await probe('var(--color-text)'));
  });

  test('a link keeps the space before it across a line break in the source', async ({ page }) => {
    await open(page);
    const text = await page.locator('#links .lab-motion__text').innerText();
    expect(text.replace(/\s+/g, ' ')).toContain('s sebou v seznamu');
  });

  test('a link over two lines keeps the wave on both', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    const long = '#links .lab-motion__long a';
    expect((await look(page, long)).rects).toBe(2);
    await page.hover(long, { position: { x: 4, y: 4 } });
    const now = await look(page, long);
    expect(now.clone).toBe('clone');
    expect(now.image).toContain('underline');
    expect(now.rects).toBe(2);
  });

  test('a UI link fades in its wave and only that', async ({ page }) => {
    await open(page);
    await slowMotion(page);
    const link = '#ui-links .ui-link:nth-of-type(2)';
    const before = await page.locator(link).boundingBox();
    await page.hover(link);
    const moved = await page.locator(link).boundingBox();
    expect(await animatedProps(page, '#ui-links')).toEqual(['opacity']);
    const after = await page.evaluate((sel) => {
      const css = getComputedStyle(document.querySelector(sel)!, '::after');
      return { position: css.position, image: css.backgroundImage };
    }, link);
    expect(after.position).toBe('absolute');
    expect(after.image).toContain('underline-2');
    expect([moved!.width, moved!.height], 'hovering scrolls it into view, nothing else').toEqual([
      before!.width,
      before!.height,
    ]);
  });
});

test.describe('a print as a link', () => {
  const print = (fastener: string) => `.m-instax.is-link.fastener-${fastener}`;

  test.describe('with a mouse', () => {
    test.skip(({ isMobile }) => isMobile, 'a phone has no hover');

    /** where the fastener and the far corner of the frame are now */
    const marks = (page: Page, fastener: string) =>
      page.evaluate((sel) => {
        const fig = document.querySelector(sel)!;
        const f = fig.querySelector('.m__fastener')!.getBoundingClientRect();
        const frame = fig.querySelector('.m__frame')!.getBoundingClientRect();
        return {
          x: f.left + f.width / 2,
          y: f.top + f.height / 2,
          bottom: frame.bottom,
          rotate: getComputedStyle(fig).rotate,
          scale: getComputedStyle(fig).scale,
        };
      }, print(fastener));

    for (const fastener of ['tape', 'washi', 'pin', 'clip']) {
      test(`hover keeps the ${fastener} where it is and leaves the tilt alone`, async ({
        page,
      }) => {
        await open(page);
        await page.locator(print(fastener)).scrollIntoViewIfNeeded();
        const before = await marks(page, fastener);
        await page.hover(`${print(fastener)} > .m__link`);
        await settled(page, print(fastener));
        const after = await marks(page, fastener);
        expect(after.scale).toBe('1.015');
        expect(after.rotate).toBe(before.rotate);
        expect(Math.hypot(after.x - before.x, after.y - before.y)).toBeLessThanOrEqual(0.5);
        expect(after.bottom - before.bottom).toBeGreaterThanOrEqual(1);
      });
    }

    test('the shadow swaps two static layers, opacity only', async ({ page }) => {
      await open(page);
      const sel = print('tape');
      const layers = () =>
        page.evaluate((s) => {
          const fig = document.querySelector(s)!;
          const pseudo = (p: string) => getComputedStyle(fig, p);
          const lay = document.createElement('i');
          lay.style.boxShadow = 'var(--sheet-lift-3)';
          fig.append(lay);
          const lift3 = getComputedStyle(lay).boxShadow;
          lay.remove();
          return {
            frame: getComputedStyle(fig.querySelector('.m__frame')!).boxShadow,
            before: pseudo('::before').opacity,
            after: pseudo('::after').opacity,
            cast: pseudo('::after').boxShadow,
            lift3,
          };
        }, sel);
      const rest = await layers();
      expect(rest.frame).toBe('none');
      expect(rest.before).toBe('1');
      expect(rest.after).toBe('0');
      expect(rest.cast).toBe(rest.lift3);
      await slowMotion(page);
      await page.hover(`${sel} > .m__link`);
      const props = await animatedProps(page, sel);
      expect(props).toEqual(['opacity', 'scale']);
    });

    test('keyboard focus does what hover does, with a whole ring', async ({ page }) => {
      await open(page);
      const sel = print('pin');
      await page.locator(`${sel} > .m__link`).focus();
      await page.keyboard.press('Shift+Tab');
      await page.keyboard.press('Tab');
      await settled(page, sel);
      const s = await page.evaluate((f) => {
        const fig = document.querySelector(f)!;
        return {
          outline: getComputedStyle(fig.querySelector('.m__link')!).outlineStyle,
          scale: getComputedStyle(fig).scale,
          after: getComputedStyle(fig, '::after').opacity,
        };
      }, sel);
      expect(s).toEqual({ outline: 'solid', scale: '1.015', after: '1' });
    });
  });

  test('hardware over the link is inert: its centre belongs to the link', async ({ page }) => {
    await open(page);
    for (const fastener of ['tape', 'washi', 'pin', 'clip']) {
      await page.locator(print(fastener)).scrollIntoViewIfNeeded();
      const owner = await page.evaluate((sel) => {
        const f = document.querySelector(`${sel} .m__fastener`)!.getBoundingClientRect();
        // tape sits half over the print's top edge: its lower half is what lies over the print
        const hit = document.elementFromPoint(f.left + f.width / 2, f.top + f.height * 0.75)!;
        return hit.matches('.m__link');
      }, print(fastener));
      expect(owner, fastener).toBe(true);
    }
  });
});

test.describe('a photo on the line', () => {
  const photo = '#clothesline .m-instax.is-link:nth-of-type(2)';
  const link = `${photo} > .m__link`;
  const degrees = (page: Page, sel: string) =>
    page.evaluate((s) => parseFloat(getComputedStyle(document.querySelector(s)!).rotate), sel);

  /** freezes the running rotate transition at a moment of its curve, and reads the angle */
  const seek = (page: Page, sel: string, ms: number) =>
    page.evaluate(
      ([s, at]) => {
        const el = document.querySelector(s as string)!;
        const swing = el
          .getAnimations()
          .find((a) => a instanceof CSSTransition && a.transitionProperty === 'rotate')!;
        swing.pause();
        swing.currentTime = at as number;
        return parseFloat(getComputedStyle(el).rotate);
      },
      [sel, ms],
    );

  const sign = (page: Page, sel: string) =>
    page.evaluate(
      (s) => Number(getComputedStyle(document.querySelector(s)!).getPropertyValue('--tilt-sign')),
      sel,
    );

  test.describe('with a mouse', () => {
    test.skip(({ isMobile }) => isMobile, 'a phone has no hover');

    test('a photo on the line swings about its peg: 2° and back, settling at Δ .6°', async ({
      page,
    }) => {
      await open(page);
      await page.locator(photo).scrollIntoViewIfNeeded();
      const rest = await degrees(page, photo);
      const dir = await sign(page, photo);
      await page.hover(link);
      expect(await animatedProps(page, photo)).toEqual(['opacity', 'rotate']);
      expect(await seek(page, photo, 261)).toBeCloseTo(rest + 2 * dir, 1);
      const end = await page.evaluate((s) => {
        const el = document.querySelector(s)!;
        for (const a of el.getAnimations({ subtree: false })) a.finish();
        const css = getComputedStyle(el);
        return { rotate: parseFloat(css.rotate), scale: css.scale };
      }, photo);
      expect(end.rotate).toBeCloseTo(rest + 0.6 * dir, 2);
      expect(end.scale, 'on the line it swings, it does not grow').toBe('none');
    });

    test('the peg stays put while the photo swings', async ({ page }) => {
      await open(page);
      await page.locator(photo).scrollIntoViewIfNeeded();
      const marks = () =>
        page.evaluate((s) => {
          const fig = document.querySelector(s)!;
          const peg = fig.querySelector('.m__fastener')!.getBoundingClientRect();
          // a box around a turned print barely shows its turn: a point in its far corner does
          let far = fig.querySelector<HTMLElement>('.far-corner');
          if (!far) {
            far = document.createElement('i');
            far.className = 'far-corner';
            far.style.cssText = 'position:absolute;left:0;bottom:0;width:1px;height:1px';
            fig.append(far);
          }
          const corner = far.getBoundingClientRect();
          return {
            x: peg.left + peg.width / 2,
            y: peg.top + peg.height / 2,
            cornerX: corner.left,
            cornerY: corner.top,
          };
        }, photo);
      const before = await marks();
      await page.hover(link);
      await seek(page, photo, 261);
      const peak = await marks();
      expect(Math.hypot(peak.x - before.x, peak.y - before.y)).toBeLessThanOrEqual(1);
      expect(
        Math.hypot(peak.cornerX - before.cornerX, peak.cornerY - before.cornerY),
      ).toBeGreaterThanOrEqual(3);
    });

    test('leaving in mid swing does not snap, and does not swing wider going back', async ({
      page,
    }) => {
      await open(page);
      await page.locator(photo).scrollIntoViewIfNeeded();
      const rest = await degrees(page, photo);
      await page.evaluate((s) => {
        const el = document.querySelector(s)!;
        const seen: Array<[number, number]> = [];
        const read = (now: number) => {
          seen.push([now, parseFloat(getComputedStyle(el).rotate)]);
          requestAnimationFrame(read);
        };
        requestAnimationFrame(read);
        (window as unknown as { seen: typeof seen }).seen = seen;
      }, photo);
      await page.hover(link);
      await page.waitForTimeout(250);
      await page.mouse.move(0, 0);
      await page.waitForTimeout(400);
      const seen = await page.evaluate(
        () => (window as unknown as { seen: Array<[number, number]> }).seen,
      );
      let largest = 0;
      let widest = 0;
      seen.forEach(([now, angle], i) => {
        widest = Math.max(widest, Math.abs(angle - rest));
        if (i === 0) return;
        // a dropped frame in a headless browser is not a snap: step per 60 Hz frame
        const frames = Math.max(1, (now - seen[i - 1][0]) / 16.7);
        largest = Math.max(largest, Math.abs(angle - seen[i - 1][1]) / frames);
      });
      expect(seen.length).toBeGreaterThan(5);
      expect(largest, 'largest step per frame').toBeLessThanOrEqual(1);
      expect(widest, 'never past the 2° of the swing').toBeLessThanOrEqual(2.05);
    });

    test('under the flipped light the swing is the same and the shadow turns', async ({ page }) => {
      await open(page);
      const flipped = '#flip .m-instax.is-link';
      await page.locator(flipped).scrollIntoViewIfNeeded();
      const rest = await degrees(page, flipped);
      const dir = await sign(page, flipped);
      await page.hover(`${flipped} > .m__link`);
      expect(await seek(page, flipped, 261)).toBeCloseTo(rest + 2 * dir, 1);
      const shadow = await page.evaluate(
        (s) => getComputedStyle(document.querySelector(s)!, '::after').boxShadow,
        flipped,
      );
      const offsets = [...shadow.matchAll(/\) (-?[\d.]+)px/g)].map((m) => Number(m[1]));
      expect(Math.min(...offsets), shadow).toBeLessThan(0);
    });
  });

  test.describe('on touch', () => {
    test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

    test('a tap does not swing it', async ({ page }) => {
      await open(page);
      await page.locator(photo).scrollIntoViewIfNeeded();
      await page.evaluate(() =>
        document.addEventListener('click', (event) => event.preventDefault()),
      );
      const rest = await degrees(page, photo);
      await page.tap(link);
      await page.evaluate(() => new Promise(requestAnimationFrame));
      expect(await animatedProps(page, photo)).not.toContain('rotate');
      expect(await degrees(page, photo)).toBe(rest);
    });
  });
});

test.describe('FAQ', () => {
  const first = '#faq .faq:nth-of-type(1)';
  const second = '#faq .faq:nth-of-type(2)';

  test('opening unfolds by block-size and the answer settles in', async ({ page }) => {
    await open(page);
    await slowMotion(page);
    await page.click(`${first} > .faq__tab`);
    await expect.poll(() => animatedProps(page, '#faq')).toContain('opacity');
    const props = await animatedProps(page, '#faq');
    for (const prop of ['opacity', 'translate']) expect(props).toContain(prop);
    // Chromium does not list a transition on ::details-content in getAnimations(): the block-size
    // itself shows it, neither closed nor full and still growing
    const height = () =>
      page.evaluate(
        (sel) =>
          parseFloat(getComputedStyle(document.querySelector(sel)!, '::details-content').blockSize),
        first,
      );
    const early = await height();
    await page.waitForTimeout(150);
    const later = await height();
    expect(later).toBeGreaterThan(early);
    for (const prop of props) {
      expect(['block-size', 'content-visibility', 'opacity', 'translate']).toContain(prop);
    }
  });

  test('open it holds its full height; closed it takes none and the page below moves back', async ({
    page,
  }) => {
    await open(page);
    // against the card above, since the click scrolls the page
    const below = () =>
      page.evaluate(
        ([a, b]) =>
          document.querySelector(b)!.getBoundingClientRect().top -
          document.querySelector(a)!.getBoundingClientRect().top,
        [first, second],
      );
    const height = () =>
      page.locator(`${first} .faq__answer`).evaluate((el) => el.getBoundingClientRect().height);
    const closed = await below();
    await page.click(`${first} > .faq__tab`);
    // polled: settled() cannot wait for it, getAnimations() does not list ::details-content
    const answer = await height();
    expect(answer).toBeGreaterThan(20);
    await expect.poll(async () => (await below()) - closed).toBeGreaterThanOrEqual(answer - 1);
    await page.click(`${first} > .faq__tab`);
    await expect.poll(async () => Math.round(await below())).toBe(Math.round(closed));
  });

  test('the card is a rectangle with a soft radius and a box-shadow', async ({ page }) => {
    await open(page);
    const s = await page.evaluate((sel) => {
      const css = getComputedStyle(document.querySelector(sel)!);
      const probe = document.createElement('i');
      probe.style.borderRadius = 'var(--rounded-soft)';
      probe.style.boxShadow = 'var(--sheet-lift-1)';
      document.body.append(probe);
      const want = getComputedStyle(probe);
      const out = {
        clip: css.clipPath,
        filter: css.filter,
        radius: css.borderTopLeftRadius === want.borderTopLeftRadius,
        shadow: css.boxShadow === want.boxShadow,
      };
      probe.remove();
      return out;
    }, first);
    expect(s).toEqual({ clip: 'none', filter: 'none', radius: true, shadow: true });
  });

  test.describe('with a mouse', () => {
    test.skip(({ isMobile }) => isMobile, 'a phone has no hover');

    test('the tab lifts toward the light; the card shadow is switched', async ({ page }) => {
      await open(page);
      await page.hover(`${first} > .faq__tab`);
      const s = await page.evaluate((sel) => {
        const card = document.querySelector(sel)!;
        const probe = document.createElement('i');
        probe.style.boxShadow = 'var(--sheet-lift-2)';
        document.body.append(probe);
        const lift2 = getComputedStyle(probe).boxShadow;
        probe.remove();
        return {
          shadow: getComputedStyle(card).boxShadow === lift2,
          onCard: card.getAnimations().length,
        };
      }, first);
      expect(s).toEqual({ shadow: true, onCard: 0 });
      await settled(page, first);
      expect(
        await page.evaluate(
          (sel) => getComputedStyle(document.querySelector(`${sel} > .faq__tab`)!).translate,
          first,
        ),
      ).toBe('-0.55px -0.85px');
    });
  });

  test('it works from the keyboard', async ({ page }) => {
    await open(page);
    const opened = () => page.locator(first).evaluate((el: HTMLDetailsElement) => el.open);
    await page.locator(`${first} > .faq__tab`).focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    expect(
      await page.evaluate(
        (sel) => getComputedStyle(document.querySelector(`${sel} > .faq__tab`)!).outlineStyle,
        first,
      ),
    ).toBe('solid');
    await page.keyboard.press('Enter');
    expect(await opened()).toBe(true);
    await page.keyboard.press('Enter');
    expect(await opened()).toBe(false);
  });
});

test.describe('mobile menu', () => {
  const toggle = '#menu .paper-button';
  const nav = '#lab-menu';

  test('the sheet drops in and each item swings once, 60 ms after the last', async ({ page }) => {
    await open(page);
    await slowMotion(page);
    await page.click(toggle);
    await expect.poll(() => animatedProps(page, '#menu')).toContain('rotate');
    const props = await animatedProps(page, '#menu');
    for (const prop of ['translate', 'opacity', 'rotate']) expect(props).toContain(prop);
    for (const prop of props) {
      expect(['translate', 'opacity', 'display', 'overlay', 'rotate']).toContain(prop);
    }
    const s = await page.evaluate((sel) => {
      const menu = document.querySelector(sel)!;
      return {
        delays: [...menu.querySelectorAll('.paper-menu__item')].map(
          (item) => getComputedStyle(item).transitionDelay,
        ),
        still: [
          ...menu.querySelector('.paper-menu__lift')!.getAnimations(),
          ...menu.querySelector('.paper-menu__sheet')!.getAnimations(),
        ].length,
        waves: [...menu.querySelectorAll('.ui-link')].map(
          (link) => getComputedStyle(link, '::after').backgroundImage,
        ),
      };
    }, nav);
    expect(s.delays).toEqual(['0s', '0.06s', '0.12s']);
    expect(s.still, 'the mask and the filter sit still').toBe(0);
    expect(s.waves[1], 'the waves take turns in a list too').toContain('underline-2');
  });

  test('it opens with JavaScript off', async ({ browser }, testInfo) => {
    const context = await browser.newContext({
      baseURL: testInfo.project.use.baseURL,
      javaScriptEnabled: false,
    });
    const page = await context.newPage();
    await page.goto('/lab/motion');
    await expect(page.locator(nav)).toBeHidden();
    await page.click(toggle);
    await expect(page.locator(nav)).toBeVisible();
    await context.close();
  });

  test('Escape closes it, returns the focus and leaves nothing to click', async ({ page }) => {
    await open(page);
    await page.click(toggle);
    await expect(page.locator(nav)).toBeVisible();
    await page.keyboard.press('Tab');
    expect(
      await page.evaluate(
        (sel) => document.querySelector(sel)!.contains(document.activeElement),
        nav,
      ),
      'the menu comes next in the tab order',
    ).toBe(true);
    await page.keyboard.press('Escape');
    expect(
      await page.evaluate((sel) => document.activeElement === document.querySelector(sel), toggle),
    ).toBe(true);
    await expect
      .poll(() =>
        page.evaluate((sel) => getComputedStyle(document.querySelector(sel)!).display, nav),
      )
      .toBe('none');
  });

  test('a click outside closes it', async ({ page }) => {
    await open(page);
    await page.click(toggle);
    await expect(page.locator(nav)).toBeVisible();
    const size = page.viewportSize()!;
    await page.mouse.click(size.width / 2, size.height - 8);
    await expect(page.locator(nav)).toBeHidden();
  });

  test('swinging items make no scrollbars at 390 px', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    await page.click(toggle);
    await page.waitForTimeout(260);
    const s = await page.evaluate((sel) => {
      const menu = document.querySelector(sel)!;
      const root = document.documentElement;
      return {
        menu: menu.scrollWidth - menu.clientWidth,
        page: root.scrollWidth - root.clientWidth,
      };
    }, nav);
    expect(s.menu).toBeLessThanOrEqual(0);
    expect(s.page).toBeLessThanOrEqual(0);
  });
});

test.describe('field', () => {
  const control = '#fields .field:nth-of-type(1) .field__control';
  const line = '#fields .field:nth-of-type(1) .field__line';
  const pen = '#fields .field:nth-of-type(1) .field__pen';

  const resolved = (page: Page, value: string) =>
    page.evaluate((v) => {
      const el = document.createElement('i');
      el.style.color = v;
      document.body.append(el);
      const color = getComputedStyle(el).color;
      el.remove();
      return color;
    }, value);

  const css = (page: Page, sel: string) =>
    page.evaluate((s) => {
      const c = getComputedStyle(document.querySelector(s)!);
      return {
        scale: c.scale,
        origin: c.transformOrigin,
        height: c.blockSize,
        color: c.backgroundColor,
        translate: c.translate,
      };
    }, sel);

  test('focus draws the pen from the left and the line stays', async ({ page }) => {
    await open(page);
    const lineBefore = await css(page, line);
    await slowMotion(page);
    await page.focus(control);
    expect(await animatedProps(page, '#fields')).toEqual(['scale']);
    await page.evaluate(
      (s) =>
        document
          .querySelector(s)!
          .getAnimations()
          .forEach((a) => a.finish()),
      pen,
    );
    const drawn = await css(page, pen);
    expect(drawn.scale).toBe('1');
    expect(drawn.origin.startsWith('0px')).toBe(true);
    expect(drawn.height).toBe('3px');
    expect(drawn.color).toBe(await resolved(page, 'var(--ink-navy)'));
    expect(await css(page, line)).toEqual(lineBefore);
    expect(lineBefore.height).toBe('2px');
    expect(lineBefore.color).toBe(await resolved(page, 'var(--ink-soft)'));
  });

  test('an invalid field turns danger at once and does not shake', async ({ page }) => {
    await open(page);
    await page.fill(control, 'x');
    await page.fill(control, '');
    await page.evaluate((s) => (document.querySelector(s) as HTMLElement).blur(), control);
    const now = await css(page, line);
    expect(now.color).toBe(await resolved(page, 'var(--color-danger)'));
    expect(
      await page.evaluate((s) => document.querySelector(s)!.getAnimations().length, line),
    ).toBe(0);
    expect(
      await page.evaluate(
        (s) => getComputedStyle(document.querySelector(s)!.closest('.field')!).translate,
        line,
      ),
    ).toBe('none');
  });

  test('in forced colours the focus still shows', async ({ page }) => {
    await open(page);
    await page.emulateMedia({ forcedColors: 'active' });
    await page.focus(control);
    expect(
      await page.evaluate(
        (s) => getComputedStyle(document.querySelector(s)!).outlineStyle,
        control,
      ),
    ).toBe('solid');
  });

  test('the control does not zoom the page on iOS', async ({ page }) => {
    await open(page);
    const size = await page.evaluate(
      (s) => parseFloat(getComputedStyle(document.querySelector(s)!).fontSize),
      control,
    );
    expect(size).toBeGreaterThanOrEqual(16);
  });
});

test.describe('the whole catalogue', () => {
  const CONTROLS = 'a, button, summary, input';
  const toCentre = (page: Page, sel: string, i: number) =>
    page.evaluate(
      ([s, n]) => {
        const el = document.querySelectorAll(s as string)[n as number];
        el.scrollIntoView({ block: 'center', behavior: 'instant' });
        const r = el.getBoundingClientRect();
        return { visible: el.checkVisibility(), x: r.x + r.width / 2, y: r.y + r.height / 2 };
      },
      [sel, i],
    );
  const frames = (page: Page) =>
    page.evaluate(
      () =>
        new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(0)))),
    );

  test.describe('with a mouse', () => {
    test.skip(({ isMobile }) => isMobile, 'a phone has no hover');

    test('every control on lab/motion animates only what the spec allows', async ({ page }) => {
      await open(page);
      await slowMotion(page);
      // the press is what is being read here, not where the click would go
      await page.evaluate(() =>
        document.addEventListener('click', (event) => event.preventDefault(), true),
      );
      const check = async (label: string) => {
        for (const prop of await animatedProps(page)) expect(ALLOWED.has(prop), label).toBe(true);
      };
      const count = await page.locator(CONTROLS).count();
      expect(count).toBeGreaterThan(15);
      for (let i = 0; i < count; i++) {
        const at = await toCentre(page, CONTROLS, i);
        if (!at.visible) continue;
        await page.mouse.move(at.x, at.y);
        await check(`hover ${i}`);
        await page.locator(CONTROLS).nth(i).focus();
        await check(`focus ${i}`);
        await page.mouse.down();
        await check(`press ${i}`);
        await page.mouse.up();
        await check(`release ${i}`);
      }
    });

    test('apart from the FAQ, no control moves its neighbours', async ({ page }) => {
      await open(page);
      const count = await page.locator(CONTROLS).count();
      const neighbour = (i: number) =>
        page.evaluate(
          ([s, n]) => {
            const el = document.querySelectorAll(s as string)[n as number];
            if (el.closest('.faq')) return null;
            const next = (el.closest('.m') ?? el).nextElementSibling;
            if (!next) return null;
            const r = next.getBoundingClientRect();
            return [r.x, r.y, r.width, r.height];
          },
          [CONTROLS, i],
        );
      let compared = 0;
      for (let i = 0; i < count; i++) {
        const at = await toCentre(page, CONTROLS, i);
        if (!at.visible) continue;
        await page.mouse.move(0, 0);
        await settled(page);
        const before = await neighbour(i);
        if (!before) continue;
        await page.mouse.move(at.x, at.y);
        await frames(page);
        expect(await neighbour(i), `control ${i}`).toEqual(before);
        compared++;
      }
      expect(compared).toBeGreaterThan(5);
    });

    test('reduced motion: everything lands at once', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await open(page);
      // a .01 ms transition still shows as running until the next frames tick (an opened FAQ starts
      // one a frame later), so what is measured is that nothing has any length left to run
      const landed = async (label: string) => {
        const longest = await page.evaluate(() =>
          Math.max(
            0,
            ...document.getAnimations().map((a) => {
              const { duration, delay } = a.effect!.getTiming();
              return Number(duration) + (delay ?? 0);
            }),
          ),
        );
        expect(longest, label).toBeLessThanOrEqual(0.01);
        await expect
          .poll(
            () =>
              page.evaluate(
                () => document.getAnimations().filter((a) => a.playState === 'running').length,
              ),
            { message: label, timeout: 1000 },
          )
          .toBe(0);
      };
      const css = (sel: string, pseudo?: string) =>
        page.evaluate(
          ([s, p]) => {
            const c = getComputedStyle(document.querySelector(s as string)!, p as string);
            return {
              translate: c.translate,
              scale: c.scale,
              rotate: c.rotate,
              opacity: c.opacity,
              image: c.backgroundImage,
              block: c.blockSize,
            };
          },
          [sel, pseudo ?? ''],
        );

      await page.hover('#button .paper-button');
      await landed('button');
      expect((await css('#button .paper-button')).translate).toBe('-1.1px -1.7px');

      await page.hover('#links .lab-motion__text a');
      await landed('link');
      expect((await css('#links .lab-motion__text a')).image).toContain('underline-1');

      const print = '.m-instax.is-link.fastener-tape';
      await page.hover(`${print} > .m__link`);
      await landed('print');
      expect((await css(print)).scale).toBe('1.015');
      expect((await css(print, '::after')).opacity).toBe('1');

      const line = '#clothesline .m-instax.is-link:nth-of-type(2)';
      const rest = parseFloat((await css(line)).rotate);
      const dir = await page.evaluate(
        (s) => Number(getComputedStyle(document.querySelector(s)!).getPropertyValue('--tilt-sign')),
        line,
      );
      await page.hover(`${line} > .m__link`);
      await landed('line');
      expect(parseFloat((await css(line)).rotate)).toBeCloseTo(rest + 0.6 * dir, 2);

      await page.click('#faq .faq:nth-of-type(1) > .faq__tab');
      await landed('FAQ');
      const faq = await page.evaluate(() => ({
        pseudo: parseFloat(
          getComputedStyle(document.querySelector('#faq .faq')!, '::details-content').blockSize,
        ),
        answer: document.querySelector('#faq .faq__answer')!.getBoundingClientRect().height,
      }));
      expect(faq.pseudo).toBeCloseTo(faq.answer, 0);

      await page.focus('#fields .field__control');
      await landed('field');
      expect((await css('#fields .field__pen')).scale).toBe('1');

      await page.click('#menu .paper-button');
      await landed('menu');
      expect((await css('#lab-menu')).opacity).toBe('1');
      expect((await css('#lab-menu .paper-menu__item')).rotate).toBe('0deg');
    });

    test('in the flipped light everything goes the other way', async ({ page }) => {
      await open(page);
      const tab = '#flip .faq__tab';
      await page.hover(tab);
      await settled(page, tab);
      expect(
        await page.evaluate((s) => getComputedStyle(document.querySelector(s)!).translate, tab),
      ).toBe('0.55px -0.85px');
    });
  });

  test('lab/motion runs without a script of its own', async ({ page }) => {
    await open(page);
    expect(await page.evaluate(() => document.scripts.length)).toBe(0);
  });
});

/** Frames for the eye: a review cannot judge a movement from one picture. */
test.describe('frame strips', () => {
  test.beforeEach(() => {
    test.skip(test.info().project.name !== 'desktop-1440', 'one size is enough');
  });

  const seekAll = (page: Page, root: string, ms: number) =>
    page.evaluate(
      ([s, at]) => {
        for (const a of document.querySelector(s as string)!.getAnimations({ subtree: true })) {
          a.pause();
          a.currentTime = at as number;
        }
      },
      [root, ms],
    );
  const shot = (name: string, ms: number) =>
    `lab-shots/motion/${name}-${String(ms).padStart(4, '0')}.png`;

  test('the line', async ({ page }) => {
    await open(page);
    const section = page.locator('#clothesline');
    await section.scrollIntoViewIfNeeded();
    await page.hover('#clothesline .m-instax.is-link:nth-of-type(2) > .m__link');
    for (const ms of [0, 130, 261, 600, 1200]) {
      await seekAll(page, '#clothesline', ms);
      await section.screenshot({ path: shot('line', ms) });
    }
  });

  test('the FAQ', async ({ page }) => {
    await open(page);
    // getAnimations() does not list ::details-content, so it cannot be sought: time runs 10× slower
    await page.addStyleTag({ content: ':root { --dur-base: 3.2s; }' });
    const section = page.locator('#faq');
    await section.scrollIntoViewIfNeeded();
    await page.click('#faq .faq:nth-of-type(1) > .faq__tab');
    const start = Date.now();
    for (const ms of [0, 80, 160, 320]) {
      await page.waitForTimeout(Math.max(0, start + ms * 10 - Date.now()));
      await section.screenshot({ path: shot('faq', ms) });
    }
  });

  test('the menu', async ({ page }) => {
    await open(page);
    await page.click('#menu .paper-button');
    await expect.poll(() => animatedProps(page, '#menu')).toContain('rotate');
    for (const ms of [0, 100, 300, 900]) {
      await seekAll(page, '#menu', ms);
      await page.screenshot({
        path: shot('menu', ms),
        clip: { x: 0, y: 0, width: 520, height: 320 },
      });
    }
  });
});
