import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import {
  articleSchema,
  coconutsSchema,
  documentSchema,
  eventSchema,
  faqSchema,
  gallerySchema,
  landingSchema,
  packingSchema,
  privacySchema,
  referenceSchema,
  siteSchema,
  teamSchema,
} from './lib/schemas';

/** A JSON file is an object keyed by id; site and landing hold the single key `main`. */
const json = (name: string) => file(`src/content/${name}.json`);

export const collections = {
  events: defineCollection({
    loader: glob({ pattern: '*.json', base: 'src/content/events' }),
    schema: eventSchema,
  }),
  articles: defineCollection({
    loader: glob({ pattern: '*.md', base: 'src/content/articles' }),
    schema: articleSchema,
  }),
  team: defineCollection({ loader: json('team'), schema: teamSchema }),
  references: defineCollection({ loader: json('references'), schema: referenceSchema }),
  faq: defineCollection({ loader: json('faq'), schema: faqSchema }),
  documents: defineCollection({ loader: json('documents'), schema: documentSchema }),
  gallery: defineCollection({ loader: json('gallery'), schema: gallerySchema }),
  site: defineCollection({ loader: json('site'), schema: siteSchema }),
  landing: defineCollection({ loader: json('landing'), schema: landingSchema }),
  packing: defineCollection({ loader: json('baleni'), schema: packingSchema }),
  coconuts: defineCollection({ loader: json('kokosy'), schema: coconutsSchema }),
  /** one page of Markdown, its entry `privacy` */
  privacy: defineCollection({
    loader: glob({ pattern: 'privacy.md', base: 'src/content' }),
    schema: privacySchema,
  }),
};
