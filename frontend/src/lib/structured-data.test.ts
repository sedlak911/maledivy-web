import { describe, expect, it } from 'vitest';
import type { EventData, SiteData } from './schemas';
import { jsonLd, structuredData } from './structured-data';

const ORIGIN = 'https://dt-maledivy.cz/';
const site = {
  slogan: 'x',
  poradatel: { nazev: 'Spolek z. s.', ico: '14185946', adresa: 'Nové sady 988/2, 602 00 Brno' },
  kontakt: { jmeno: 'J', telefon: '736 210 687', email: 'a@b.cz' },
  socialni: [{ nazev: 'Instagram', url: 'https://www.instagram.com/x/' }],
} as unknown as SiteData;
const camp = {
  typ: 'tabor',
  nazev: 'Letní tábor 2027',
  rok: 2027,
  stav: 'pripravujeme',
  misto: 'Borač u Doubravníku',
  vek: { od: 6, do: 16 },
  zahrnuje: [],
} as unknown as EventData;
const typeOf = (found: object[]) => found.map((item) => (item as { '@type': string })['@type']);

describe('structuredData', () => {
  it('describes the organiser from site.json', () => {
    const [organiser] = structuredData(site, ORIGIN) as Record<string, unknown>[];
    expect(organiser).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Spolek z. s.',
      identifier: '14185946',
      url: ORIGIN,
      address: 'Nové sady 988/2, 602 00 Brno',
      telephone: '736 210 687',
      email: 'a@b.cz',
      sameAs: ['https://www.instagram.com/x/'],
    });
  });

  it('gives no Event without a confirmed date', () => {
    expect(typeOf(structuredData(site, ORIGIN, camp))).toEqual(['Organization']);
  });

  it('gives no Event from a draft', () => {
    const draft = { ...camp, od: '2027-07-03', do: '2027-07-17', draft: true };
    expect(typeOf(structuredData(site, ORIGIN, draft))).toEqual(['Organization']);
  });

  it('gives an Event with its dates and place once they are confirmed', () => {
    const dated = { ...camp, od: '2027-07-03', do: '2027-07-17' };
    const [, event] = structuredData(site, ORIGIN, dated) as Record<string, unknown>[];
    expect(event).toMatchObject({
      '@type': 'Event',
      name: 'Letní tábor 2027',
      startDate: '2027-07-03',
      endDate: '2027-07-17',
      location: { '@type': 'Place', name: 'Borač u Doubravníku' },
      organizer: { '@type': 'Organization', name: 'Spolek z. s.' },
    });
  });

  it('offers a price only for the year of the camp', () => {
    const dated = { ...camp, od: '2027-07-03', do: '2027-07-17' };
    const old = { ...dated, cena: { castka: 5000, rok: 2026 } };
    const now = { ...dated, cena: { castka: 5500, rok: 2027 } };
    const offersOf = (event: EventData) =>
      (structuredData(site, ORIGIN, event)[1] as Record<string, unknown>).offers;
    expect(offersOf(old)).toBeUndefined();
    expect(offersOf(now)).toMatchObject({ price: 5500, priceCurrency: 'CZK' });
  });
});

describe('jsonLd', () => {
  it('escapes a closing script tag', () => {
    const text = jsonLd([{ name: '</script><script>alert(1)</script>' }]);
    expect(text).not.toContain('<');
    expect(JSON.parse(text)).toEqual([{ name: '</script><script>alert(1)</script>' }]);
  });
});
