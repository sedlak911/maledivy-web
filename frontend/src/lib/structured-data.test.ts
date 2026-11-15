import { describe, expect, it } from 'vitest';
import campJson from '../content/events/tabor-2027.json';
import cs from '../i18n/cs.json';
import { BRAND_FILES } from './brand-kit';
import { yearPages } from './content';
import { campDescription, landingDescription } from './descriptions';
import { routes } from './routes';
import { eventSchema, type EventData, type SiteData } from './schemas';
import { breadcrumbs, eventData, jsonLd, structuredData } from './structured-data';

/** as Astro.site gives it: the origin with its slash */
const ORIGIN = 'https://dt-maledivy.cz/';
const site = {
  slogan: 'x',
  poradatel: {
    nazev: 'Spolek z. s.',
    ico: '14185946',
    adresa: { ulice: 'Nové sady 988/2', cast: 'Staré Brno', psc: '602 00', obec: 'Brno' },
    odRoku: 2022,
  },
  kontakt: { jmeno: 'J', telefon: '736 210 687', email: 'a@b.cz' },
  socialni: [{ nazev: 'Instagram', url: 'https://www.instagram.com/x/' }],
} as unknown as SiteData;
/** the camp as the content has it: its place and ages, no dates yet */
const camp = eventSchema.parse(campJson);
const dated: EventData = { ...camp, od: '2027-07-03', do: '2027-07-17' };
const typeOf = (found: object[]) => found.map((item) => (item as { '@type': string })['@type']);
const node = (item: unknown) => item as Record<string, unknown>;

describe('structuredData', () => {
  it('Organization.address is a PostalAddress', () => {
    const [organiser] = structuredData(site, ORIGIN);
    expect(node(organiser).address).toEqual({
      '@type': 'PostalAddress',
      streetAddress: 'Nové sady 988/2',
      addressLocality: 'Brno',
      postalCode: '602 00',
      addressCountry: 'CZ',
    });
  });

  it('telephone in the data block is +420 736 210 687', () => {
    const [organiser] = structuredData(site, ORIGIN);
    expect(node(organiser).telephone).toBe('+420 736 210 687');
    const abroad = { ...site, kontakt: { ...site.kontakt!, telefon: '+421 900 111 222' } };
    expect(node(structuredData(abroad, ORIGIN)[0]).telephone).toBe('+421 900 111 222');
  });

  it("the organiser's description is the landing's, from the camp it shows", () => {
    const [organiser] = structuredData(site, ORIGIN, camp);
    expect(node(organiser).description).toBe(landingDescription(camp));
  });

  it('an organiser without odRoku has no foundingDate', () => {
    const withoutYear = {
      ...site,
      poradatel: { ...site.poradatel, odRoku: undefined },
    } as unknown as SiteData;
    expect(structuredData(withoutYear, ORIGIN)[0]).not.toHaveProperty('foundingDate');
  });

  it('describes the organiser from site.json', () => {
    const [organiser] = structuredData(site, ORIGIN);
    expect(organiser).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Spolek z. s.',
      identifier: '14185946',
      url: ORIGIN,
      telephone: '+420 736 210 687',
      email: 'a@b.cz',
      sameAs: ['https://www.instagram.com/x/'],
    });
  });

  it('the organisation names its logo, founding year and other name', () => {
    const png = BRAND_FILES.find(({ id }) => id === 'logoPng')!;
    const [organiser] = structuredData(site, ORIGIN);
    expect(organiser).toMatchObject({
      '@id': 'https://dt-maledivy.cz/#spolek',
      alternateName: cs.nazevWebu,
      logo: `https://dt-maledivy.cz/brand/${png.file}`,
      description: landingDescription(undefined),
      foundingDate: '2022',
    });
    expect(node(organiser).logo).toMatch(/\.png$/);
  });

  it('an event with dates gives its address, ages and description', () => {
    const event = eventData(dated, ORIGIN);
    expect(event).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'Event',
      name: 'Letní tábor 2027',
      startDate: '2027-07-03',
      endDate: '2027-07-17',
      eventStatus: 'https://schema.org/EventScheduled',
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      location: {
        '@type': 'Place',
        name: 'Borač u Doubravníku',
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Borač',
          postalCode: '592 61',
          addressCountry: 'CZ',
        },
      },
      typicalAgeRange: '6-16',
      description: campDescription(dated),
      image: 'https://dt-maledivy.cz/brand/og.jpg',
      organizer: { '@id': 'https://dt-maledivy.cz/#spolek' },
    });
    // the landing gives it after the organisation it points to
    expect(typeOf(structuredData(site, ORIGIN, dated))).toEqual(['Organization', 'Event']);
    expect(structuredData(site, ORIGIN, dated)[1]).toEqual(event);
    // a place with no address entered is named, never given an address
    expect(node(eventData({ ...dated, adresa: undefined }, ORIGIN)).location).toEqual({
      '@type': 'Place',
      name: 'Borač u Doubravníku',
    });
  });

  it('the Event points to the organisation given with it', () => {
    // what the landing and the year's page pass to Layout: the organiser first, then its camp
    const [organiser, event] = structuredData(site, ORIGIN, dated).map(node);
    expect(node(event!.organizer)['@id']).toBe(organiser!['@id']);
    expect(organiser!['@type']).toBe('Organization');
  });

  it('an event without dates or in draft gives no Event', () => {
    const draft = { ...dated, draft: true };
    expect(eventData(camp, ORIGIN)).toBeUndefined();
    expect(eventData(draft, ORIGIN)).toBeUndefined();
    expect(typeOf(structuredData(site, ORIGIN, camp))).toEqual(['Organization']);
    expect(typeOf(structuredData(site, ORIGIN, draft))).toEqual(['Organization']);
  });

  it('an offer carries the sign-up address, and only with the price of the year', () => {
    const offersOf = (event: EventData) => node(eventData(event, ORIGIN)).offers;
    expect(offersOf({ ...dated, cena: { castka: 5000, rok: 2026 } })).toBeUndefined();
    expect(offersOf({ ...dated, cena: undefined })).toBeUndefined();
    expect(offersOf({ ...dated, cena: { castka: 5500, rok: 2027 } })).toEqual({
      '@type': 'Offer',
      price: 5500,
      priceCurrency: 'CZK',
      url: `https://dt-maledivy.cz${routes.registration}`,
      availability: 'https://schema.org/PreOrder',
    });
  });

  it('an offer says whether places are left, and a camp that is over offers nothing', () => {
    const priced = { ...dated, cena: { castka: 5500, rok: 2027 } };
    const availability = (stav: EventData['stav']) =>
      node(node(eventData({ ...priced, stav }, ORIGIN)).offers ?? {}).availability;
    expect(availability('pripravujeme')).toBe('https://schema.org/PreOrder');
    expect(availability('prihlasky-otevreny')).toBe('https://schema.org/InStock');
    expect(availability('plno')).toBe('https://schema.org/SoldOut');
    expect(node(eventData({ ...priced, stav: 'probehlo' }, ORIGIN)).offers).toBeUndefined();
  });
});

describe('breadcrumbs', () => {
  it('breadcrumbs start at Úvod and number their items from 1', () => {
    const trail = [
      { name: cs.nav.nastenka, path: routes.news },
      { name: 'Po stopách Borače', path: routes.article('po-stopach-borace') },
    ];
    // canonical as Layout gives it: the page's path against the site
    const canonical = (path: string) => new URL(path, ORIGIN).href;
    expect(breadcrumbs(ORIGIN, trail)).toEqual({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: cs.drobky.uvod, item: canonical(routes.home) },
        { '@type': 'ListItem', position: 2, name: 'Nástěnka', item: canonical(routes.news) },
        {
          '@type': 'ListItem',
          position: 3,
          name: 'Po stopách Borače',
          item: 'https://dt-maledivy.cz/aktuality/po-stopach-borace/',
        },
      ],
    });
    expect(cs.drobky.uvod).toBe('Úvod');
  });
});

describe('jsonLd', () => {
  it('a name with </script> cannot end the data block', () => {
    const name = '</script><script>alert(1)</script>"&';
    const data = [
      ...structuredData({ ...site, poradatel: { ...site.poradatel, nazev: name } }, ORIGIN, {
        ...dated,
        nazev: name,
        misto: name,
      }),
      breadcrumbs(ORIGIN, [{ name, path: '/aktuality/x/' }]),
    ];
    const text = jsonLd(data);
    expect(text).not.toMatch(/<\/script/i);
    expect(text).not.toContain('<');
    const [organiser, event, trail] = JSON.parse(text) as Record<string, unknown>[];
    expect(organiser!.name).toBe(name);
    expect(event!.name).toBe(name);
    expect(node(event!.location).name).toBe(name);
    expect((trail!.itemListElement as { name: string }[])[1]!.name).toBe(name);
  });
});

describe('a year page after its camp', () => {
  it('a camp over by its date offers nothing on its year page', () => {
    const open: EventData = {
      ...dated,
      od: '2027-08-01',
      do: '2027-08-14',
      stav: 'prihlasky-otevreny',
      prihlaskaUrl: 'https://x.cz/',
      cena: { castka: 5000, rok: 2027 },
    };
    const shown = yearPages([open], '2027-08-15')[0]!.event!;
    expect(eventData(shown, ORIGIN)).not.toHaveProperty('offers');
  });
});
