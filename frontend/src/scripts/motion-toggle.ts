/**
 * The pause of the hero's loops (WCAG 2.2.2, DESIGN.md § Components). It needs no GSAP: the loops
 * are CSS and read html[data-motion]. Under reduced motion nothing runs, so there is nothing to
 * pause and the toggle stays hidden.
 */
const KEY = 'motion-paused';
const root = document.documentElement;
const wrapper = document.querySelector<HTMLElement>('.hero__motion');
const button = wrapper?.querySelector('button');
const label = button?.querySelector('.paper-button__label');

export function motionPaused(): boolean {
  return root.dataset.motion === 'paused';
}

function remembered(): boolean {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

function remember(paused: boolean): void {
  try {
    if (paused) localStorage.setItem(KEY, '1');
    else localStorage.removeItem(KEY);
  } catch {
    // a browser that keeps nothing still pauses, for this visit
  }
}

function show(paused: boolean): void {
  if (paused) root.dataset.motion = 'paused';
  else delete root.dataset.motion;
  if (label && wrapper) {
    label.textContent = (paused ? wrapper.dataset.resume : wrapper.dataset.pause) ?? '';
  }
}

if (wrapper && button) {
  show(remembered());
  button.addEventListener('click', () => {
    const paused = !motionPaused();
    show(paused);
    remember(paused);
  });

  const motionAllowed = window.matchMedia('(prefers-reduced-motion: no-preference)');
  const offer = () => {
    wrapper.hidden = !motionAllowed.matches;
  };
  offer();
  motionAllowed.addEventListener('change', offer);
}
