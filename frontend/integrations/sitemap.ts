/** Astro integration: writes `sitemap.xml` from the pages of the build (tools/sitemap.ts). */
import type { AstroIntegration } from 'astro';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sitemapXml } from '../tools/sitemap';

export default function sitemap(): AstroIntegration {
  let site = '';
  return {
    name: 'sitemap',
    hooks: {
      'astro:config:done': ({ config }) => {
        site = config.site ?? '';
      },
      'astro:build:done': ({ dir, pages }) => {
        const paths = pages.map(({ pathname }) => `/${pathname.replace(/^\/+/, '')}`);
        writeFileSync(join(fileURLToPath(dir), 'sitemap.xml'), sitemapXml(paths, site));
      },
    },
  };
}
