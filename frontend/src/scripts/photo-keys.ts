/**
 * The keys of a photo's page (owner, 2026-12-18): the arrows turn to the photo before and after,
 * Escape goes back to the album. Each key presses the page's own link, so the address, Back and
 * the view transition are the link's; without this script the links are all there is to press.
 */
const LINKS: Record<string, string> = {
  ArrowLeft: '.photo-prev',
  ArrowRight: '.photo-next',
  Escape: '.photo-back',
};

/** Ties the keys to the links of the photo's page; importing this module does nothing by itself. */
export function initPhotoKeys(doc: Document): void {
  doc.addEventListener('keydown', (event) => {
    const selector = LINKS[event.key];
    if (!selector || event.defaultPrevented) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    // a key typed into something, or an open menu's Escape, is not for the photo
    const target = event.target as Element | null;
    if (target?.closest('input, textarea, select, [contenteditable], :popover-open')) return;
    const link = doc.querySelector<HTMLAnchorElement>(`a${selector}`);
    if (!link) return;
    event.preventDefault();
    link.click();
  });
}
