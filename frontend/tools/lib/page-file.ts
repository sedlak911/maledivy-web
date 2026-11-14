import { join } from 'node:path';

/** Astro writes a status page as a file of its own, `404.html` (getOutFile in core/build/common.js). */
const STATUS_PAGE = /^(?:404|500)$/;

/**
 * Where the build wrote a page (code review A8): the one way every integration goes from an address
 * to its file. `build.format: 'directory'` (astro.config.ts) gives `o-nas/index.html`; `pathname`
 * is as astro:build:done hands it over (`''`, `o-nas/`, `404/`) or as a page links it (`/o-nas/`).
 */
export function pageFile(dir: string, pathname: string): string {
  const path = pathname.replace(/^\/+|\/+$/g, '');
  if (path.endsWith('.html')) return join(dir, path);
  if (STATUS_PAGE.test(path)) return join(dir, `${path}.html`);
  return join(dir, path, 'index.html');
}
