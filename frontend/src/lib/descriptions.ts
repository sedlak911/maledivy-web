// the Playwright tests may load this file as plain ESM too, where JSON needs its import attribute
import cs from '../i18n/cs.json' with { type: 'json' };
import { fill, formatDny, formatKc, formatTermin } from './format';
import type { EventData } from './schemas';

/**
 * The descriptions a search engine shows that hang on the content (plan 6B): each names only what
 * its page shows, so a date, a price and the documents come in once the content confirms them.
 */

/** A year's camp: the place, how long and for whom; the date once set, a price only of that year. */
export function campDescription(event: EventData): string {
  const t = cs.pages.tabor;
  const { nazev, misto, vek, delkaDni, od, do: do_, cena, rok } = event;
  const about = { nazev, misto, od: vek.od, do: vek.do };
  return [
    delkaDni
      ? fill(t.oTabore, { ...about, delka: formatDny(delkaDni) })
      : fill(t.oTaboreBezDelky, about),
    od && do_ ? fill(t.termin, { termin: formatTermin(od, do_) }) : `${cs.format.terminUpresnime}.`,
    ...(cena?.rok === rok ? [fill(t.cena, { cena: formatKc(cena.castka) })] : []),
  ].join(' ');
}

/** The downloads: a form only once the documents of the year are out, the kit for the media always. */
export function downloadsDescription(year: number, hasDocuments: boolean): string {
  const t = cs.pages.keStazeni;
  const documents = hasDocuments ? t.dokumenty : cs.documents.zadne;
  return `${fill(documents, { rok: year })} ${t.media}`;
}
