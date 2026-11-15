import type { APIRoute } from 'astro';
import cs from '../i18n/cs.json';
import { loadArticles } from '../lib/load';
import { excerpt, rssXml } from '../lib/rss';
import { routes } from '../lib/routes';

export const GET: APIRoute = async ({ site }) => {
  const url = (path: string) => new URL(path, site).href;
  const articles = await loadArticles();
  const xml = rssXml(
    {
      title: cs.share.rss,
      link: url(routes.news),
      description: cs.share.rssPopis,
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
