import type { APIRoute, GetStaticPaths } from 'astro';
import { albumZip } from '../../../lib/album-zip';
import { albumHasPage } from '../../../lib/content';
import { loadGallery } from '../../../lib/load';

/**
 * The whole album as one ZIP (lib/album-zip.ts), at the address lib/photo-id.ts keeps for it
 * (ALBUM_MODES: `stahnout`). Only an album with a page of its own has one.
 */
export const getStaticPaths: GetStaticPaths = async () =>
  (await loadGallery())
    .filter(albumHasPage)
    .map((album) => ({ params: { album: album.id }, props: { album } }));

export const GET: APIRoute = async ({ props }) => {
  const { album } = props as { album: { id: string; fotky: { soubor: string }[] } };
  const archive = await albumZip(album.id, album.fotky);
  return new Response(new Blob([archive.slice().buffer]), {
    headers: { 'Content-Type': 'application/zip' },
  });
};
