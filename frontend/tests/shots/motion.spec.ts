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

/** runs after every animation under a root has finished */
async function settled(page: Page, selector = 'body') {
  await page.evaluate(
    (sel) =>
      Promise.all(
        document
          .querySelector(sel)!
          .getAnimations({ subtree: true })
          .map((a) => a.finished.catch(() => undefined)), // a cancelled transition has settled too
      ),
    selector,
  );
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
      await page.hover('#flip-button .paper-button');
      await settled(page, '#flip-button .paper-button');
      expect((await pose(page, '#flip-button .paper-button')).translate).toBe('1.1px -1.7px');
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
