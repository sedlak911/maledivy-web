/**
 * Astro integration: after the static build, run tools/nbsp.ts over every emitted HTML page so
 * Czech one-letter prepositions and number + unit pairs never break across lines. The dev server
 * is left alone (it does not run astro:build:done); lab screenshots come from the built site.
 */
import type { AstroIntegration } from 'astro';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { nbspHtml } from '../tools/nbsp';

export default function czechTypography(): AstroIntegration {
  return {
    name: 'czech-typography',
    hooks: {
      'astro:build:done': ({ dir, pages, logger }) => {
        const root = fileURLToPath(dir);
        let count = 0;
        for (const { pathname } of pages) {
          // "about/" → about/index.html; "404" → 404.html (build.format decides, so try both)
          const direct = join(root, pathname);
          const file = [
            direct,
            `${direct.replace(/[\\/]+$/, '')}.html`,
            join(direct, 'index.html'),
          ].find((candidate) => existsSync(candidate) && statSync(candidate).isFile());
          if (!file) continue;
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
