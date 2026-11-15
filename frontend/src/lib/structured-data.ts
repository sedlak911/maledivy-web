import cs from '../i18n/cs.json';
import { BRAND_FILES } from './brand-kit';
import { campDescription, landingDescription } from './descriptions';
import { routes } from './routes';
import type { EventData, SiteAddress, SiteData } from './schemas';

/**
 * What a search engine reads about the camp, only from what the content files confirm (plan 6B).
 * Layout writes it as the page's one data block: the organiser and its camp on the landing and on
 * the year's page (the camp points to the organiser by @id, which resolves on its own page only),
 * and on every page but the landing the way there from Úvod.
 */

const SCHEMA = 'https://schema.org';
/** the organiser has one name for every page that points to it */
const organiserId = (origin: string) => new URL('/#spolek', origin).href;
const absolute = (path: string, origin: string) => new URL(path, origin).href;
/** the flat logo drawn for the media, as a picture a search engine can show */
const LOGO = BRAND_FILES.find(({ id }) => id === 'logoPng')!.file;

/** the society's address as schema.org has it; the line the footer prints comes from the same fields */
const postalAddress = (adresa: SiteAddress) => ({
  '@type': 'PostalAddress',
  streetAddress: adresa.ulice,
  addressLocality: adresa.obec,
  postalCode: adresa.psc,
  addressCountry: 'CZ',
});

/** the number as a search engine wants it, with the Czech dialling code unless it brings its own */
const internationalPhone = (telefon: string) =>
  telefon.startsWith('+') ? telefon : `+420 ${telefon}`;

export function structuredData(site: SiteData, origin: string, event?: EventData): object[] {
  const { nazev, ico, adresa, odRoku } = site.poradatel;
  const details = {
    ...(adresa && { address: postalAddress(adresa) }),
    ...(site.kontakt?.telefon && { telephone: internationalPhone(site.kontakt.telefon) }),
    ...(site.kontakt?.email && { email: site.kontakt.email }),
    ...(site.socialni?.length && { sameAs: site.socialni.map(({ url }) => url) }),
  };
  const camp = event && eventData(event, origin);
  return [
    {
      '@context': SCHEMA,
      '@type': 'Organization',
      '@id': organiserId(origin),
      name: nazev,
      alternateName: cs.nazevWebu,
      identifier: ico,
      url: origin,
      logo: absolute(`/brand/${LOGO}`, origin),
      description: landingDescription(event),
      foundingDate: String(odRoku),
      ...details,
    },
    ...(camp ? [camp] : []),
  ];
}

/**
 * The camp of a year, once its dates are confirmed and it is no draft: a camp without a date has no
 * Event yet, and a price from another year is no offer.
 */
export function eventData(event: EventData, origin: string): object | undefined {
  if (!event.od || !event.do || event.draft) return undefined;
  const { adresa } = event;
  return {
    '@context': SCHEMA,
    '@type': 'Event',
    name: event.nazev,
    startDate: event.od,
    endDate: event.do,
    eventStatus: `${SCHEMA}/EventScheduled`,
    eventAttendanceMode: `${SCHEMA}/OfflineEventAttendanceMode`,
    location: {
      '@type': 'Place',
      name: event.misto,
      ...(adresa && {
        address: {
          '@type': 'PostalAddress',
          addressLocality: adresa.obec,
          postalCode: adresa.psc,
          addressCountry: 'CZ',
        },
      }),
    },
    typicalAgeRange: `${event.vek.od}-${event.vek.do}`,
    description: campDescription(event),
    image: absolute('/brand/og.jpg', origin),
    organizer: { '@id': organiserId(origin) },
    ...(event.cena?.rok === event.rok &&
      event.stav !== 'probehlo' && {
        offers: {
          '@type': 'Offer',
          price: event.cena.castka,
          priceCurrency: 'CZK',
          url: absolute(routes.registration, origin),
          availability: `${SCHEMA}/${AVAILABILITY[event.stav]}`,
        },
      }),
  };
}

/** Whether a place can be had: a search result must not offer a full camp; one that is over offers nothing. */
const AVAILABILITY = {
  pripravujeme: 'PreOrder',
  'prihlasky-otevreny': 'InStock',
  plno: 'SoldOut',
} as const satisfies Record<Exclude<EventData['stav'], 'probehlo'>, string>;

/** A step on the way to a page: its name is the page's H1, its path one of routes. */
export interface Crumb {
  name: string;
  path: string;
}

/** The way from Úvod to a page, Úvod first; the last step is the page itself, at its canonical address. */
export function breadcrumbs(origin: string, trail: readonly Crumb[]): object {
  const steps = [{ name: cs.drobky.uvod, path: routes.home }, ...trail];
  return {
    '@context': SCHEMA,
    '@type': 'BreadcrumbList',
    itemListElement: steps.map(({ name, path }, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: absolute(path, origin),
    })),
  };
}

/** A data block in the page: `<` escaped, so no text from the content can end the script. */
export const jsonLd = (data: object[]) => JSON.stringify(data).replaceAll('<', '\\u003c');
