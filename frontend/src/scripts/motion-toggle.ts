/**
 * The pause of the hero's loops (WCAG 2.2.2, DESIGN.md § Components → Nastavení). It needs no GSAP:
 * the loops are CSS and read html[data-motion]. The visitor's own pause is Animace in the settings,
 * which the head script stores and puts on <html> before the first paint (head.source.ts), and it
 * tells this module of every change (SETTINGS_MOTION_EVENT). What is left here is a weak browser:
 * it pauses by itself (perf.ts), marked apart and not remembered, unless the visitor has chosen;
 * the visitor's choice, either way, always wins.
 */
import { note } from './diag';
import { browserSigns, WEAK_EVENT, watchFrames, weakByNature } from './perf';
import { onShownAgain, showSettingsAgain } from './shown-again';

export const MOTION_KEY = 'motion-paused';
/** what the head script sends on a change of Animace in the settings */
export const SETTINGS_MOTION_EVENT = 'settings:motion';

/** what the visitor said, if anything */
function remembered(): boolean | null {
  try {
    const stored = localStorage.getItem(MOTION_KEY);
    return stored === null ? null : stored === '1';
  } catch {
    return null;
  }
}

function show(paused: boolean): void {
  if (paused) document.documentElement.dataset.motion = 'paused';
  else delete document.documentElement.dataset.motion;
}

/**
 * Whether the page starts as a weak browser's: the visitor has said nothing, the system does not
 * forbid motion and the browser says it is weak. initMotion pauses on it and initHero builds its
 * timeline without the parallax on it, so the two cannot part ways.
 */
export function weakAtStart(): boolean {
  return (
    remembered() === null &&
    window.matchMedia('(prefers-reduced-motion: no-preference)').matches &&
    weakByNature(browserSigns())
  );
}

/**
 * a weak browser pauses by itself; scene-dom.ts calls it to play one for the lab hero, the dev
 * panel and ?debug (slaby=1)
 */
export function pauseAsWeak(): void {
  show(true);
  document.documentElement.toggleAttribute('data-motion-auto', true);
  document.dispatchEvent(new Event(WEAK_EVENT));
}

/**
 * Animace as the settings make it, but nothing is stored: ?debug plays a choice of the visitor
 * (pohyb=0|1) and the page follows it as it follows the settings
 */
export function chooseMotion(paused: boolean): void {
  show(paused);
  document.documentElement.removeAttribute('data-motion-auto');
  document.dispatchEvent(new Event(SETTINGS_MOTION_EVENT));
}

/** Watches for a weak browser on a page with the hero; importing this module does nothing by itself. */
export function initMotion(): void {
  // only a page with the hero has loops to pause
  if (!document.querySelector('.hero')) return;
  const root = document.documentElement;
  const motionAllowed = window.matchMedia('(prefers-reduced-motion: no-preference)');
  const choice = remembered();
  /** what the storage held when this page last looked, to tell a change from a refused write */
  let seen = choice;
  let decided = choice !== null;
  show(choice ?? false);
  if (choice !== null)
    note('motion', choice ? 'paused: the visitor chose it' : 'runs: the visitor chose it');
  else if (!motionAllowed.matches) note('motion', 'still: the system asks for reduced motion');
  if (!decided && motionAllowed.matches) {
    if (weakAtStart()) {
      note('motion', 'paused: the browser says it is weak', browserSigns());
      pauseAsWeak();
    } else {
      watchFrames(() => {
        if (decided) return;
        note('motion', 'paused: the frames came too slowly');
        pauseAsWeak();
      });
    }
  }

  // the head script has set <html> already; from now on the choice is the visitor's, not a guess
  document.addEventListener(SETTINGS_MOTION_EVENT, () => {
    const paused = root.dataset.motion === 'paused';
    decided = true;
    seen = remembered();
    root.removeAttribute('data-motion-auto');
    note('motion', paused ? 'paused: the visitor chose it' : 'runs: the visitor chose it');
  });

  // Animace chosen on another page or in another tab holds here too once the page is shown again
  // (code review K7): it is told as Animace chosen on this page. Out of the cache the head script
  // has put it on <html> and in the settings already, as on every page (code review Z2), so there
  // is no telling whether it changed, and it is told anyway: whoever hears it only follows
  // data-motion. A tab that has waited gets it here, and the settings show it
  onShownAgain((fromCache) => {
    const stored = remembered();
    // nothing stored, or nothing new since the page looked: a choice the storage refused to
    // write stays (code review Z13), and one made in another tab since comes through
    if (!fromCache && (stored === null || stored === seen)) return;
    seen = stored;
    if (stored === null) return;
    if (!fromCache) {
      const held = root.dataset.motion === 'paused';
      if (stored === held && !root.hasAttribute('data-motion-auto')) return;
      show(stored);
      showSettingsAgain();
    }
    document.dispatchEvent(new Event(SETTINGS_MOTION_EVENT));
  });
}
