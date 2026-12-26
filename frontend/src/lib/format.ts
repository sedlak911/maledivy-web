// the Playwright tests load this file as plain ESM too, where JSON needs its import attribute
import cs from '../i18n/cs.json' with { type: 'json' };
import type { SiteAddress } from './schemas';

/**
 * Today where the camp is, as YYYY-MM-DD. The one place that asks the clock: a build server's time
 * zone must not decide when a notice ends or a camp is over.
 */
export function pragueDay(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Prague' }).format(now);
}

/** Czech dates and sums, without Date: nothing here may shift with the build's time zone. */
const parts = (iso: string) => {
  const [year, month, day] = iso.split('-').map(Number);
  return { year, month, day };
};

export function formatDate(iso: string): string {
  const { year, month, day } = parts(iso);
  return `${day}. ${month}. ${year}`;
}

/** the month of a date, as a heading says it: "Červenec" */
export function formatMonth(iso: string): string {
  return cs.format.mesice[parts(iso).month! - 1]!;
}

export function formatTermin(od?: string, do_?: string): string {
  if (!od || !do_) return cs.format.terminUpresnime;
  if (od === do_) return formatDate(od);
  const a = parts(od);
  const b = parts(do_);
  if (a.year !== b.year) return `${formatDate(od)} – ${formatDate(do_)}`;
  if (a.month !== b.month) return `${a.day}. ${a.month}. – ${formatDate(do_)}`;
  return `${a.day}.–${formatDate(do_)}`;
}

export function formatKc(castka: number): string {
  return fill(cs.format.kc, { castka: String(castka).replace(/\B(?=(\d{3})+$)/g, ' ') });
}

/** The Czech plural of cs.json: one, two to four, and the rest. */
function plural(n: number, forms: { jedno: string; par: string; mnoho: string }): string {
  return fill(n === 1 ? forms.jedno : n >= 2 && n <= 4 ? forms.par : forms.mnoho, { n });
}

/** the seats left on the card's sticker */
export function formatMista(n: number): string {
  return plural(n, cs.format.mista);
}

export function formatDny(n: number): string {
  return plural(n, cs.format.dny);
}

/** The society's address as one line, the same text in the footer and on /kontakty/. */
export function formatAddress({ ulice, cast, psc, obec }: SiteAddress): string {
  return [ulice, cast, `${psc} ${obec}`].filter(Boolean).join(', ');
}

/** A sentence of cs.json with its places filled: `{rok}` takes `values.rok`. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => {
    if (!(key in values)) throw new Error(`fill: no value for {${key}} in "${template}"`);
    return String(values[key]);
  });
}

/** a file's size as the documents give it (documents.json: "236 kB"), 1 kB = 1000 B */
export function formatVelikost(bytes: number): string {
  if (bytes < 999_500) return `${Math.max(1, Math.round(bytes / 1000))} kB`;
  return `${String(Math.round(bytes / 100_000) / 10).replace('.', ',')} MB`;
}

/** what a link downloads: "PDF, 236 kB"; an address that names no kind says the size alone */
export function formatSoubor(soubor: string, velikost: string): string {
  const kind = /\.(pdf|docx?|odt)(?:[?#]|$)/i.exec(soubor)?.[1];
  return kind ? `${kind.toUpperCase()}, ${velikost}` : velikost;
}

/** the number as it is dialled from abroad: with the Czech code unless it brings its own */
export function internationalPhone(telefon: string): string {
  return telefon.startsWith('+') ? telefon : `+420 ${telefon}`;
}

export function telHref(telefon: string): string {
  return `tel:${internationalPhone(telefon).replace(/\s/g, '')}`;
}

export function formatFotky(n: number): string {
  return plural(n, cs.format.fotky);
}
