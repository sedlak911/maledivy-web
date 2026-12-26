import { fill } from '../lib/format';
import { keepTicks, keptTicks } from './ticks';

/**
 * /pro-rodice/co-sbalit/ (ADR 0039): the ticks stay in this browser, the row over the piles counts
 * them, prints the list and clears it. A tick is kept by the thing's name on the list, not by its
 * place, so a list the owner changes does not tick a stranger. Importing this module does nothing
 * by itself.
 */
const KEY = 'packing';
const nameOf = (box: HTMLInputElement) =>
  box.closest('label')?.querySelector('.body')?.textContent.trim() ?? box.name;

export function initPacking(doc: Document): void {
  const boxes = [...doc.querySelectorAll<HTMLInputElement>('.packing__thing input')];
  const state = doc.querySelector<HTMLElement>('[data-packing-state]');

  function show() {
    if (!state) return;
    const ticked = boxes.filter((box) => box.checked).length;
    state.textContent = fill(state.dataset.packingState ?? '', { n: ticked, celkem: boxes.length });
  }
  function keep() {
    show();
    keepTicks(() => localStorage, KEY, boxes.filter((box) => box.checked).map(nameOf));
  }

  const kept = keptTicks(() => localStorage, KEY);
  for (const box of boxes) {
    box.checked = kept.has(nameOf(box));
    box.addEventListener('change', keep);
  }
  doc.querySelector('.packing__print')?.addEventListener('click', () => window.print());
  doc.querySelector('.packing__clear')?.addEventListener('click', () => {
    for (const box of boxes) box.checked = false;
    keep();
  });
  show();
  doc.querySelector('[data-packing-bar]')?.removeAttribute('hidden');
}
