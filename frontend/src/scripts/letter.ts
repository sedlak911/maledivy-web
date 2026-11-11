/**
 * The envelope with the address (components/sections/Letter.astro, ADR 0018). A pointer that can
 * hover opens it by CSS alone; a finger or a key breaks the seal, the heart on the flap. The seal
 * toggles `data-open` on the letter and its own `aria-expanded` together; Escape closes the letter
 * and leaves the focus on the seal.
 */
export function initLetters(doc: Document): void {
  for (const letter of doc.querySelectorAll<HTMLElement>('[data-letter]')) {
    const seal = letter.querySelector<HTMLButtonElement>('.letter__seal');
    if (!seal) continue;
    const set = (open: boolean) => {
      letter.toggleAttribute('data-open', open);
      seal.setAttribute('aria-expanded', String(open));
    };
    seal.addEventListener('click', () => set(!letter.hasAttribute('data-open')));
    letter.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !letter.hasAttribute('data-open')) return;
      set(false);
      seal.focus();
    });
  }
}
