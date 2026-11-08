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
