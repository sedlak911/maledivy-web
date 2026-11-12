/**
 * The landing page's bar and its notice behave as the controls of a video player (review P30, the
 * owner 2026-11-12). The page opens on the bare scene. A move of the mouse or a pen, a tap, a
 * click or any key brings them, and three seconds of calm at the top of the hero take them away
 * again. Below the top they stay as the page's menu. The styles are in SiteNav.astro; this module
 * only says on <html> what is the case:
 *
 * - `data-bar-shown`: they are shown now. Its value is `fade` when they fade in (the mouse, a tap,
 *   the scroll), empty when they are simply there (a key, focus, coming from another page of the
 *   site, Back);
 * - `data-bar-arrived`: they have come at least once in this view of the page, so the ride-in with
 *   the first 50 px of scrolling is over. Without `data-bar-shown` they are gone: faded out, then
 *   above the window, but still there for a screen reader and for focus;
 * - `data-bar-came`: the first time they came without a scroll, so they fade in from nothing.
 *
 * They never go while the mouse is over them, while focus is in them or while a popover of the bar
 * is open (the settings, Informace, a phone's menu); the three seconds start again when that ends.
 * Under reduced motion, without a script or without scroll-driven animations the styles hide
 * nothing, whatever this says. A visitor who came from another page of the site has them at once:
 * the head script marks that (`data-arrived-inside`).
 */
import { onShownAgain } from './shown-again';

/** the top of the hero, where calm takes the bar away; below it the bar stays */
const ARRIVED_PX = 50;
const CALM_MS = 3000;
/** a mouse that only trembles has not moved */
const TREMOR_PX = 4;
const BAR = '.site-nav, .first-screen__notice';

/** how the bar comes: fading in where it is, or simply there */
type Coming = 'pointer' | 'scroll' | 'at once';

/** Shows and hides the bar of the landing page; importing this module does nothing by itself. */
export function initBar(doc: Document = document, calmMs = CALM_MS): void {
  const win = doc.defaultView;
  if (!win || !doc.querySelector('.site-nav')) return;
  const data = doc.documentElement.dataset;
  let timer = 0;
  /** where the mouse was when it last counted */
  let last: { x: number; y: number } | undefined;
  /** the kind of the last pointer: a finger leaves a :hover behind where it tapped */
  let pointer = '';
  /** a pointer went down outside the bar while it could not be seen */
  let revealing = false;
  let below = false;

  const atTop = () => win.scrollY < ARRIVED_PX;
  const inBar = (target: EventTarget | null) =>
    target instanceof Element && target.closest(BAR) !== null;
  const any = (selector: string) => {
    try {
      return doc.querySelector(selector) !== null;
    } catch {
      // a selector the browser does not know (:popover-open): nothing of the kind is open
      return false;
    }
  };
  /** fully in sight: a tap on it is no tap in the dark */
  const inSight = () => {
    const nav = doc.querySelector('.site-nav')!;
    return +win.getComputedStyle(nav).opacity === 1 && nav.getBoundingClientRect().bottom > 0;
  };
  const held = () =>
    (pointer !== 'touch' && any(':is(.site-nav, .first-screen__notice):hover')) ||
    any(':is(.site-nav, .first-screen__notice):focus-within') ||
    any('.site-nav :popover-open');

  const hide = () => {
    timer = 0;
    // what holds the bar starts the calm again when it ends
    if (!atTop() || held()) return;
    delete data.barShown;
    delete data.barCame;
  };
  /** the three seconds start again, at the top of the hero only */
  const calm = () => {
    win.clearTimeout(timer);
    timer = 'barShown' in data && atTop() ? win.setTimeout(hide, calmMs) : 0;
  };
  const show = (coming: Coming) => {
    if (!('barShown' in data)) {
      // the first time without a scroll they come out of nowhere; afterwards they fade in from
      // wherever the fade out has got to
      if (coming === 'pointer' && !('barArrived' in data)) data.barCame = '';
      data.barShown = coming === 'at once' ? '' : 'fade';
      data.barArrived = '';
    }
    calm();
  };

  win.addEventListener(
    'scroll',
    () => {
      if (!atTop()) {
        below = true;
        show('scroll');
      } else if (below) {
        below = false;
        calm();
      }
    },
    { passive: true },
  );
  doc.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      pointer = event.pointerType;
      const here = { x: event.clientX, y: event.clientY };
      if (!last) last = here;
      else if (Math.hypot(here.x - last.x, here.y - last.y) >= TREMOR_PX) {
        last = here;
        show('pointer');
      }
    },
    { capture: true, passive: true },
  );
  doc.addEventListener(
    'pointerdown',
    (event) => {
      pointer = event.pointerType;
      last = { x: event.clientX, y: event.clientY };
      revealing = !inBar(event.target) && !inSight();
      show('pointer');
    },
    { capture: true, passive: true },
  );
  // a tap where the bar is gone brings it, and must neither press what comes under the finger nor
  // take focus there, which would hold the bar
  doc.addEventListener(
    'mousedown',
    (event) => {
      if (revealing && inBar(event.target)) event.preventDefault();
    },
    true,
  );
  doc.addEventListener(
    'click',
    (event) => {
      if (revealing && inBar(event.target)) {
        event.preventDefault();
        event.stopPropagation();
      }
      revealing = false;
    },
    true,
  );
  doc.addEventListener(
    'keydown',
    () => {
      revealing = false;
      show('at once');
    },
    { capture: true, passive: true },
  );
  doc.addEventListener('pointercancel', () => (revealing = false), true);
  // focus from a screen reader or a script comes without a key; and a fade must never start again
  // when focus leaves, or the bar would blink
  doc.addEventListener(
    'focusin',
    (event) => {
      if (!inBar(event.target)) return;
      delete data.barCame;
      show('at once');
    },
    true,
  );
  // what held the bar has ended: focus has left it, or a popover of it has closed
  const released = (event: Event) => {
    if (inBar(event.target)) calm();
  };
  doc.addEventListener('focusout', released, true);
  doc.addEventListener('toggle', released, true);
  // Back out of the browser's cache is a coming from another page of the site as well
  onShownAgain((fromCache) => {
    if (fromCache) show('at once');
  });

  // a reload in the middle of the page starts there
  if (!atTop()) {
    below = true;
    show('scroll');
  } else if ('arrivedInside' in data) show('at once');
}
