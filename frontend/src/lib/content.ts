import cs from '../i18n/cs.json';
import { pragueDay } from './format';
import { isLabEnabled } from './lab-flag';
import type { DocumentData, EventData, GalleryData, LandingData, SiteData } from './schemas';

/**
 * The rules of what a visitor gets to see. Pure, so they can be tested; lib/load.ts applies them
 * to the collections. Data that is not there renders nothing (PRODUCT.md: no empty columns, no
 * past years, no fake urgency).
 */

/** Unconfirmed text is seen in dev and the lab, never in a production build. */
export function published<T extends { draft?: boolean }>(
  items: T[],
  showDrafts = isLabEnabled(import.meta.env.LAB_ENABLED),
): T[] {
  return showDrafts ? items : items.filter((item) => !item.draft);
}

export type PublishedLanding = Omit<LandingData, 'doTymu'> & { doTymu?: LandingData['doTymu'] };

export function publishedLanding(
  landing: LandingData,
  showDrafts = isLabEnabled(import.meta.env.LAB_ENABLED),
): PublishedLanding {
  const keep = <T extends { draft?: boolean }>(item: T | undefined) =>
    item && published([item], showDrafts)[0];
  return {
    oTabore: { ...landing.oTabore, body: published(landing.oTabore.body, showDrafts) },
    den: keep(landing.den),
    proRodice: published(landing.proRodice, showDrafts),
    doTymu: keep(landing.doTymu),
  };
}

/** A year in the gallery needs photos or an album: anything else would be an empty page. */
export function yearsWithContent<T extends GalleryData>(years: T[]): T[] {
  return years.filter((year) => year.fotky.length > 0 || year.externi);
}

export function publishedGallery(
  gallery: GalleryData,
  showDrafts = isLabEnabled(import.meta.env.LAB_ENABLED),
): GalleryData {
  return { ...gallery, fotky: published(gallery.fotky, showDrafts) };
}

/** soonest first: a plan without a date sorts by its year */
const byTime = (a: EventData, b: EventData) =>
  (a.od ?? `${a.rok}`).localeCompare(b.od ?? `${b.rok}`);

/** Over by its state or, if nobody got round to changing that, by its last day. */
const isOver = (e: EventData, today: string) =>
  e.stav === 'probehlo' || Boolean(e.do && e.do < today);

/** The camp the whole page is about: the nearest one that has not happened yet. */
export function mainEvent<T extends EventData>(events: T[], today = pragueDay()): T | undefined {
  return events.filter((e) => e.typ === 'tabor' && !isOver(e, today)).sort(byTime)[0];
}

export function otherEvents<T extends EventData>(events: T[], today = pragueDay()): T[] {
  return events.filter((e) => e.typ === 'vikendovka' && !isOver(e, today)).sort(byTime);
}

export function eventsWithPage<T extends EventData>(events: T[], today = pragueDay()): T[] {
  return events.filter((e) => !isOver(e, today));
}

/** Prints on lines: a line has a rope, and the last one may be shorter. */
export function linesOf<T>(items: T[], perLine: number): T[][] {
  return Array.from({ length: Math.ceil(items.length / perLine) }, (_, i) =>
    items.slice(i * perLine, (i + 1) * perLine),
  );
}

/**
 * Prose that a change to the event has made untrue. It cannot rewrite itself, so a test holds
 * the content to this and says what to change.
 */
export function contentConflicts(
  event: EventData | undefined,
  bloky: { id: string; text: string[] }[],
): string[] {
  const cena = bloky.find((block) => block.id === 'cena')?.text.join(' ') ?? '';
  return event?.cena?.rok === event?.rok && event?.cena && /zveřejníme/.test(cena)
    ? ['landing.json, proRodice, cena: slibuje cenu, která už je na kartě']
    : [];
}

/**
 * The main button says what will happen. While registration is not open it must not point at a
 * form: the only one around would be last year's.
 */
export function ctaFor(event: EventData | undefined): { text: string; href: string } {
  if (event?.stav === 'prihlasky-otevreny' && event.prihlaskaUrl) {
    return { text: 'Přihlásit dítě', href: event.prihlaskaUrl };
  }
  if (event?.stav === 'plno') {
    return { text: 'Zapsat do pořadníku', href: event.prihlaskaUrl ?? '/kontakt/' };
  }
  return { text: 'Zeptat se na termín', href: '/kontakt/' };
}

/** A document without a valid year does not show (DESIGN.md § Dokumenty). */
export function currentDocuments<T extends DocumentData>(docs: T[], event?: EventData): T[] {
  return event ? docs.filter((doc) => doc.rocnik === event.rok) : [];
}

/**
 * `today` is the day of the build: a static page learns the date when it is rebuilt. A notice about
 * a state of the camp goes with that state, so it never argues with the card below it.
 */
export function noticeNow(site: SiteData, today: string, event?: EventData): SiteData['notice'] {
  const notice = site.notice;
  if (!notice) return undefined;
  if (notice.kdyzStav && event?.stav !== notice.kdyzStav) return undefined;
  if (notice.od && today < notice.od) return undefined;
  if (notice.do && today > notice.do) return undefined;
  return notice;
}

/** The menu: a section without data has no item here, so no link ever leads nowhere. */
export function navItems(hasDay: boolean, hasEvent: boolean): { text: string; href: string }[] {
  return [
    { text: cs.nav.oTabore, href: '/#o-tabore' },
    ...(hasDay ? [{ text: cs.nav.program, href: '/#den' }] : []),
    ...(hasEvent ? [{ text: cs.nav.termin, href: '/#termin' }] : []),
    { text: cs.nav.proRodice, href: '/#pro-rodice' },
    { text: cs.nav.galerie, href: '/galerie/' },
    { text: cs.nav.clanky, href: '/clanky/' },
    { text: cs.nav.kontakt, href: '/kontakt/' },
  ];
}
