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
