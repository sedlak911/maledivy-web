import type { APIRoute } from 'astro';
import { loadArticles } from '../lib/load';
import { excerpt, rssXml } from '../lib/rss';
import { routes } from '../lib/routes';

export const GET: APIRoute = async ({ site }) => {
  const url = (path: string) => new URL(path, site).href;
  const articles = await loadArticles();
  const xml = rssXml(
    {
      title: 'DT Maledivy: nástěnka',
      link: url(routes.news),
      description: 'Novinky z dětského tábora Maledivy.',
    },
    articles.map(({ id, titulek, datum, body }) => ({
      title: titulek,
      link: url(routes.article(id)),
      date: datum,
      description: excerpt(body),
    })),
  );
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
