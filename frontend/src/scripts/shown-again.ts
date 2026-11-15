/**
 * A page of the landing shown again after a while: Back out of the browser's back/forward cache,
 * or a tab that was hidden (code review K7). What the visitor did meanwhile on another page or in
 * another tab is stored, and the page catches up with it as a fresh load would. Out of the cache
 * the head script has read the stored choices anew already, on every page (code review Z2): what is
 * left here is what only the landing knows (the real sun, the bar, the hero's loops).
 */

/**
 * Calls `run` whenever the page is shown again, once, and says whether it came out of the cache.
 * Chrome tells a Back by visibilitychange and then pageshow in one go, another browser may tell it
 * the other way round; a page that went into the cache is left to pageshow.
 */
export function onShownAgain(
  run: (fromCache: boolean) => void,
  win: EventTarget = window,
  doc: EventTarget & { readonly visibilityState: string } = document,
): void {
  let cached = false;
  /** it has run since the page was last hidden: Chrome's two events of one Back may come in two tasks */
  let ran = false;
  const once = (fromCache: boolean) => {
    if (ran) return;
    ran = true;
    run(fromCache);
  };
  win.addEventListener('pagehide', (event) => {
    ran = false;
    if ((event as PageTransitionEvent).persisted) cached = true;
  });
  win.addEventListener('pageshow', (event) => {
    if (!(event as PageTransitionEvent).persisted) return;
    cached = false;
    once(true);
  });
  doc.addEventListener('visibilitychange', () => {
    if (doc.visibilityState === 'hidden') ran = false;
    else if (doc.visibilityState === 'visible' && !cached) once(false);
  });
}

/**
 * Calls `run` every `ms` while the page is in front: a tab left open for days catches up on its
 * own, a hidden one waits for onShownAgain.
 */
export function everyWhileVisible(
  run: () => void,
  ms: number,
  doc: { readonly visibilityState: string } = document,
): void {
  setInterval(() => {
    if (doc.visibilityState === 'visible') run();
  }, ms);
}

/**
 * The head script checks the radios of both copies of the settings on every beforetoggle
 * (head.source.ts, showSettings). A page that has changed what they stand for asks it to, as a copy
 * that opens would: an open copy shows the new state at once.
 */
export function showSettingsAgain(): void {
  dispatchEvent(new Event('beforetoggle'));
}
