import cs from '../i18n/cs.json';
import { fill, formatSoubor, pragueDay } from './format';
import { isLabEnabled } from './lab-flag';
import type {
  ArticleData,
  DocumentData,
  EventData,
  GalleryData,
  LandingData,
  PrivacyData,
  SiteData,
  Stitek,
  TeamData,
} from './schemas';
import { routes } from './routes';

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

/** The made-up date and price of a camp stay in the lab: production never sees the field. */
export function withoutSamples<T extends { ukazka?: unknown }>(
  events: T[],
  showDrafts = isLabEnabled(import.meta.env.LAB_ENABLED),
): T[] {
  if (showDrafts) return events;
  return events.map((event) => {
    const rest = { ...event };
    delete rest.ukazka;
    return rest;
  });
}

/**
 * What comes with the price stands under its year, as the price does: last year's says so, and a
 * camp that is over speaks of it in the past.
 */
export function includedTitle({ cena, rok, stav }: Pick<EventData, 'cena' | 'rok' | 'stav'>) {
  if (cena && cena.rok !== rok) return fill(cs.event.vCeneZRoku, { rok: cena.rok });
  return stav === 'probehlo' ? cs.event.vCeneBylo : cs.event.vCene;
}

export type SampleField = 'termin' | 'cena' | 'kapacita';

/**
 * The event as a card shows it, with the made-up values where the real ones are missing, and which
 * those are: each stands beside its tag "ukázka" (Sample.astro). Only what draws a card asks for
 * it: the buttons, the descriptions, the data block and the feed read the event itself.
 */
export function withSample<T extends EventData>(event: T): { event: T; sample: Set<SampleField> } {
  const { ukazka } = event;
  const sample = new Set<SampleField>();
  if (!ukazka || event.stav !== 'pripravujeme') return { event, sample };
  const shown = { ...event };
  if (!event.od && ukazka.od && ukazka.do) {
    Object.assign(shown, { od: ukazka.od, do: ukazka.do });
    sample.add('termin');
  }
  if (event.cena?.rok !== event.rok && ukazka.cena) {
    shown.cena = { castka: ukazka.cena, rok: event.rok };
    sample.add('cena');
  }
  if (!event.kapacita && ukazka.kapacita) {
    shown.kapacita = ukazka.kapacita;
    sample.add('kapacita');
  }
  return { event: shown, sample };
}

/**
 * The privacy page is out once the owner has confirmed it (no `draft: true` in privacy.md), and in
 * the lab always. Production has no page before that, and nothing links to it (plan 6A, decision 3).
 */
export function privacyPublished(
  privacy: Pick<PrivacyData, 'draft'>,
  showDrafts = isLabEnabled(import.meta.env.LAB_ENABLED),
): boolean {
  return published([privacy], showDrafts).length === 1;
}

/** what a page gets: the lists that may be left out of the file are there, empty */
export type PublishedLanding = LandingData & {
  prihlaska: Required<NonNullable<LandingData['prihlaska']>>;
  mapa: NonNullable<LandingData['mapa']>;
  rocniky: NonNullable<LandingData['rocniky']>;
};

/** A list that means something only complete: a map's legend, the steps of a way. */
function whole<T extends { draft?: boolean }>(items: T[], showDrafts: boolean): T[] {
  const out = published(items, showDrafts);
  return out.length === items.length ? out : [];
}

/** The parts of a day may be out while its hours, or what happens in the rain, still wait. */
function publishedDay(day: LandingData['den'], showDrafts: boolean): LandingData['den'] {
  if (!day || published([day], showDrafts).length === 0) return undefined;
  const { hodiny, dest, ...rest } = day;
  return {
    ...rest,
    ...(hodiny && published([hodiny], showDrafts).length > 0 && { hodiny }),
    ...(dest && published([dest], showDrafts).length > 0 && { dest }),
  };
}

export function publishedLanding(
  landing: LandingData,
  showDrafts = isLabEnabled(import.meta.env.LAB_ENABLED),
): PublishedLanding {
  const kroky = whole(landing.prihlaska?.kroky ?? [], showDrafts);
  const rok = whole(landing.prihlaska?.rok ?? [], showDrafts);
  const { poznamky } = landing.prihlaska ?? {};
  return {
    oTabore: { ...landing.oTabore, body: published(landing.oTabore.body, showDrafts) },
    den: publishedDay(landing.den, showDrafts),
    proRodice: published(landing.proRodice, showDrafts),
    obraz: landing.obraz,
    momentky: published(landing.momentky ?? [], showDrafts),
    mapa: whole(landing.mapa ?? [], showDrafts),
    rocniky: published(landing.rocniky ?? [], showDrafts),
    prihlaska: {
      pripravit: published(landing.prihlaska?.pripravit ?? [], showDrafts),
      kroky,
      rok,
      poznamky: {
        ...(kroky.length > 0 && poznamky?.kroky && { kroky: poznamky.kroky }),
        ...(rok.length > 0 && poznamky?.rok && { rok: poznamky.rok }),
      },
    },
  };
}

/** An album stands on the shelf with photos or a link to Rajče; one with neither is left out. */
export function albumsWithContent<T extends { fotky: unknown[]; externi?: string | undefined }>(
  albums: T[],
): T[] {
  return albums.filter((album) => album.fotky.length > 0 || album.externi);
}

/**
 * An album has a page of its own only with photos of its own. One with only Rajče stands on the
 * shelf and leads there straight away: its page would be a heading over a link.
 */
export const albumHasPage = (album: { fotky: unknown[] }): boolean => album.fotky.length > 0;

const EVENT_ORDER: Record<GalleryData['typ'], number> = { tabor: 0, vikendovka: 1 };

/** the newest year first, and within a year the camp before the weekend */
export function albumOrder<T extends Pick<GalleryData, 'rok' | 'typ'>>(albums: T[]): T[] {
  return albums.toSorted((a, b) => b.rok - a.rok || EVENT_ORDER[a.typ] - EVENT_ORDER[b.typ]);
}

export function publishedGallery(
  gallery: GalleryData,
  showDrafts = isLabEnabled(import.meta.env.LAB_ENABLED),
): GalleryData {
  return { ...gallery, fotky: published(gallery.fotky, showDrafts) };
}

/** what the choice of the main camp needs of an event (site-check hands it the raw content too) */
export type Dated = Pick<EventData, 'typ' | 'rok' | 'stav' | 'od' | 'do'>;

/** soonest first: a plan without a date sorts by its year */
const byTime = (a: Dated, b: Dated) => (a.od ?? `${a.rok}`).localeCompare(b.od ?? `${b.rok}`);

/** Over by its state or, if nobody got round to changing that, by its last day. */
const isOver = (e: Dated, today: string) => e.stav === 'probehlo' || Boolean(e.do && e.do < today);

/** The camp the whole page is about: the nearest one that has not happened yet. */
export function mainEvent<T extends Dated>(events: T[], today = pragueDay()): T | undefined {
  return events.filter((e) => e.typ === 'tabor' && !isOver(e, today)).sort(byTime)[0];
}

/**
 * The camp that has just been, for the weeks when the next one is not entered yet: the landing page
 * has a card for it instead of an empty half (sections/AfterCamp.astro).
 */
export function lastCamp<T extends Dated>(events: T[], today = pragueDay()): T | undefined {
  if (mainEvent(events, today)) return undefined;
  return events
    .filter((e) => e.typ === 'tabor' && isOver(e, today))
    .sort(byTime)
    .at(-1);
}

export function otherEvents<T extends EventData>(events: T[], today = pragueDay()): T[] {
  return events.filter((e) => e.typ === 'vikendovka' && !isOver(e, today)).sort(byTime);
}

/** The event as a page shows it: past its last day it is over, whatever its state still says. */
export function shownEvent<T extends Dated>(event: T, today: string): T {
  return isOver(event, today) && event.stav !== 'probehlo' ? { ...event, stav: 'probehlo' } : event;
}

/**
 * The main button says what will happen. While registration is not open it must not point at a
 * form: the only one around would be last year's. Open or full, it leads to the application page,
 * which holds the form of the year and says when it is a file (PRODUCT.md § Stránky).
 */
export function ctaFor(event: EventData | undefined): { text: string; href: string } {
  if (event?.stav === 'prihlasky-otevreny' && event.prihlaskaUrl) {
    return { text: cs.cta.prihlasit, href: routes.registration };
  }
  if (event?.stav === 'plno') {
    const href = event.prihlaskaUrl ? routes.registration : routes.contacts;
    return { text: cs.cta.poradnik, href };
  }
  if (event?.stav === 'pripravujeme' && event.od) {
    return { text: cs.cta.zeptatPrihlasky, href: routes.contacts };
  }
  return { text: cs.cta.zeptat, href: routes.contacts };
}

/** the main leader; lib/load.ts makes sure there is exactly one (teamProblems) */
export function leaderOf<T extends TeamData>(team: T[]): T | undefined {
  return team.find((person) => person.funkce === 'hlavni-vedouci');
}

/** the main leader's name and number, for a card that says whom to call */
export function leaderPhone(team: TeamData[]): { jmeno: string; telefon: string } | undefined {
  const leader = leaderOf(team);
  return leader?.telefon ? { jmeno: leader.jmeno, telefon: leader.telefon } : undefined;
}

/** the camp's nurse by name, for a card that says who looks after the children's health */
export function nurseOf(team: TeamData[]): { jmeno: string } | undefined {
  const nurse = team.find((person) => person.funkce === 'zdravotnice');
  return nurse ? { jmeno: nurse.jmeno } : undefined;
}

/** the landing shows the first reference, the about page the others, so none shows twice */
export function splitReferences<T>(references: T[]): { featured: T | undefined; others: T[] } {
  return { featured: references[0], others: references.slice(1) };
}

/**
 * The frame of every page: the menu, its button, the notice of the day, the site's details for
 * the footer and the way to the privacy page. Layout works it out once and hands it to the bar, the
 * notice, the footer and the cookie note, so they cannot read the content differently (code review
 * A2).
 */
export interface PageChrome {
  nav: NavEntry[];
  cta: NavLink;
  notice: SiteData['notice'];
  site: SiteData;
  /** only while the privacy page is out (privacyPublished): the footer and the cookie note link it */
  privacy: NavLink | undefined;
}

export function chromeOf(
  site: SiteData,
  events: EventData[],
  today: string,
  privacyOut: boolean,
): PageChrome {
  const event = mainEvent(events, today);
  return {
    nav: navEntries(campYear(events, today)),
    cta: NAV_CTA,
    notice: noticeNow(site, today, event),
    site,
    privacy: privacyOut ? { text: cs.privacy.odkaz, href: routes.privacy } : undefined,
  };
}

/**
 * Rules over a whole collection, which no schema of one entry can hold. lib/load.ts holds the
 * content to them at build time, so content from the administration of 0.2 meets them too.
 */
export function teamProblems(team: TeamData[]): string[] {
  const leaders = team.filter((person) => person.funkce === 'hlavni-vedouci');
  if (leaders.length === 1) return [];
  const names = leaders.map((person) => person.jmeno).join(', ');
  return [
    `team: ${leaders.length} people are hlavni-vedouci (${names}), there must be exactly one`,
  ];
}

/**
 * An album goes by its event (`<typ>-<rok>`), and an article names only an album that is there: a
 * typo would build, and its pile on the board would quietly show drawings instead of the photos. An
 * article without `album` is fine, it takes the camp of its year (lib/board.ts).
 */
export function albumProblems(
  articles: (Pick<ArticleData, 'album'> & { id: string })[],
  albums: (Pick<GalleryData, 'typ' | 'rok'> & { id: string })[],
): string[] {
  const keys = new Set(albums.map((album) => album.id));
  return [
    ...albums
      .filter((album) => album.id !== `${album.typ}-${album.rok}`)
      .map(
        (album) =>
          `gallery: "${album.id}" is the ${album.typ} of ${album.rok}, its key must be "${album.typ}-${album.rok}"`,
      ),
    ...articles
      .filter((article) => article.album && !keys.has(article.album))
      .map((article) => `articles/${article.id}: album "${article.album}" is not in gallery.json`),
  ];
}

export function assertContent(problems: string[]): void {
  if (problems.length > 0) {
    throw new Error(`src/content does not hold together:\n${problems.join('\n')}`);
  }
}

/** a button on a page: what it says, where it leads, and whether it is the yellow one */
export interface PageAction extends NavLink {
  primary: boolean;
}

/** the application of a year among the documents (src/content/documents.json) */
const applicationDocumentId = (rok: number) => `prihlaska-${rok}`;

/**
 * What a parent can do on the application page. In 0.1 the form is a link or a document of the
 * year (ADR 0010): open or full, where to apply and the application of that year to download. A
 * link that is the document itself says that it downloads a file, and a full camp asks for a place
 * on its waiting list then, since a file is none. Before that, only a way to ask, never the
 * application of another year (PRODUCT.md § Stránky).
 */
export function applicationActions(
  event: EventData | undefined,
  docs: (DocumentData & { id: string })[],
): PageAction[] {
  const full = event?.stav === 'plno';
  const open = event?.stav === 'prihlasky-otevreny' && event.prihlaskaUrl !== undefined;
  if (!event || !(open || full)) return [{ ...ctaFor(event), primary: true }];
  const doc = docs.find((d) => d.id === applicationDocumentId(event.rok) && d.rocnik === event.rok);
  const download = doc && {
    text: fill(cs.cta.stahnout, { velikost: formatSoubor(doc.soubor, doc.velikost) }),
    href: doc.soubor,
  };
  const isFile = event.prihlaskaUrl !== undefined && event.prihlaskaUrl === doc?.soubor;
  if (download && isFile && !full) return [{ ...download, primary: true }];
  const form = isFile ? undefined : event.prihlaskaUrl;
  return [
    {
      text: full ? cs.cta.poradnik : cs.cta.prihlasit,
      href: form ?? routes.contacts,
      primary: true,
    },
    ...(download ? [{ ...download, primary: false }] : []),
  ];
}

/**
 * The documents of the camp's year, the application first and the others by name. A document
 * without a valid year does not show (DESIGN.md § Dokumenty).
 */
export function currentDocuments<T extends DocumentData & { id?: string }>(
  docs: T[],
  event?: EventData,
): T[] {
  if (!event) return [];
  const later = (doc: T) => Number(doc.id !== applicationDocumentId(event.rok));
  return docs
    .filter((doc) => doc.rocnik === event.rok)
    .sort((a, b) => later(a) - later(b) || a.nazev.localeCompare(b.nazev, 'cs'));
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

export interface NavLink {
  text: string;
  href: string;
}

/** a heading that opens its links, not a page of its own (Info) */
export interface NavGroup {
  text: string;
  items: NavLink[];
}

export type NavEntry = NavLink | NavGroup;

export function isNavGroup(entry: NavEntry): entry is NavGroup {
  return 'items' in entry;
}

/** what aria-current says of a menu link: the page itself, or a page under it (an album, an article) */
export function navCurrent(href: string, here: string): 'page' | 'true' | undefined {
  if (href === here) return 'page';
  return href !== '/' && here.startsWith(href) ? 'true' : undefined;
}

/** The menu of PRODUCT.md § Menu. The year is that of the coming camp (campYear). */
export function navEntries(year: number): NavEntry[] {
  return [
    { text: `${cs.nav.tabor} ${year}`, href: routes.year(year) },
    { text: cs.nav.nastenka, href: routes.news },
    { text: cs.nav.fotogalerie, href: routes.gallery },
    { text: cs.nav.oNas, href: routes.about },
    {
      text: cs.nav.informace,
      items: [
        { text: cs.nav.kontakty, href: routes.contacts },
        { text: cs.nav.keStazeni, href: routes.downloads },
        { text: cs.nav.proRodice, href: routes.parents },
        { text: cs.kokosy.nazev, href: routes.coconuts },
      ],
    },
  ];
}

/** the yellow button: always the application page, whatever the state of the camp */
export const NAV_CTA: NavLink = { text: cs.nav.prihlaseni, href: routes.registration };

/** The pages of past years start here; nothing older has a theme page (PRODUCT.md). */
export const FIRST_YEAR_PAGE = 2027;

const camps = <T extends EventData>(events: T[]) => events.filter((e) => e.typ === 'tabor');

/** a camp is in summer: from September on, the next one is next year's */
const NEXT_SEASON_MONTH = 9;

/**
 * The year the menu and /tabor/ are about: the coming camp, and once its last day is over the
 * next one, entered or not. With no camp published (the only one in draft), this summer's, the
 * next once September has come, and never one before FIRST_YEAR_PAGE: a menu in November 2026
 * must not offer "Tábor 2026".
 */
export function campYear<T extends EventData>(events: T[], today = pragueDay()): number {
  const coming = mainEvent(events, today);
  if (coming) return coming.rok;
  const years = camps(events).map((e) => e.rok);
  if (years.length > 0) return Math.max(...years) + 1;
  const year = Number(today.slice(0, 4));
  const season = Number(today.slice(5, 7)) >= NEXT_SEASON_MONTH ? year + 1 : year;
  return Math.max(season, FIRST_YEAR_PAGE);
}

/**
 * A page for every camp since FIRST_YEAR_PAGE, and for the coming year even before it is entered.
 * The page shows the state as of the day of the build, like mainEvent: past its last day a camp is over.
 */
export function yearPages<T extends EventData>(
  events: T[],
  today = pragueDay(),
): { rok: number; event?: T }[] {
  const byYear = new Map(camps(events).map((e) => [e.rok, e]));
  const years = new Set([...byYear.keys()].filter((rok) => rok >= FIRST_YEAR_PAGE));
  years.add(campYear(events, today));
  return [...years]
    .sort((a, b) => a - b)
    .map((rok) => {
      const event = byYear.get(rok);
      return event ? { rok, event: shownEvent(event, today) } : { rok };
    });
}

/** what the page of a year is made of (PRODUCT.md § Stránka ročníku) */
export type YearStage = 'workshop' | 'story' | 'plain';

/**
 * Until the theme of a year is out, its page is the workshop where the theme is being cut, the same
 * every year. Once it shows, the year tells its story, and keeps telling it after the camp. A camp
 * that is over without ever showing a theme is its card and nothing else.
 */
export function yearStage(
  rok: number,
  event: Pick<EventData, 'stav'> | undefined,
  theme: { rok: number },
  themeShown: boolean,
): YearStage {
  if (theme.rok === rok && themeShown) return 'story';
  return event?.stav === 'probehlo' ? 'plain' : 'workshop';
}

type News = { stitek: Stitek; datum: string; konani?: string };

/** an event that has not happened yet, which keeps its news on top until its day */
export function isComing(item: News, today = pragueDay()): boolean {
  return item.stitek === 'akce' && Boolean(item.konani && item.konani >= today);
}

/**
 * The news: an event still to come stays on top until its day, the nearest first; everything else
 * newest first. `today` is the day of the build, like everywhere else.
 */
export function newsOrder<T extends News>(items: T[], today = pragueDay()): T[] {
  const coming = items
    .filter((item) => isComing(item, today))
    .sort((a, b) => a.konani!.localeCompare(b.konani!));
  const rest = items
    .filter((item) => !isComing(item, today))
    .sort((a, b) => b.datum.localeCompare(a.datum));
  return [...coming, ...rest];
}
