/**
 * Astro integration: after the static build, run tools/nbsp.ts over every emitted HTML page so
 * Czech one-letter prepositions and number + unit pairs never break across lines. The dev server
 * is left alone (it does not run astro:build:done); lab screenshots come from the built site.
 */
import type { AstroIntegration } from 'astro';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { pageFile } from '../tools/lib/page-file';
import { nbspHtml } from '../tools/nbsp';

export default function czechTypography(): AstroIntegration {
  return {
    name: 'czech-typography',
    hooks: {
      'astro:build:done': ({ dir, pages, logger }) => {
        const root = fileURLToPath(dir);
        let count = 0;
        for (const { pathname } of pages) {
          const file = pageFile(root, pathname);
          // an endpoint (rss.xml) is no page
          if (!existsSync(file) || !statSync(file).isFile()) continue;
          const html = readFileSync(file, 'utf8');
          const fixed = nbspHtml(html);
          if (fixed !== html) {
            writeFileSync(file, fixed);
            count++;
          }
        }
        logger.info(`non-breaking spaces set in ${count} page(s)`);
      },
    },
  };
}
