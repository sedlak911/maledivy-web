/**
 * The pause of the hero's loops (WCAG 2.2.2, DESIGN.md § Components). It needs no GSAP: the loops
 * are CSS and read html[data-motion]. Under reduced motion nothing runs, so there is nothing to
 * pause and the toggle stays hidden. A weak browser pauses by itself (perf.ts), which is marked
 * apart and not remembered; the visitor's choice, either way, is remembered and always wins.
 */
import { note } from './diag';
import { browserSigns, WEAK_EVENT, watchFrames, weakByNature } from './perf';

const KEY = 'motion-paused';
const root = document.documentElement;
const wrapper = document.querySelector<HTMLElement>('.hero__motion');
const button = wrapper?.querySelector('button');

export function motionPaused(): boolean {
  return root.dataset.motion === 'paused';
}

/** what the visitor said, if anything */
function remembered(): boolean | null {
  try {
    const stored = localStorage.getItem(KEY);
    return stored === null ? null : stored === '1';
  } catch {
    return null;
  }
}

function remember(paused: boolean): void {
  try {
    localStorage.setItem(KEY, paused ? '1' : '0');
  } catch {
    // a browser that keeps nothing still pauses, for this visit
  }
}

function show(paused: boolean): void {
  if (paused) root.dataset.motion = 'paused';
  else delete root.dataset.motion;
  if (button && wrapper) {
    button.textContent = (paused ? wrapper.dataset.resume : wrapper.dataset.pause) ?? '';
  }
}

/** a weak browser pauses by itself; the dev panel calls it to play one (src/dev/) */
export function pauseAsWeak(): void {
  show(true);
  root.toggleAttribute('data-motion-auto', true);
  document.dispatchEvent(new Event(WEAK_EVENT));
}

if (wrapper && button) {
  const motionAllowed = window.matchMedia('(prefers-reduced-motion: no-preference)');
  const choice = remembered();
  let decided = choice !== null;
  show(choice ?? false);
  if (choice !== null)
    note('motion', choice ? 'paused: the visitor chose it' : 'runs: the visitor chose it');
  else if (!motionAllowed.matches) note('motion', 'still: the system asks for reduced motion');
  if (!decided && motionAllowed.matches) {
    const signs = browserSigns();
    if (weakByNature(signs)) {
      note('motion', 'paused: the browser says it is weak', signs);
      pauseAsWeak();
    } else {
      watchFrames(() => {
        if (decided) return;
        note('motion', 'paused: the frames came too slowly');
        pauseAsWeak();
      });
    }
  }

  button.addEventListener('click', () => {
    const paused = !motionPaused();
    decided = true;
    root.removeAttribute('data-motion-auto');
    show(paused);
    remember(paused);
  });

  const offer = () => {
    wrapper.hidden = !motionAllowed.matches;
  };
  offer();
  motionAllowed.addEventListener('change', offer);
}
