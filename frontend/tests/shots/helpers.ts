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

/**
 * Stops the page's clock, so the seconds of a page's timers pass only when a test says so (the
 * three calm seconds of a bar, the photos of the cinema), and keeps the browser's own record of how
 * the page was reached: Playwright's fake clock answers it with an empty list, and the head script
 * reads it (`data-arrived-inside`). A test that uses it runs with `fixedClock: false` (base.ts).
 */
export async function stopClock(page: Page, at = new Date('2026-07-15T12:00:00+02:00')) {
  await page.addInitScript(() => {
    const real = performance;
    const getEntriesByType = real.getEntriesByType.bind(real);
    let current = real;
    Object.defineProperty(window, 'performance', {
      configurable: true,
      get: () => current,
      set: (fake: Performance) => {
        fake.getEntriesByType = getEntriesByType;
        current = fake;
      },
    });
  });
  await page.clock.install({ time: at });
  await page.clock.pauseAt(new Date(+at + 1000));
}

/** no cross-fade of day and night lies over the page: a click during one lands on the fade */
export async function calm(page: Page) {
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every(
        (a) => !(a.effect as KeyframeEffect | null)?.pseudoElement?.includes('view-transition'),
      ),
  );
}

/**
 * Opens the pages of a test as a visitor who has closed the cookie note (CookieNote.astro) on an
 * earlier visit: its id is in the stored list of closed notices before the head script reads it.
 * On a first visit the note lies over the foot of the window, fixed, so a test of where things lie
 * on the page, or of what a screenshot of it shows, calls this before it opens a page. The note's
 * own tests (site-notices.spec.ts) open the site as a first visit.
 */
export async function cookieNoteClosed(page: Page) {
  await page.addInitScript(() => {
    try {
      const closed = (localStorage.getItem('notice-closed') ?? '').split(' ').filter(Boolean);
      if (!closed.includes('cookies')) {
        localStorage.setItem('notice-closed', [...closed, 'cookies'].join(' '));
      }
    } catch {
      // about:blank, or a test that has switched the storage off: that test sees the note
    }
  });
}

/** the gear in the bar (P10), which a phone keeps in its menu instead */
export const GEAR = '.site-nav__bar [popovertarget="site-settings"]';

/**
 * Opens the settings as a hand does and returns the form shown: behind the gear in the bar, or on
 * a phone in the menu. On the landing page the bar first comes in with a little scrolling (P30).
 */
export async function openSettings(page: Page): Promise<Locator> {
  if (new URL(page.url()).pathname === '/') {
    await page.evaluate(() => {
      if (window.scrollY < 120) window.scrollTo({ top: 120, behavior: 'instant' });
    });
  }
  const inBar = await page.locator(GEAR).isVisible();
  const popover = page.locator(inBar ? '#site-settings' : '#site-menu');
  if (!(await popover.evaluate((el) => el.matches(':popover-open')))) {
    await calm(page);
    await clickInBar(page, inBar ? GEAR : '.site-nav__toggle');
  }
  const form = popover.locator('form[data-settings]');
  await expect(form).toBeVisible();
  return form;
}

/** one choice in an open copy of the settings, by its words */
export async function choose(form: Locator, name: string) {
  await calm(form.page());
  await form.getByRole('radio', { name, exact: true }).check();
}

/** the width `sizes` tells the browser a picture shows at, at this viewport */
export const sizesInPx = (page: Page, sizes: string) =>
  page.evaluate((sizes) => {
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
  }, sizes);

export { productionDir, productionPage } from '../../tools/lib/production-build';

/**
 * Where the hero's track ends, as hero.ts reckons it: the sheet's top edge passes under the bars,
 * the page's own scroll padding below the window's top (more while the notice is open)
 */
export const trackEnd = (page: Page): Promise<number> =>
  page.evaluate(() => {
    const first = document.querySelector('.first-screen')!;
    const margin = parseFloat(getComputedStyle(first).marginBlockEnd);
    const bars =
      parseFloat(getComputedStyle(document.documentElement).scrollPaddingBlockStart) || 0;
    return Math.floor(first.getBoundingClientRect().bottom + window.scrollY + margin - bars);
  });

/**
 * Waits until the collage has caught up with the scroll (code review G3): the transform and the
 * opacity of every layer stay the same for five frames in a row, at most 3 000 ms. It counts
 * animation frames, which under `stopClock` run only on `page.clock.runFor`: do not use it there.
 */
export async function trackSettled(page: Page): Promise<void> {
  await page.evaluate(
    () =>
      new Promise<void>((done) => {
        const layers = [
          ...document.querySelectorAll(
            '.hero-sky, .hero-sun, .hero-clouds, .hero-sea, .hero-beach, .hero-palm, .hero-group--front',
          ),
        ];
        const read = () =>
          layers
            .map((el) => {
              const style = getComputedStyle(el);
              return `${style.transform}|${style.opacity}`;
            })
            .join(';');
        const started = performance.now();
        let last = read();
        let same = 0;
        const frame = () => {
          const now = read();
          same = now === last ? same + 1 : 0;
          last = now;
          if (same >= 5 || performance.now() - started > 3000) done();
          else requestAnimationFrame(frame);
        };
        requestAnimationFrame(frame);
      }),
  );
}

/**
 * Jumps to a fraction of the hero's track and waits for the collage to arrive: at the end of the
 * track for the hero's own `data-hero-done`, then until the layers stand still.
 */
export async function scrollTrack(page: Page, fraction: number): Promise<void> {
  const end = await trackEnd(page);
  await page.evaluate(
    (top) => window.scrollTo({ top, behavior: 'instant' }),
    Math.round(end * fraction),
  );
  if (fraction === 1) {
    await page.waitForFunction(
      () => document.querySelector('.first-screen')?.hasAttribute('data-hero-done'),
      undefined,
      { timeout: 3000 },
    );
  }
  await trackSettled(page);
}
