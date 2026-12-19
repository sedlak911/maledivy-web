/**
 * Astro integration: the preview of the site under a path of its own (tools/preview.ts,
 * docs/ops/preview.md). Without PREVIEW_SITE it has no hooks and the build is the site itself.
 * With it, it runs last: site-check has read the site as it is built for its own domain, then every
 * page, stylesheet, the sitemap and the feed move under the preview, and the build fails on any
 * address that would still lead out of it.
 */
import type { AstroIntegration } from 'astro';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isLabEnabled } from '../src/lib/lab-flag';
import {
  type Preview,
  PREVIEW_ROBOTS,
  leftovers,
  previewCss,
  previewHtml,
  previewXml,
} from '../tools/preview';

/** what each kind of file needs; a script is only read by leftovers, never rewritten */
const REWRITE: [RegExp, (text: string, preview: Preview, production: string) => string][] = [
  [/\.html$/, previewHtml],
  [/\.css$/, previewCss],
  [/\.xml$/, previewXml],
];
const TEXT = /\.(html|css|xml|js|mjs|svg|json|txt|webmanifest)$/;

export default function preview(at: Preview | undefined): AstroIntegration {
  if (!at) return { name: 'preview', hooks: {} };
  let production = '';
  return {
    name: 'preview',
    hooks: {
      'astro:config:done': ({ config }) => {
        // a build without the lab runs the whole site-check, whose link check knows no preview path
        if (!isLabEnabled(process.env.LAB_ENABLED)) {
          throw new Error('PREVIEW_SITE builds the preview, a lab build: set LAB_ENABLED=1 too');
        }
        if (!config.site)
          throw new Error('astro.config.ts sets no site for the preview to replace');
        production = config.site;
      },
      'astro:build:done': ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        writeFileSync(join(root, 'robots.txt'), PREVIEW_ROBOTS);
        const files = readdirSync(root, { recursive: true, withFileTypes: true })
          .filter((entry) => entry.isFile() && TEXT.test(entry.name))
          .map((entry) => join(entry.parentPath, entry.name));
        const texts = files.map((file) => {
          const path = file.slice(root.length);
          const rewrite = REWRITE.find(([kind]) => kind.test(file))?.[1];
          const text = readFileSync(file, 'utf8');
          if (!rewrite) return { path, text };
          try {
            const moved = rewrite(text, at, production);
            if (moved !== text) writeFileSync(file, moved);
            return { path, text: moved };
          } catch (error) {
            throw new Error(`${path}: ${(error as Error).message}`, { cause: error });
          }
        });
        const problems = leftovers(texts, readdirSync(root), at, production);
        if (problems.length > 0) {
          throw new Error(`The preview would lead out of ${at.site}:\n${problems.join('\n')}`);
        }
        logger.info(`${texts.length} file(s) under ${at.site}, every page noindex`);
      },
    },
  };
}
