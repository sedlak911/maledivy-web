import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  contentConflicts,
  ctaFor,
  currentDocuments,
  eventsWithPage,
  linesOf,
  mainEvent,
  navItems,
  noticeNow,
  otherEvents,
  published,
  publishedGallery,
  publishedLanding,
  yearsWithContent,
} from './content';
import { eventSchema, type EventData, type SiteData, teamSchema } from './schemas';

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
  const url = 'https://example.cz/prihlaska';
  it('open registration', () => {
    const e = event({ stav: 'prihlasky-otevreny', ...dates, prihlaskaUrl: url });
    expect(ctaFor(e)).toEqual({ text: 'Přihlásit dítě', href: url });
  });
  it('full: the waiting list', () => {
    expect(ctaFor(event({ stav: 'plno', ...dates, prihlaskaUrl: url }))).toEqual({
      text: 'Zapsat do pořadníku',
      href: url,
    });
    expect(ctaFor(event({ stav: 'plno', ...dates }))).toEqual({
      text: 'Zapsat do pořadníku',
      href: '/kontakt/',
    });
  });
  it('in preparation it never leads to a form, nor does no event at all', () => {
    const asking = { text: 'Zeptat se na termín', href: '/kontakt/' };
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
      den: { polozky: [], dest: ['x'], draft: true },
      proRodice: [
        { id: 'a', nadpis: 'a', text: ['x'] },
        { id: 'b', nadpis: 'b', text: ['x'], draft: true },
      ],
      doTymu: { nadpis: 'x', text: ['x'], odkaz: { text: 'x', href: '/' }, draft: true },
    };
    const out = publishedLanding(landing, false);
    expect(out.oTabore.body.map((b) => b.nadpis)).toEqual(['a']);
    expect(out.den).toBeUndefined();
    expect(out.proRodice.map((b) => b.id)).toEqual(['a']);
    expect(out.doTymu).toBeUndefined();
    expect(publishedLanding(landing, true).den).toBeDefined();
  });
  it('reaches inside a gallery', () => {
    const g = {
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
    expect(eventsWithPage([gone], '2026-08-15')).toEqual([]);
  });
  it('otherEvents are coming weekends, in order of date', () => {
    const a = event({ typ: 'vikendovka', stav: 'plno', od: '2027-05-01', do: '2027-05-02' });
    const b = event({ typ: 'vikendovka', stav: 'plno', od: '2027-03-01', do: '2027-03-02' });
    const gone = event({ typ: 'vikendovka', stav: 'probehlo', od: '2026-03-01', do: '2026-03-02' });
    expect(otherEvents([a, gone, b, event()], today)).toEqual([b, a]);
  });
  it('eventsWithPage leaves out what has passed', () => {
    expect(eventsWithPage([past, weekend], today)).toEqual([weekend]);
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

describe('linesOf', () => {
  it('fills lines in order and leaves the rest on a shorter one', () => {
    expect(linesOf([1, 2, 3], 2)).toEqual([[1, 2], [3]]);
    expect(linesOf([1, 2], 2)).toEqual([[1, 2]]);
    expect(linesOf([], 2)).toEqual([]);
  });
});

describe('contentConflicts: prose that a change to the event would make untrue', () => {
  const landing = (text: string[]) => [{ id: 'cena', nadpis: 'Cena', text }];
  const priced = event({ cena: { castka: 5500, rok: 2027 } });
  it('a price of the camp year ends the promise to publish one', () => {
    expect(contentConflicts(priced, landing(['Cenu zveřejníme spolu s termínem.']))).toHaveLength(
      1,
    );
    expect(contentConflicts(priced, landing(['Cena je na kartě.']))).toEqual([]);
  });
  it('an older price leaves it standing', () => {
    const old = event({ cena: { castka: 5000, rok: 2026 } });
    expect(contentConflicts(old, landing(['Cenu zveřejníme spolu s termínem.']))).toEqual([]);
    expect(contentConflicts(undefined, landing(['Cenu zveřejníme.']))).toEqual([]);
  });
});

describe('the schema refuses what would mislead a parent', () => {
  const ok = (over: Partial<EventData>) => eventSchema.safeParse(event(over)).success;
  it('accepts a camp in preparation without a date', () => {
    expect(ok({})).toBe(true);
  });
  it('a full camp needs its date', () => {
    expect(ok({ stav: 'plno' })).toBe(false);
    expect(ok({ stav: 'plno', ...dates })).toBe(true);
  });
  it('a start needs its end, and comes first', () => {
    expect(ok({ od: '2027-08-01' })).toBe(false);
    expect(ok({ od: '2027-08-14', do: '2027-08-01' })).toBe(false);
  });
  it('open registration needs its address', () => {
    expect(ok({ stav: 'prihlasky-otevreny', ...dates })).toBe(false);
    expect(ok({ stav: 'prihlasky-otevreny', ...dates, prihlaskaUrl: 'https://x.cz/' })).toBe(true);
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

describe('navItems', () => {
  const hrefs = (hasDay: boolean, hasEvent: boolean) =>
    navItems(hasDay, hasEvent).map((item) => item.href);

  it('links to a section only when the section has data', () => {
    expect(hrefs(false, true)).not.toContain('/#den');
    expect(hrefs(true, false)).not.toContain('/#termin');
    expect(hrefs(true, true)).toEqual(expect.arrayContaining(['/#den', '/#termin']));
  });

  it('always has the pages that exist anyway', () => {
    expect(hrefs(false, false)).toEqual([
      '/#o-tabore',
      '/pro-rodice/',
      '/galerie/',
      '/clanky/',
      '/kontakt/',
    ]);
  });
});

describe('yearsWithContent', () => {
  it('drops a year with neither photos nor an album', () => {
    const years = [
      { rok: 2026, externi: 'https://example.com/', fotky: [] },
      { rok: 2025, fotky: [] },
    ];
    expect(yearsWithContent(years).map((year) => year.rok)).toEqual([2026]);
  });
});
