import type { EventData, SiteData } from './schemas';

/**
 * What a search engine reads about the camp, only from what the content files confirm. A camp without
 * a date has no Event yet, and a price from another year is no offer.
 */
export function structuredData(site: SiteData, origin: string, event?: EventData): object[] {
  const { nazev, ico, adresa } = site.poradatel;
  const organiser = { '@type': 'Organization', name: nazev, identifier: ico, url: origin };
  const details = {
    ...(adresa && { address: adresa }),
    ...(site.kontakt?.telefon && { telephone: site.kontakt.telefon }),
    ...(site.kontakt?.email && { email: site.kontakt.email }),
    ...(site.socialni?.length && { sameAs: site.socialni.map(({ url }) => url) }),
  };
  const found: object[] = [{ '@context': 'https://schema.org', ...organiser, ...details }];
  if (event?.od && event.do && !event.draft) {
    found.push({
      '@context': 'https://schema.org',
      '@type': 'Event',
      name: event.nazev,
      startDate: event.od,
      endDate: event.do,
      location: { '@type': 'Place', name: event.misto },
      organizer: organiser,
      ...(event.cena?.rok === event.rok && {
        offers: { '@type': 'Offer', price: event.cena.castka, priceCurrency: 'CZK' },
      }),
    });
  }
  return found;
}

/** A data block in the page: `<` escaped, so no text from the content can end the script. */
export const jsonLd = (data: object[]) => JSON.stringify(data).replaceAll('<', '\\u003c');
