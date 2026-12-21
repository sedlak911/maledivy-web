import { fill } from '../lib/format';

/**
 * /pro-rodice/co-sbalit/ (ADR 0039): the ticks stay in this browser, the row over the piles counts
 * them, prints the list and clears it. A tick is kept by the thing's name on the list, not by its
 * place, so a list the owner changes does not tick a stranger. No storage, no memory: the boxes
 * still work.
 */
const KEY = 'packing';
const boxes = [...document.querySelectorAll<HTMLInputElement>('.packing__thing input')];
const bar = document.querySelector<HTMLElement>('[data-packing-bar]');
const state = document.querySelector<HTMLElement>('[data-packing-state]');
const nameOf = (box: HTMLInputElement) =>
  box.closest('label')?.querySelector('.body')?.textContent.trim() ?? box.name;

function read(): Set<string> {
  try {
    const kept: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return new Set(Array.isArray(kept) ? kept.filter((it) => typeof it === 'string') : []);
  } catch {
    return new Set();
  }
}

function show() {
  if (!state) return;
  const ticked = boxes.filter((box) => box.checked).length;
  state.textContent = fill(state.dataset.packingState ?? '', { n: ticked, celkem: boxes.length });
}

function keep() {
  show();
  try {
    localStorage.setItem(KEY, JSON.stringify(boxes.filter((box) => box.checked).map(nameOf)));
  } catch {
    /* a private window: the ticks last as long as the page */
  }
}

const kept = read();
for (const box of boxes) {
  box.checked = kept.has(nameOf(box));
  box.addEventListener('change', keep);
}
document.querySelector('.packing__print')?.addEventListener('click', () => window.print());
document.querySelector('.packing__clear')?.addEventListener('click', () => {
  for (const box of boxes) box.checked = false;
  keep();
});
show();
if (bar) bar.hidden = false;
