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

/**
 * The landing's: what its camp card shows, the length, the ages and the place, from the camp it
 * shows (plan 7D). Without a camp, only that the date is not known yet.
 */
export function landingDescription(event: EventData | undefined): string {
  const t = cs.pages.landing;
  if (!event) return t.popisBezTaboru;
  const { misto, vek, delkaDni } = event;
  const about = { misto, od: vek.od, do: vek.do };
  return delkaDni
    ? fill(t.popis, { ...about, delka: formatDny(delkaDni) })
    : fill(t.popisBezDelky, about);
}

/**
 * A year whose camp is not entered yet: only that it is being prepared, no place, ages or date. The
 * state is a sentence of its own, so its full stop gives way to the template's.
 */
export function yearDescription(year: number): string {
  const stav = cs.event.stav.pripravujeme.replace(/\.$/, '');
  return fill(cs.pages.tabor.popis, { rok: year, stav });
}

/**
 * The downloads: the year's documents only once they are out, named as documents, since they
 * carry no kind that would tell a form from the rest; the kit for the media always.
 */
export function downloadsDescription(year: number, hasDocuments: boolean): string {
  const t = cs.pages.keStazeni;
  const documents = hasDocuments ? t.dokumenty : cs.documents.zadne;
  return `${fill(documents, { rok: year })} ${t.media}`;
}
