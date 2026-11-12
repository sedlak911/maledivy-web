/**
 * The landing page's bar waits above the window and rides in with the first 50 px of scrolling,
 * bound to the scroll in CSS (SiteNav.astro, review P30). Once in, it stays (the owner, 2026-11-10):
 * back at the top the visitor still has the menu and the notice. This only remembers, for this
 * view of the page, that the bar has come; without it the bar simply waits again at the top.
 *
 * The intro (review P30) also ends without a scroll: after four seconds, or at once by a tap, a
 * click or any key (Tab too); all but a key then fade the bar and the notice in (`data-bar-came`). Moving
 * the mouse does not end it. A visitor who came from another page of the site has no intro: the
 * head script marks that (`data-arrived-inside`) and the styles leave the bar alone.
 */
const ARRIVED_PX = 50;

/** drops the timer and the listeners of the intro, once it is over */
let stopIntro: (() => void) | undefined;

function arrived(): void {
  if (window.scrollY < ARRIVED_PX) return;
  stopIntro?.();
  document.documentElement.dataset.barArrived = '';
  window.removeEventListener('scroll', arrived);
}

/** Lets the bar ride in with the first scroll; importing this module does nothing by itself. */
export function initBarArrived(): void {
  window.addEventListener('scroll', arrived, { passive: true });
  // a reload in the middle of the page starts there
  arrived();
}

const ENDS = ['pointerdown', 'touchstart', 'keydown'] as const;

/** Ends the intro by itself after `delayMs`, or at the first tap, click or key. */
export function startIntro(doc: Document, delayMs = 4000): void {
  const html = doc.documentElement;
  if ('arrivedInside' in html.dataset || 'barArrived' in html.dataset) return;
  let timer = 0;
  stopIntro = (): void => {
    window.clearTimeout(timer);
    for (const type of ENDS) doc.removeEventListener(type, end, true);
    stopIntro = undefined;
  };
  const end = (event?: Event): void => {
    stopIntro?.();
    // a scroll got there first: the bar rode in and there is nothing to fade
    if ('barArrived' in html.dataset) return;
    // a key brings the bar at once through :focus-within; asking for the fade as well would make
    // it blink the moment focus leaves the bar
    if (event?.type !== 'keydown') html.dataset.barCame = '';
    html.dataset.barArrived = '';
  };
  timer = window.setTimeout(end, delayMs);
  for (const type of ENDS) doc.addEventListener(type, end, { capture: true, passive: true });
}
