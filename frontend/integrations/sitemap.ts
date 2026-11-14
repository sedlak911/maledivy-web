/** Astro integration: writes `sitemap.xml` from the pages of the build (tools/sitemap.ts). */
import type { AstroIntegration } from 'astro';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pageFile } from '../tools/lib/page-file';
import { indexablePage, sitemapXml } from '../tools/sitemap';

const isFile = (path: string) => existsSync(path) && statSync(path).isFile();

/** the HTML of a page as it was built */
function htmlOf(root: string, pathname: string): string {
  const file = pageFile(root, pathname);
  return isFile(file) ? readFileSync(file, 'utf8') : '';
}

export default function sitemap(): AstroIntegration {
  let site = '';
  return {
    name: 'sitemap',
    hooks: {
      'astro:config:done': ({ config }) => {
        site = config.site ?? '';
      },
      'astro:build:done': ({ dir, pages }) => {
        const root = fileURLToPath(dir);
        const paths = pages
          .map(({ pathname }) => ({
            path: `/${pathname.replace(/^\/+/, '')}`,
            html: htmlOf(root, pathname),
          }))
          .filter(({ path, html }) => indexablePage(path, html))
          .map(({ path }) => path);
        writeFileSync(join(root, 'sitemap.xml'), sitemapXml(paths, site));
      },
    },
  };
}
