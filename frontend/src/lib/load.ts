import { getCollection, getEntry, render } from 'astro:content';
import {
  albumOrder,
  albumProblems,
  assertContent,
  type PublishedLanding,
  privacyPublished,
  published,
  publishedGallery,
  publishedLanding,
  teamProblems,
  withoutSamples,
} from './content';
import type {
  ArticleData,
  CoconutsData,
  DocumentData,
  EventData,
  FaqData,
  GalleryData,
  PackingData,
  PrivacyData,
  ReferenceData,
  SiteData,
  TeamData,
} from './schemas';

/**
 * The only way pages read content (a test in content.test.ts holds them to it), so nothing can
 * get past the draft rule. And the only file that knows where content lives: in 0.2 it moves to the
 * server and this is what changes (ADR 0010, tools/content-seam.test.ts). So what it hands out is
 * plain data with declared types, never an Astro entry a server would have to imitate.
 */
export type WithId<T> = T & { id: string };
/** an article and its Markdown source; renderArticle() gives the body as a component */
export type Article = WithId<ArticleData> & { body: string };
type Rendered = Awaited<ReturnType<typeof render>>;

const withId = <T>(entry: { id: string; data: T }): WithId<T> => ({ id: entry.id, ...entry.data });

export async function loadEvents(): Promise<WithId<EventData>[]> {
  return withoutSamples(published((await getCollection('events')).map(withId)));
}

/** what to pack, while it is out: the page, the links to it and the block that leads there */
export async function loadPacking(): Promise<PackingData | undefined> {
  const entry = await getEntry('packing', 'main');
  if (!entry) throw new Error('src/content/baleni.json needs its "main" entry');
  return published([entry.data])[0];
}

/** the ten tests of the camp and their training at home */
export async function loadCoconuts(): Promise<CoconutsData> {
  const entry = await getEntry('coconuts', 'main');
  if (!entry) throw new Error('src/content/kokosy.json needs its "main" entry');
  return entry.data;
}

/** in the order of `poradi`, with exactly one main leader (teamProblems) */
export async function loadTeam(): Promise<WithId<TeamData>[]> {
  const team = published((await getCollection('team')).map(withId));
  assertContent(teamProblems(team));
  return team.sort((a, b) => a.poradi - b.poradi);
}

export async function loadReferences(): Promise<WithId<ReferenceData>[]> {
  return (await getCollection('references')).map(withId);
}

export async function loadFaq(): Promise<WithId<FaqData>[]> {
  const faq = published((await getCollection('faq')).map(withId));
  return faq.sort((a, b) => a.poradi - b.poradi);
}

/** newest first */
export async function loadArticles(): Promise<Article[]> {
  const articles = await getCollection('articles');
  return published(articles.map((entry) => ({ ...withId(entry), body: entry.body ?? '' }))).sort(
    (a, b) => b.datum.localeCompare(a.datum),
  );
}

/** an article ready to show: its data and its body as a component */
export async function renderArticle(id: string): Promise<Article & Pick<Rendered, 'Content'>> {
  const entry = await getEntry('articles', id);
  if (!entry) throw new Error(`src/content/articles/${id}.md does not exist`);
  const { Content } = await render(entry);
  return { ...withId(entry), body: entry.body ?? '', Content };
}

export async function loadDocuments(): Promise<WithId<DocumentData>[]> {
  return published((await getCollection('documents')).map(withId));
}

/**
 * The albums, one per event, keyed `<typ>-<rok>`: the newest year first, its camp before its
 * weekend, each without its unconfirmed photos. Every article that names an album, drafts too, must
 * name one that is there (albumProblems): whatever reads an article's album loads these first.
 */
export async function loadGallery(): Promise<WithId<GalleryData>[]> {
  const [albums, articles] = await Promise.all([
    getCollection('gallery').then((entries) => entries.map(withId)),
    getCollection('articles').then((entries) => entries.map(withId)),
  ]);
  assertContent(albumProblems(articles, albums));
  return albumOrder(albums.map((album) => ({ ...album, ...publishedGallery(album) })));
}

export async function loadSite(): Promise<SiteData> {
  const entry = await getEntry('site', 'main');
  if (!entry) throw new Error('src/content/site.json needs its "main" entry');
  return entry.data;
}

export async function loadLanding(): Promise<PublishedLanding> {
  const entry = await getEntry('landing', 'main');
  if (!entry) throw new Error('src/content/landing.json needs its "main" entry');
  return publishedLanding(entry.data);
}

/** the privacy page, while it is out (privacyPublished): until the owner confirms it, nothing */
async function privacyEntry() {
  const entry = await getEntry('privacy', 'privacy');
  if (!entry) throw new Error('src/content/privacy.md does not exist');
  return privacyPublished(entry.data) ? entry : undefined;
}

/** Its front matter: Layout asks on every page, for the links of the footer and the cookie note. */
export async function loadPrivacy(): Promise<PrivacyData | undefined> {
  return (await privacyEntry())?.data;
}

/** the privacy page ready to show, while it is out: its front matter and its text as a component */
export async function renderPrivacy(): Promise<
  (PrivacyData & Pick<Rendered, 'Content'>) | undefined
> {
  const entry = await privacyEntry();
  if (!entry) return undefined;
  const { Content } = await render(entry);
  return { ...entry.data, Content };
}
