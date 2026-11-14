import cs from '../i18n/cs.json';

/** A page's title (plan 6A, decision 5): its own name, then the site's; the site's alone without one. */
export function pageTitle(nazev?: string): string {
  return nazev ? `${nazev} — ${cs.nazevWebu}` : cs.nazevWebu;
}
