import { expect, type Page } from '@playwright/test';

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
