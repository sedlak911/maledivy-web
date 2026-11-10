import { expect, type Locator, type Page } from '@playwright/test';

/** every property in transition under a root; a @keyframes animation there is an error */
export async function animatedProps(page: Page, selector = 'body'): Promise<string[]> {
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
export async function settled(page: Page, selector = 'body') {
  await page.evaluate((sel) => {
    const finished = document
      .querySelector(sel)!
      .getAnimations({ subtree: true })
      // an idle loop of the hero never finishes
      .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
      .map((a) => a.finished.catch(() => undefined)); // a cancelled transition has settled too
    return Promise.race([Promise.all(finished), new Promise((done) => setTimeout(done, 3000))]);
  }, selector);
}

/**
 * Clicks a control of the bar where it shows, as a hand does. Playwright's click first scrolls
 * the target into view, and Chrome scrolls a sticky bar to where it sits unstuck: the top of the
 * landing page, where the bar waits for the scroll (P30) and is gone. What its click waits for
 * besides, this waits for too: that the control itself takes the hit, not a view transition over
 * it (the switch of day and night).
 */
export async function clickInBar(page: Page, target: string | Locator) {
  const control = typeof target === 'string' ? page.locator(target) : target;
  await expect(control).toBeInViewport();
  await expect
    .poll(() =>
      control.evaluate((el) => {
        const r = el.getBoundingClientRect();
        return el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
      }),
    )
    .toBe(true);
  const box = (await control.boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
}
