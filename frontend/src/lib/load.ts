import { getCollection, getEntry } from 'astro:content';
import { published, publishedGallery, publishedLanding } from './content';
import type { SiteData } from './schemas';

/**
 * The only way pages read content (a test in content.test.ts holds them to it), so nothing can
 * get past the draft rule.
 */
const withId = <T>(entry: { id: string; data: T }) => ({ id: entry.id, ...entry.data });

export async function loadEvents() {
  return published((await getCollection('events')).map(withId));
}

export async function loadTeam() {
  const team = published((await getCollection('team')).map(withId));
  return team.sort((a, b) => a.poradi - b.poradi);
}

export async function loadReferences() {
  return (await getCollection('references')).map(withId);
}

export async function loadFaq() {
  const faq = published((await getCollection('faq')).map(withId));
  return faq.sort((a, b) => a.poradi - b.poradi);
}

/** newest first, each with the entry `render()` needs */
export async function loadArticles() {
  const articles = await getCollection('articles');
  return published(articles.map((entry) => ({ ...withId(entry), entry }))).sort((a, b) =>
    b.datum.localeCompare(a.datum),
  );
}

export async function loadDocuments() {
  return published((await getCollection('documents')).map(withId));
}

/** newest year first, each without its unconfirmed photos */
export async function loadGallery() {
  const years = (await getCollection('gallery')).map(withId);
  return years
    .map((year) => ({ ...year, ...publishedGallery(year) }))
    .sort((a, b) => b.rok - a.rok);
}

export async function loadSite(): Promise<SiteData> {
  const entry = await getEntry('site', 'main');
  if (!entry) throw new Error('src/content/site.json needs its "main" entry');
  return entry.data;
}

export async function loadLanding() {
  const entry = await getEntry('landing', 'main');
  if (!entry) throw new Error('src/content/landing.json needs its "main" entry');
  return publishedLanding(entry.data);
}
