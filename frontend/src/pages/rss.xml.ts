import type { APIRoute } from 'astro';
import { loadArticles } from '../lib/load';
import { excerpt, rssXml } from '../lib/rss';

export const GET: APIRoute = async ({ site }) => {
  const url = (path: string) => new URL(path, site).href;
  const articles = await loadArticles();
  const xml = rssXml(
    {
      title: 'DT Maledivy: aktuality',
      link: url('/aktuality/'),
      description: 'Aktuality z dětského tábora Maledivy.',
    },
    articles.map(({ id, titulek, datum, entry }) => ({
      title: titulek,
      link: url(`/aktuality/${id}/`),
      date: datum,
      description: excerpt(entry.body ?? ''),
    })),
  );
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
