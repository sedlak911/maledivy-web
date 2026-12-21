import type { APIRoute, GetStaticPaths } from 'astro';
import { pdf } from '../../lib/pdf';
import { PRINTABLES, type Printable } from '../../lib/printables';

/** the printables for children (lib/printables.ts), drawn at build time */
export const getStaticPaths: GetStaticPaths = () =>
  Object.keys(PRINTABLES).map((list) => ({ params: { list } }));

export const GET: APIRoute = ({ params }) =>
  new Response(new Blob([pdf(PRINTABLES[params.list as Printable]).slice().buffer]), {
    headers: { 'Content-Type': 'application/pdf' },
  });
