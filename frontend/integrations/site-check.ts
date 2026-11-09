/**
 * Astro integration: a production build with a draft, a sample picture, a way into the lab or a
 * dead link in it fails (tools/site-check.ts). A build with the lab on has all of these on purpose.
 * The flag is read from the process, not from a `.env` file, so a `.env` that turns drafts on in a
 * production build fails here rather than publishing them.
 */
import type { AstroIntegration } from 'astro';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isLabEnabled } from '../src/lib/lab-flag';
import { checkBuiltSite, type BuiltPage } from '../tools/site-check';

export default function siteCheck(): AstroIntegration {
  return {
    name: 'site-check',
    hooks: {
      'astro:build:done': ({ dir, pages, logger }) => {
        if (isLabEnabled(process.env.LAB_ENABLED)) return;
        const root = fileURLToPath(dir);
        const isFile = (path: string) => existsSync(path) && statSync(path).isFile();
        const built: BuiltPage[] = pages.flatMap(({ pathname }) => {
          const direct = join(root, pathname);
          const file = [`${direct.replace(/[\\/]+$/, '')}.html`, join(direct, 'index.html')].find(
            isFile,
          );
          if (!file) return [];
          const path = pathname === '' ? '/' : `/${pathname.replace(/^\/+/, '')}`;
          return [{ path, html: readFileSync(file, 'utf8') }];
        });
        const problems = checkBuiltSite(built, (path) => isFile(join(root, path)));
        if (problems.length > 0) {
          throw new Error(`The production build must not go out:\n${problems.join('\n')}`);
        }
        logger.info(`${built.length} page(s) checked`);
      },
    },
  };
}
