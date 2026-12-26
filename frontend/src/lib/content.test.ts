import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  campYear,
  ctaFor,
  currentDocuments,
  includedTitle,
  lastCamp,
  mainEvent,
  NAV_CTA,
  navEntries,
  newsOrder,
  noticeNow,
  otherEvents,
  privacyPublished,
  published,
  publishedGallery,
  publishedLanding,
  yearPages,
  yearStage,
  albumHasPage,
  albumOrder,
  albumProblems,
  albumsWithContent,
  teamProblems,
  applicationActions,
  chromeOf,
  leaderOf,
  leaderPhone,
  nurseOf,
  splitReferences,
  withoutSamples,
  withSample,
} from './content';
import cs from '../i18n/cs.json';
import { ALBUM_MODES } from './photo-id';
import { routes } from './routes';
import {
  eventSchema,
  type EventData,
  gallerySchema,
  landingSchema,
  type SiteData,
  teamSchema,
} from './schemas';

const event = (over: Partial<EventData> = {}): EventData => ({
  typ: 'tabor',
  nazev: 'Letní tábor 2027',
  rok: 2027,
  stav: 'pripravujeme',
  misto: 'Borač u Doubravníku',
  vek: { od: 6, do: 16 },
  zahrnuje: [],
  ...over,
});
const dates = { od: '2027-08-01', do: '2027-08-14' };
const site = (notice?: SiteData['notice']): SiteData => ({
  slogan: 'x',
  notice,
  poradatel: { nazev: 'x', ico: '1' },
  kontakt: { jmeno: 'x', telefon: '1', email: 'a@b.cz' },
  socialni: [],
  aktualizovano: '2026-11-08',
});

describe('ctaFor: the button says what will happen', () => {
  it('a camp in preparation with its dates asks about registration, not about the date', () => {
    expect(ctaFor(event(dates))).toEqual({ text: cs.cta.zeptatPrihlasky, href: routes.contacts });
    expect(ctaFor(event())).toEqual({ text: cs.cta.zeptat, href: routes.contacts });
    expect(ctaFor(event({ ...dates, stav: 'probehlo' })).text).toBe(cs.cta.zeptat);
  });
  const url = 'https://example.cz/prihlaska';
  it('open registration leads to the application page, not straight to a form', () => {
    const e = event({ stav: 'prihlasky-otevreny', ...dates, prihlaskaUrl: url });
    expect(ctaFor(e)).toEqual({ text: 'Přihlásit dítě', href: '/prihlaska/' });
  });
  it('full: the waiting list, on the application page when the year has a form', () => {
    expect(ctaFor(event({ stav: 'plno', ...dates, prihlaskaUrl: url }))).toEqual({
      text: 'Zapsat do pořadníku',
      href: '/prihlaska/',
    });
    expect(ctaFor(event({ stav: 'plno', ...dates }))).toEqual({
      text: 'Zapsat do pořadníku',
      href: '/kontakty/',
    });
  });
  it('in preparation it never leads to a form, nor does no event at all', () => {
    const asking = { text: 'Zeptat se na termín', href: '/kontakty/' };
    expect(ctaFor(event())).toEqual(asking);
    expect(ctaFor(event({ prihlaskaUrl: url }))).toEqual(asking);
    expect(ctaFor(undefined)).toEqual(asking);
  });
});

describe('published: a draft stays out of production', () => {
  const items = [{ a: 1 }, { a: 2, draft: true }, { a: 3, draft: false }];
  it('drops drafts when they are not to be shown', () => {
    expect(published(items, false).map((i) => i.a)).toEqual([1, 3]);
  });
  it('keeps them when they are', () => {
    expect(published(items, true)).toHaveLength(3);
  });
  it('reaches inside the landing texts', () => {
    const landing = {
      oTabore: {
        uvod: ['x'],
        body: [
          { nadpis: 'a', text: ['x'] },
          { nadpis: 'b', text: ['x'], draft: true },
        ],
      },
      den: { polozky: [], draft: true },
      proRodice: [
        { id: 'a', kdy: 'tabor' as const, nadpis: 'a', text: ['x'] },
        { id: 'b', kdy: 'tabor' as const, nadpis: 'b', text: ['x'], draft: true },
      ],
    };
    const out = publishedLanding(landing, false);
    expect(out.oTabore.body.map((b) => b.nadpis)).toEqual(['a']);
    expect(out.den).toBeUndefined();
    expect(out.proRodice.map((b) => b.id)).toEqual(['a']);
    expect(publishedLanding(landing, true).den).toBeDefined();
  });
  it('the parts of a day may be out while its hours and the rain still wait', () => {
    const landing = {
      oTabore: { uvod: ['x'], body: [] },
      den: {
        polozky: [{ cas: 'Ráno', text: 'x' }],
        hodiny: { polozky: [{ cas: '7:30', text: 'x' }], draft: true },
        dest: { text: ['x'], draft: true },
      },
      proRodice: [],
    };
    expect(landingSchema.safeParse(landing).success).toBe(true);
    expect(publishedLanding(landing, false).den).toEqual({ polozky: landing.den.polozky });
    expect(publishedLanding(landing, true).den).toEqual(landing.den);
  });
  it('reaches inside a gallery', () => {
    const g = {
      nazev: 'Tábor 2026',
      typ: 'tabor' as const,
      rok: 2026,
      fotky: [
        { soubor: 'a.jpg', ramecek: 'instax' as const, alt: 'a', draft: true },
        { soubor: 'b.jpg', ramecek: 'instax' as const, alt: 'b' },
      ],
    };
    expect(publishedGallery(g, false).fotky.map((f) => f.soubor)).toEqual(['b.jpg']);
    expect(publishedGallery(g, true).fotky).toHaveLength(2);
  });
});

describe('the privacy page waits for the owner (plan 6A, decision 3)', () => {
  it('is out once it is no draft, and in the lab always', () => {
    expect(privacyPublished({ draft: true }, false)).toBe(false);
    expect(privacyPublished({ draft: true }, true)).toBe(true);
    expect(privacyPublished({}, false)).toBe(true);
    expect(privacyPublished({ draft: false }, false)).toBe(true);
  });
  it('the frame of a page links to it only while it is out', () => {
    expect(chromeOf(site(), [], '2026-11-13', false).privacy).toBeUndefined();
    expect(chromeOf(site(), [], '2026-11-13', true).privacy).toEqual({
      text: 'Ochrana osobních údajů',
      href: '/ochrana-osobnich-udaju/',
    });
  });
});

describe('which events show', () => {
  const today = '2026-11-09';
  const past = event({ rok: 2026, stav: 'probehlo', od: '2026-08-01', do: '2026-08-14' });
  const weekend = event({ typ: 'vikendovka', nazev: 'Víkendovka', stav: 'plno', ...dates });
  it('mainEvent skips what has passed and weekends', () => {
    const open = event({ rok: 2027 });
    expect(mainEvent([past, weekend, open], today)).toBe(open);
    expect(mainEvent([past, weekend], today)).toBeUndefined();
    expect(mainEvent([], today)).toBeUndefined();
  });
  it('mainEvent takes the nearest camp', () => {
    const later = event({ rok: 2028 });
    const sooner = event({ rok: 2027 });
    expect(mainEvent([later, sooner], today)).toBe(sooner);
  });
  it('a camp whose last day has gone is over, whatever its state still says', () => {
    const open = (over: Partial<EventData> = {}) =>
      event({
        rok: 2026,
        stav: 'prihlasky-otevreny',
        od: '2026-08-01',
        do: '2026-08-14',
        prihlaskaUrl: 'https://example.org/form.pdf',
        ...over,
      });
    expect(mainEvent([open()], '2026-08-14'), 'the last day still counts').toEqual(open());
    expect(mainEvent([open()], '2026-08-15')).toBeUndefined();
    const gone = open({ typ: 'vikendovka' });
    expect(otherEvents([gone], '2026-08-15')).toEqual([]);
  });
  it('what the price covered is told in the past once the camp is over', () => {
    const cena = { castka: 5400, rok: 2027 };
    expect(includedTitle(event({ rok: 2027, cena }))).toBe('V ceně je');
    expect(includedTitle(event({ rok: 2027, cena, stav: 'probehlo' }))).toBe('V ceně bylo');
    expect(includedTitle(event({ rok: 2028, cena }))).toBe('V roce 2027 bylo v ceně');
  });
  it('lastCamp is the camp that has just been, only while no other is entered', () => {
    const t26 = event({ rok: 2026, od: '2026-08-01', do: '2026-08-14' });
    const t27 = event({ rok: 2027, od: '2027-07-04', do: '2027-07-17' });
    expect(lastCamp([t26], '2026-08-14'), 'the last day still counts').toBeUndefined();
    expect(lastCamp([t26], '2026-08-15')).toBe(t26);
    expect(lastCamp([t26, t27], '2026-11-09'), 'the next one is entered').toBeUndefined();
    expect(lastCamp([t27, t26], '2027-07-18'), 'the newest of them').toBe(t27);
    expect(lastCamp([weekend], '2028-01-01'), 'a weekend away is no camp').toBeUndefined();
    expect(lastCamp([], today)).toBeUndefined();
  });
  it('otherEvents are coming weekends, in order of date', () => {
    const a = event({ typ: 'vikendovka', stav: 'plno', od: '2027-05-01', do: '2027-05-02' });
    const b = event({ typ: 'vikendovka', stav: 'plno', od: '2027-03-01', do: '2027-03-02' });
    const gone = event({ typ: 'vikendovka', stav: 'probehlo', od: '2026-03-01', do: '2026-03-02' });
    expect(otherEvents([a, gone, b, event()], today)).toEqual([b, a]);
  });
});

describe('a year page after its camp', () => {
  const open = event({
    ...dates,
    adresa: { obec: 'Borač', psc: '592 61' },
    stav: 'prihlasky-otevreny',
    prihlaskaUrl: 'https://x.cz/',
    cena: { castka: 5000, rok: 2027 },
  });
  it('the day after the camp its year page shows it as over, whatever its state says', () => {
    const shown = yearPages([open], '2027-08-15')[0]!.event!;
    expect(shown.stav).toBe('probehlo');
    expect(ctaFor(shown)).toEqual({ text: cs.cta.zeptat, href: routes.contacts });
  });
  it('on the last day the camp is still on', () => {
    expect(yearPages([open], '2027-08-14')[0]!.event!.stav).toBe('prihlasky-otevreny');
  });
});

describe('currentDocuments', () => {
  const docs = [
    { nazev: 'a', soubor: '/a.pdf', rocnik: 2026, velikost: '1 MB' },
    { nazev: 'b', soubor: '/b.pdf', rocnik: 2027, velikost: '1 MB' },
  ];
  it('only the year of the event', () => {
    expect(currentDocuments(docs, event()).map((d) => d.nazev)).toEqual(['b']);
  });
  it('nothing without an event', () => {
    expect(currentDocuments(docs, undefined)).toEqual([]);
  });
  it('the application comes first, the others by name', () => {
    const named = (id: string, nazev: string) => ({
      id,
      nazev,
      soubor: `/${id}.pdf`,
      rocnik: 2027,
      velikost: '1 MB',
    });
    const mixed = [
      named('bezinfekcnost-2027', 'Potvrzení o bezinfekčnosti'),
      named('cestne-2027', 'Čestné prohlášení'),
      named('prihlaska-2027', 'Přihláška na tábor 2027'),
      named('souhlas-2027', 'Souhlas s podáváním léků'),
    ];
    expect(currentDocuments(mixed, event()).map((d) => d.nazev)).toEqual([
      'Přihláška na tábor 2027',
      'Čestné prohlášení',
      'Potvrzení o bezinfekčnosti',
      'Souhlas s podáváním léků',
    ]);
  });
});

describe('noticeNow', () => {
  const notice = {
    id: 'x',
    text: 'x',
    typ: 'info' as const,
    od: '2026-11-01',
    do: '2026-11-30',
  };
  it('holds within its dates, the first and the last day included', () => {
    expect(noticeNow(site(notice), '2026-11-01')).toBe(notice);
    expect(noticeNow(site(notice), '2026-11-30')).toBe(notice);
  });
  it('not before and not after', () => {
    expect(noticeNow(site(notice), '2026-10-31')).toBeUndefined();
    expect(noticeNow(site(notice), '2026-12-01')).toBeUndefined();
  });
  it('a notice about a state of the camp goes when the camp leaves that state', () => {
    const preparing = {
      id: 'x',
      text: 'x',
      typ: 'info' as const,
      kdyzStav: 'pripravujeme' as const,
    };
    const today = '2026-11-08';
    expect(noticeNow(site(preparing), today, event())).toBe(preparing);
    expect(
      noticeNow(site(preparing), today, event({ stav: 'prihlasky-otevreny' })),
    ).toBeUndefined();
    expect(noticeNow(site(preparing), today), 'no camp at all').toBeUndefined();
  });
  it('without dates it always holds, and without a notice there is none', () => {
    const open = { id: 'x', text: 'x', typ: 'info' as const };
    expect(noticeNow(site(open), '2026-11-08')).toBe(open);
    expect(noticeNow(site(), '2026-11-08')).toBeUndefined();
  });
});

describe('the schema refuses what would mislead a parent', () => {
  const ok = (over: Partial<EventData>) => eventSchema.safeParse(event(over)).success;
  const adresa = { obec: 'Borač', psc: '592 03' };
  it('accepts a camp in preparation without a date', () => {
    expect(ok({})).toBe(true);
  });
  it('a full camp needs its date', () => {
    expect(ok({ stav: 'plno' })).toBe(false);
    expect(ok({ stav: 'plno', ...dates, adresa })).toBe(true);
  });
  it('the length of an event is its days or its nights', () => {
    expect(ok({ ...dates, adresa, delkaDni: 14 })).toBe(true);
    expect(ok({ ...dates, adresa, delkaDni: 13 })).toBe(true);
    expect(ok({ ...dates, adresa, delkaDni: 10 })).toBe(false);
    expect(ok({ typ: 'vikendovka', od: '2028-04-01', do: '2028-04-01', delkaDni: 1 })).toBe(true);
    expect(ok({ typ: 'vikendovka', od: '2028-04-01', do: '2028-04-02', delkaDni: 2 })).toBe(true);
    expect(ok({ delkaDni: 14 })).toBe(true);
  });
  it('free places are never more than the places', () => {
    expect(ok({ kapacita: 40, volnaMista: 41 })).toBe(false);
    expect(ok({ kapacita: 40, volnaMista: 40 })).toBe(true);
    expect(ok({ volnaMista: 5 })).toBe(true);
  });
  it('a price is in whole crowns', () => {
    expect(ok({ cena: { castka: 5000.5, rok: 2027 } })).toBe(false);
  });
  it('a start needs its end, and comes first', () => {
    expect(ok({ od: '2027-08-01' })).toBe(false);
    expect(ok({ od: '2027-08-14', do: '2027-08-01' })).toBe(false);
  });
  it('open registration needs its address', () => {
    expect(ok({ stav: 'prihlasky-otevreny', ...dates, adresa })).toBe(false);
    expect(
      ok({ stav: 'prihlasky-otevreny', ...dates, adresa, prihlaskaUrl: 'https://x.cz/' }),
    ).toBe(true);
  });
  it('a camp with a date needs the address of its place', () => {
    expect(ok({ typ: 'tabor', ...dates })).toBe(false);
    expect(ok({ typ: 'tabor', ...dates, adresa })).toBe(true);
    expect(ok({ typ: 'vikendovka', ...dates })).toBe(true);
    expect(ok({ typ: 'tabor' })).toBe(true);
  });
  it('an instructor goes by first name only', () => {
    const person = { funkce: 'vedouci' as const, role: 'Vedoucí', poradi: 1 };
    expect(teamSchema.safeParse({ ...person, jmeno: 'Jan Novák' }).success).toBe(false);
    expect(teamSchema.safeParse({ ...person, jmeno: 'Jan' }).success).toBe(true);
    expect(
      teamSchema.safeParse({ ...person, funkce: 'hlavni-vedouci', jmeno: 'Marek Holčák' }).success,
    ).toBe(true);
  });
  it('an unknown field is a typo', () => {
    expect(eventSchema.safeParse({ ...event(), cenna: 1 }).success).toBe(false);
  });
});

describe('the picture on the page about us waits for its photo (P27)', () => {
  const landing = { oTabore: { uvod: ['x'], body: [] }, proRodice: [] };
  const obraz = { soubor: 'obraz/spolecna.jpg', alt: 'Ukázka: společná fotka z tábora' };
  const ok = (over: object) => landingSchema.safeParse({ ...landing, ...over }).success;

  it('can be left out until the owner chooses its photo', () => {
    expect(ok({})).toBe(true);
    expect(ok({ obraz })).toBe(true);
  });
  it('a photo without words for those who cannot see it does not pass', () => {
    expect(ok({ obraz: { ...obraz, alt: '' } })).toBe(false);
    expect(ok({ obraz: { ...obraz, alt: '   ' } })).toBe(false);
    expect(ok({ obraz: { ...obraz, soubor: '' } })).toBe(false);
    expect(ok({ obraz: { ...obraz, popis: 'x' } }), 'a typo').toBe(false);
  });
  it('reaches the page through the loader', () => {
    expect(publishedLanding({ ...landing, obraz }, false).obraz).toEqual(obraz);
    expect(publishedLanding(landing, false).obraz).toBeUndefined();
  });
});

describe('moments on the page about us (owner, 2026-12-18)', () => {
  const landing = { oTabore: { uvod: ['x'], body: [] }, proRodice: [] };
  const moment = { soubor: 'momentky/rano.jpg', alt: 'Ukázka: ráno u stanů', ramecek: 'phone' };
  const ok = (momentky: object[]) => landingSchema.safeParse({ ...landing, momentky }).success;

  it('a moment lies in one of the frames, with words for those who cannot see it', () => {
    expect(ok([moment])).toBe(true);
    for (const ramecek of ['instax', 'classic', 'film', 'phone', 'gopro', 'dslr', 'drone']) {
      expect(ok([{ ...moment, ramecek }]), ramecek).toBe(true);
    }
    expect(ok([{ ...moment, ramecek: 'tablet' }])).toBe(false);
    expect(ok([{ ...moment, alt: ' ' }])).toBe(false);
    expect(ok([{ ...moment, popis: 'x' }]), 'a typo').toBe(false);
  });

  it('six at most', () => {
    expect(ok(Array.from({ length: 6 }, () => moment))).toBe(true);
    expect(ok(Array.from({ length: 7 }, () => moment))).toBe(false);
  });

  it('a draft stays in the lab, and a page with none gets an empty list', () => {
    const parsed = landingSchema.parse({
      ...landing,
      momentky: [moment, { ...moment, soubor: 'momentky/vecer.jpg', draft: true }],
    });
    expect(publishedLanding(parsed, false).momentky).toHaveLength(1);
    expect(publishedLanding(parsed, true).momentky).toHaveLength(2);
    expect(publishedLanding(landingSchema.parse(landing), false).momentky).toEqual([]);
  });
});

describe('what to have ready and what comes next on the application page', () => {
  const landing = { oTabore: { uvod: ['x'], body: [] }, proRodice: [] };
  const line = { text: 'Zdravotní pojišťovnu dítěte' };

  const step = { nadpis: 'Zaplatíte', text: 'Pošleme vám údaje k platbě.' };
  const month = { kdy: 'Červen', co: 'Přijde e-mail s pokyny k odjezdu.' };

  it('a page without them gets empty lists', () => {
    expect(publishedLanding(landingSchema.parse(landing), false).prihlaska).toEqual({
      pripravit: [],
      kroky: [],
      rok: [],
      poznamky: {},
    });
  });
  it('says which year the steps and the months are from, and only over what is shown', () => {
    const poznamky = { kroky: 'V roce 2026.', rok: 'Podle minulých let.' };
    const parsed = landingSchema.parse({
      ...landing,
      prihlaska: { pripravit: [], kroky: [step], rok: [{ ...month, draft: true }], poznamky },
    });
    expect(publishedLanding(parsed, false).prihlaska.poznamky).toEqual({ kroky: 'V roce 2026.' });
    expect(publishedLanding(parsed, true).prihlaska.poznamky).toEqual(poznamky);
  });
  it('a draft line stays in the lab', () => {
    const parsed = landingSchema.parse({
      ...landing,
      prihlaska: { pripravit: [line, { ...line, draft: true }], kroky: [], rok: [] },
    });
    expect(publishedLanding(parsed, false).prihlaska.pripravit).toEqual([line]);
    expect(publishedLanding(parsed, true).prihlaska.pripravit).toHaveLength(2);
  });
  it('the steps and the year show whole or not at all: a way with a hole misleads', () => {
    const parsed = landingSchema.parse({
      ...landing,
      prihlaska: {
        pripravit: [],
        kroky: [step, { ...step, draft: true }],
        rok: [month, month],
      },
    });
    expect(publishedLanding(parsed, false).prihlaska.kroky).toEqual([]);
    expect(publishedLanding(parsed, false).prihlaska.rok).toHaveLength(2);
    expect(publishedLanding(parsed, true).prihlaska.kroky).toHaveLength(2);
  });
  it('an empty line and a typo do not pass', () => {
    const ok = (prihlaska: object) => landingSchema.safeParse({ ...landing, prihlaska }).success;
    const rest = { kroky: [step], rok: [month] };
    expect(ok({ pripravit: [line], ...rest })).toBe(true);
    expect(ok({ pripravit: [{ text: ' ' }], ...rest })).toBe(false);
    expect(ok({ pripravit: [line] })).toBe(false);
    expect(ok({ pripravit: [], ...rest, pak: [] })).toBe(false);
  });
});

describe('content is read only through lib/load', () => {
  const files = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
      entry.isDirectory() ? files(join(dir, entry.name)) : [join(dir, entry.name)],
    );
  it('so no draft can slip past it', () => {
    const root = new URL('..', import.meta.url).pathname;
    const direct = ['pages', 'components', 'layouts']
      .flatMap((dir) => files(join(root, dir)))
      .filter((file) => /getCollection\(|getEntry\(/.test(readFileSync(file, 'utf8')));
    expect(direct).toEqual([]);
  });
});

describe('the menu', () => {
  it('four pages, Informace with four, the year in the first item', () => {
    expect(navEntries(2027)).toEqual([
      { text: 'Tábor 2027', href: '/tabor/2027/' },
      { text: 'Nástěnka', href: '/aktuality/' },
      { text: 'Fotogalerie', href: '/galerie/' },
      { text: 'O nás', href: '/o-nas/' },
      {
        text: 'Informace',
        items: [
          { text: 'Kontakty', href: '/kontakty/' },
          { text: 'Ke stažení', href: '/ke-stazeni/' },
          { text: 'Pro rodiče', href: '/pro-rodice/' },
          { text: 'Kokosy', href: '/kokosy/' },
        ],
      },
    ]);
  });

  it('the yellow button always leads to the application page', () => {
    expect(NAV_CTA).toEqual({ text: 'Přihláška', href: '/prihlaska/' });
  });
});

describe('the year of the camp', () => {
  const t26 = event({ rok: 2026, stav: 'probehlo' });
  const t27 = event({ od: '2027-07-04', do: '2027-07-17' });

  it('is the coming camp, and the next one once it is over', () => {
    expect(campYear([t27], '2026-11-09')).toBe(2027);
    expect(campYear([t27], '2027-07-17')).toBe(2027);
    expect(campYear([t27], '2027-07-18')).toBe(2028);
  });

  it('without a camp it is this summer, the next once September has come, never before 2027', () => {
    // the only camp in draft must not put "Tábor 2026" in the menu in November 2026
    expect(campYear([], '2026-11-09')).toBe(2027);
    expect(campYear([], '2026-03-01')).toBe(2027);
    expect(campYear([], '2028-03-01')).toBe(2028);
    expect(campYear([], '2028-08-31')).toBe(2028);
    expect(campYear([], '2028-09-01')).toBe(2029);
  });

  it('a weekend away is no camp', () => {
    const weekend = event({ typ: 'vikendovka', rok: 2028, od: '2028-04-01', do: '2028-04-02' });
    expect(campYear([t27, weekend], '2027-08-01')).toBe(2028);
    expect(campYear([weekend], '2026-11-09')).toBe(2027);
  });

  it('has a page for every camp since 2027 and for the coming year', () => {
    expect(yearPages([t26, t27], '2026-11-09').map((page) => page.rok)).toEqual([2027]);
    expect(yearPages([t26, t27], '2027-08-01').map((page) => [page.rok, page.event?.rok])).toEqual([
      [2027, 2027],
      [2028, undefined],
    ]);
  });
});

describe('newsOrder', () => {
  const a = { stitek: 'clanek', datum: '2026-10-01' } as const;
  const b = { stitek: 'akce', datum: '2026-09-01', konani: '2026-11-20' } as const;
  const c = { stitek: 'fotky', datum: '2026-10-05' } as const;

  it('a coming event stays on top until its day, the rest newest first', () => {
    expect(newsOrder([a, b, c], '2026-11-20')).toEqual([b, c, a]);
    expect(newsOrder([a, b, c], '2026-11-21')).toEqual([c, a, b]);
  });

  it('two coming events: the nearer one first', () => {
    const d = { stitek: 'akce', datum: '2026-10-10', konani: '2026-12-05' } as const;
    expect(newsOrder([d, b, a], '2026-11-09')).toEqual([b, d, a]);
  });
});

describe('the albums of the gallery (plan 5A)', () => {
  const album = (fotky: { soubor: string; alt: string; id?: string }[]) => ({
    nazev: 'Tábor 2026',
    typ: 'tabor',
    rok: 2026,
    fotky,
  });

  it('two photos with one id stop the build', () => {
    const twins = album([
      { soubor: '2026/a.jpg', alt: 'a' },
      { soubor: '2025/a.jpg', alt: 'b' },
    ]);
    const result = gallerySchema.safeParse(twins);
    expect(result.success).toBe(false);
    expect(result.error?.issues.map((issue) => issue.message).join()).toMatch(/"a"/);
    // a hand-written id keeps them apart
    const apart = album([
      { soubor: '2026/a.jpg', alt: 'a' },
      { soubor: '2025/a.jpg', alt: 'b', id: 'a-2025' },
    ]);
    expect(gallerySchema.safeParse(apart).success).toBe(true);
    // and the same file name may well be in two albums
    expect(gallerySchema.safeParse(album([{ soubor: '2025/a.jpg', alt: 'b' }])).success).toBe(true);
  });

  const fits = (foto: { soubor: string; alt: string; id?: string }) =>
    gallerySchema.safeParse(album([foto])).success;
  const messages = (fotky: { soubor: string; alt: string; id?: string }[]) =>
    gallerySchema.safeParse(album(fotky)).error?.issues.map((issue) => issue.message) ?? [];

  it('a hand-written id has the shape a file name would give it, and only its own error', () => {
    for (const id of ['-ohen', 'ohen-', 'ohen--u-vody']) {
      expect(fits({ soubor: 'a.jpg', alt: 'a', id }), id).toBe(false);
    }
    expect(fits({ soubor: 'a.jpg', alt: 'a', id: 'ohen-u-vody-2' })).toBe(true);
    // the file name does not matter once the id is written by hand
    expect(messages([{ soubor: 'a.jpg', alt: 'a', id: 'Ohen' }])).toHaveLength(1);
    expect(messages([{ soubor: '2026/!!!.jpg', alt: 'a', id: '-x' }]).join()).not.toMatch(
      /letter or digit/,
    );
    expect(messages([{ soubor: '2026/!!!.jpg', alt: 'a' }]).join()).toMatch(/letter or digit/);
  });

  it('a photo never takes the address of a way to view its album', () => {
    // plans 5B and 5C put the modes of an album next to its photos
    for (const mode of ['kino', 'stahnout']) {
      expect(messages([{ soubor: `2026/${mode}.jpg`, alt: 'a' }]).join(), mode).toMatch(
        new RegExp(`"${mode}".*another id`),
      );
      expect(fits({ soubor: 'a.jpg', alt: 'a', id: mode }), mode).toBe(false);
    }
    expect(fits({ soubor: '2026/kino-v-lese.jpg', alt: 'a' })).toBe(true);
  });

  it('the mode names live in one place', () => {
    // lib/photo-id.ts holds them (code review Z37): the schema takes them from there, and says where
    expect(ALBUM_MODES).toEqual(['kino', 'stahnout']);
    for (const mode of ALBUM_MODES) {
      expect(fits({ soubor: 'a.jpg', alt: 'a', id: mode }), mode).toBe(false);
      expect(messages([{ soubor: 'a.jpg', alt: 'a', id: mode }]).join(), mode).toMatch(
        /ALBUM_MODES/,
      );
    }
    const schemas = readFileSync('src/lib/schemas.ts', 'utf8');
    for (const mode of ALBUM_MODES) expect(schemas, mode).not.toContain(`'${mode}'`);
  });

  it('an id goes into an address: a-z, 0-9 and a dash, and never empty', () => {
    expect(fits({ soubor: 'a.jpg', alt: 'a', id: 'Ohen' })).toBe(false);
    expect(fits({ soubor: 'a.jpg', alt: 'a', id: 'oheň' })).toBe(false);
    expect(fits({ soubor: '2026/!!!.jpg', alt: 'a' })).toBe(false);
    expect(fits({ soubor: '2026/!!!.jpg', alt: 'a', id: 'vykricniky' })).toBe(true);
  });

  it('an album holds prints only, and sixty at most', () => {
    const print = (ramecek: string) =>
      gallerySchema.safeParse(album([{ soubor: 'a.jpg', alt: 'a', ramecek } as never])).success;
    expect(print('instax')).toBe(true);
    expect(print('classic')).toBe(true);
    for (const device of ['drone', 'gopro', 'dslr', 'film']) expect(print(device)).toBe(false);
    const many = (n: number) =>
      album(Array.from({ length: n }, (_, i) => ({ soubor: `${i}.jpg`, alt: `${i}` })));
    expect(gallerySchema.safeParse(many(60)).success).toBe(true);
    expect(gallerySchema.safeParse(many(61)).success).toBe(false);
  });

  it('an album with a link or photos stands on the shelf, an empty one does not', () => {
    const albums = [
      { id: 'tabor-2026', fotky: [{ soubor: 'a.jpg', alt: 'a' }] },
      { id: 'tabor-2025', externi: 'https://example.com/', fotky: [] },
      { id: 'vikendovka-2025', fotky: [] },
    ];
    expect(albumsWithContent(albums).map((a) => a.id)).toEqual(['tabor-2026', 'tabor-2025']);
  });

  it('only an album with photos of its own has a page: one with only Rajče leads there', () => {
    const [photos, rajce, empty] = [
      { fotky: [{ soubor: 'a.jpg', alt: 'a' }] },
      { externi: 'https://example.com/', fotky: [] },
      { fotky: [] },
    ];
    expect(albumHasPage(photos!)).toBe(true);
    expect(albumHasPage(rajce!)).toBe(false);
    expect(albumHasPage(empty!)).toBe(false);
  });

  it('the newest year first, and in a year the camp before the weekend', () => {
    const albums = [
      { id: 'vikendovka-2025', typ: 'vikendovka', rok: 2025 },
      { id: 'tabor-2024', typ: 'tabor', rok: 2024 },
      { id: 'tabor-2025', typ: 'tabor', rok: 2025 },
      { id: 'vikendovka-2026', typ: 'vikendovka', rok: 2026 },
    ] as const;
    expect(albumOrder([...albums]).map((a) => a.id)).toEqual([
      'vikendovka-2026',
      'tabor-2025',
      'vikendovka-2025',
      'tabor-2024',
    ]);
  });
});

describe('rules over a whole collection, held at build time too (code review A4)', () => {
  const person = (jmeno: string, funkce: string) =>
    teamSchema.parse({ jmeno, funkce, role: 'role', poradi: 1 });

  it('the team has exactly one main leader', () => {
    expect(
      teamProblems([person('Marek Holčák', 'hlavni-vedouci'), person('Ema', 'vedouci')]),
    ).toEqual([]);
    // a second one would pass every single entry, and .find() would quietly take the first
    expect(
      teamProblems([person('A B', 'hlavni-vedouci'), person('C D', 'hlavni-vedouci')]),
    ).toEqual(['team: 2 people are hlavni-vedouci (A B, C D), there must be exactly one']);
    expect(teamProblems([person('Ema', 'vedouci')])).toEqual([
      'team: 0 people are hlavni-vedouci (), there must be exactly one',
    ]);
  });

  const albums = [
    { id: 'tabor-2025', typ: 'tabor', rok: 2025 },
    { id: 'vikendovka-2025', typ: 'vikendovka', rok: 2025 },
  ] as const;

  it('an article names an album that is there', () => {
    expect(
      albumProblems(
        [
          { id: 'tabor', album: 'tabor-2025' },
          { id: 'weekend', album: 'vikendovka-2025' },
        ],
        [...albums],
      ),
    ).toEqual([]);
    // a typo would build, and the pile would quietly show drawings instead of the photos
    expect(albumProblems([{ id: 'fotogalerie-2025', album: 'tabor-2o25' }], [...albums])).toEqual([
      'articles/fotogalerie-2025: album "tabor-2o25" is not in gallery.json',
    ]);
  });

  it('a photo article without an album is no problem: it takes the camp of its year', () => {
    expect(albumProblems([{ id: 'fotogalerie-2023' }], [...albums])).toEqual([]);
  });

  it('an album goes by its event, or an article without `album` would never find it', () => {
    expect(albumProblems([], [{ id: 'tabor-25', typ: 'tabor', rok: 2025 }])).toEqual([
      'gallery: "tabor-25" is the tabor of 2025, its key must be "tabor-2025"',
    ]);
  });
});

describe('the schema refuses a phone written another way', () => {
  const person = { jmeno: 'Ema', funkce: 'vedouci', role: 'role', poradi: 1 };
  const okPhone = (telefon: string) => teamSchema.safeParse({ ...person, telefon }).success;
  it('a phone is written in groups of three, with or without its country', () => {
    expect(okPhone('736 210 687')).toBe(true);
    expect(okPhone('+421 900 111 222')).toBe(true);
    expect(okPhone('736210687')).toBe(false);
    expect(okPhone('736 210 68')).toBe(false);
  });
});

describe('one rule for what several pages derive (code review A2)', () => {
  const person = (jmeno: string, funkce: string, telefon?: string) =>
    teamSchema.parse({ jmeno, funkce, role: 'role', poradi: 1, ...(telefon && { telefon }) });
  const team = [person('Ema', 'vedouci'), person('Marek Holčák', 'hlavni-vedouci', '736 210 687')];

  it('nurseOf finds the nurse by role', () => {
    expect(nurseOf([...team, person('Vendula Poláčková', 'zdravotnice')])).toEqual({
      jmeno: 'Vendula Poláčková',
    });
    expect(nurseOf(team)).toBeUndefined();
  });

  it('the main leader, and the number to call them on', () => {
    expect(leaderOf(team)?.jmeno).toBe('Marek Holčák');
    expect(leaderPhone(team)).toEqual({ jmeno: 'Marek Holčák', telefon: '736 210 687' });
    expect(leaderPhone([person('Marek Holčák', 'hlavni-vedouci')])).toBeUndefined();
    expect(leaderOf([])).toBeUndefined();
  });

  it('the landing shows the first reference, the about page the rest', () => {
    const refs = [1, 2, 3].map((rok) => ({ text: 't', jmeno: 'j', rok }));
    expect(splitReferences(refs)).toEqual({ featured: refs[0], others: refs.slice(1) });
    expect(splitReferences([])).toEqual({ featured: undefined, others: [] });
  });

  it('the frame of a page: the menu for the coming year, its button and the notice of the day', () => {
    const notice = { id: 'x', text: 'x', typ: 'info' as const, od: '2026-11-01', do: '2026-11-30' };
    const frame = chromeOf(site(notice), [event({ rok: 2027 })], '2026-11-09', false);
    expect(frame.nav[0]).toEqual({ text: 'Tábor 2027', href: '/tabor/2027/' });
    expect(frame.cta).toEqual({ text: 'Přihláška', href: '/prihlaska/' });
    expect(frame.notice).toBe(notice);
    expect(frame.site.notice).toBe(notice);
    expect(chromeOf(site(notice), [], '2026-12-01', false).notice).toBeUndefined();
  });
});

describe('the application page: what a parent can do there (ADR 0010)', () => {
  const doc = (id: string, rocnik: number) => ({
    id,
    nazev: `Dokument ${rocnik}`,
    soubor: `/${id}.pdf`,
    rocnik,
    velikost: '236 kB',
  });
  const docs = [
    doc('prihlaska-2026', 2026),
    doc('posudek-2027', 2027),
    doc('prihlaska-2027', 2027),
  ];
  const form = 'https://forms.example/tabor-2027';

  it('open: where to apply, and the application of the year to download', () => {
    const open = event({ stav: 'prihlasky-otevreny', prihlaskaUrl: form });
    expect(applicationActions(open, docs)).toEqual([
      { text: 'Přihlásit dítě', href: form, primary: true },
      { text: 'Stáhnout přihlášku (PDF, 236 kB)', href: '/prihlaska-2027.pdf', primary: false },
    ]);
  });

  it('full: the waiting list, and the application still to download', () => {
    const full = event({ stav: 'plno', prihlaskaUrl: form });
    expect(applicationActions(full, docs)).toEqual([
      { text: 'Zapsat do pořadníku', href: form, primary: true },
      { text: 'Stáhnout přihlášku (PDF, 236 kB)', href: '/prihlaska-2027.pdf', primary: false },
    ]);
    // without a form there is nobody but the leader to ask
    expect(applicationActions(event({ stav: 'plno' }), [])).toEqual([
      { text: 'Zapsat do pořadníku', href: '/kontakty/', primary: true },
    ]);
  });

  it('a link that is the document itself is offered once, and says that it is a file', () => {
    const open = event({ stav: 'prihlasky-otevreny', prihlaskaUrl: '/prihlaska-2027.pdf' });
    expect(applicationActions(open, docs)).toEqual([
      { text: 'Stáhnout přihlášku (PDF, 236 kB)', href: '/prihlaska-2027.pdf', primary: true },
    ]);
    // full: a file is no waiting list, so the place on it is asked for and the file says it is one
    expect(applicationActions({ ...open, stav: 'plno' }, docs)).toEqual([
      { text: 'Zapsat do pořadníku', href: '/kontakty/', primary: true },
      { text: 'Stáhnout přihlášku (PDF, 236 kB)', href: '/prihlaska-2027.pdf', primary: false },
    ]);
  });

  it('in preparation: no application of another year, only a way to ask', () => {
    expect(applicationActions(event({}), docs)).toEqual([
      { text: 'Zeptat se na termín', href: '/kontakty/', primary: true },
    ]);
    expect(applicationActions(undefined, docs)).toEqual([
      { text: 'Zeptat se na termín', href: '/kontakty/', primary: true },
    ]);
  });
});

describe('yearStage', () => {
  const theme = { rok: 2027 };
  it('before the theme is out the year is a workshop: the theme is being cut', () => {
    expect(yearStage(2027, { stav: 'pripravujeme' }, theme, false)).toBe('workshop');
    expect(yearStage(2027, { stav: 'prihlasky-otevreny' }, theme, false)).toBe('workshop');
  });
  it('a year nobody entered yet is a workshop too', () => {
    expect(yearStage(2028, undefined, theme, true)).toBe('workshop');
  });
  it('the theme shown, its own year tells the story', () => {
    expect(yearStage(2027, { stav: 'pripravujeme' }, theme, true)).toBe('story');
    expect(yearStage(2027, { stav: 'probehlo' }, theme, true)).toBe('story');
  });
  it("another year's theme is not this year's story", () => {
    expect(yearStage(2028, { stav: 'pripravujeme' }, theme, true)).toBe('workshop');
  });
  it('a camp that is over and never showed a theme has nothing left to cut', () => {
    expect(yearStage(2027, { stav: 'probehlo' }, theme, false)).toBe('plain');
  });
});

describe('a made-up date and price (ADR 0038)', () => {
  const ukazka = { od: '2027-07-03', do: '2027-07-16', cena: 5400, kapacita: 60 };

  it('stand in for what the camp does not have yet, each said to be made up', () => {
    const plan = event({ ukazka, cena: { castka: 5000, rok: 2026 } });
    const { event: shown, sample } = withSample(plan);
    expect(shown).toMatchObject({ od: ukazka.od, do: ukazka.do, kapacita: 60 });
    expect(shown.cena).toEqual({ castka: 5400, rok: 2027 });
    expect([...sample].sort()).toEqual(['cena', 'kapacita', 'termin']);
    expect(plan.od, 'the event itself stays as it was').toBeUndefined();
  });

  it('never replace a real one', () => {
    const real = event({ ...dates, cena: { castka: 6000, rok: 2027 }, kapacita: 40, ukazka });
    const { event: shown, sample } = withSample(real);
    expect(shown).toEqual(real);
    expect(sample.size).toBe(0);
  });

  it('end with the preparations: open registration shows real values alone', () => {
    const open = event({ ...dates, stav: 'prihlasky-otevreny', ukazka });
    expect(withSample(open).sample.size).toBe(0);
  });

  it('do not reach a production page', () => {
    expect(withoutSamples([event({ ukazka })], false)[0]).not.toHaveProperty('ukazka');
    expect(withoutSamples([event({ ukazka })], true)[0]).toHaveProperty('ukazka');
  });
});
