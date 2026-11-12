/**
 * Astro integration: a production build with a draft, a sample picture, a way into the lab or a
 * dead link in it fails (tools/site-check.ts). A build with the lab on has all of these on purpose,
 * but no build at all may hand out a photo's EXIF, an original from media/, the dev panel or a font
 * no page asks for; a production build also never names the font of a theme still in draft.
 * The flag is read from the process, not from a `.env` file, so a `.env` that turns drafts on in a
 * production build fails here rather than publishing them.
 */
import type { AstroIntegration } from 'astro';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { isLabEnabled } from '../src/lib/lab-flag';
import { theme } from '../src/theme/year';
import {
  type BuiltImage,
  type BuiltPage,
  checkBuiltImages,
  checkBuiltSite,
  checkPageHeads,
  devTraces,
  metadataKinds,
  redirectsPage,
  themeTraces,
  unusedFonts,
} from '../tools/site-check';
import { sitemapPaths } from '../tools/sitemap';

const IMAGE = /\.(jpe?g|png|webp|avif)$/i;
const TEXT = /\.(js|css|html)$/;
const FONT = /\.(woff2?|ttf|otf)$/;

const filesIn = (dir: string, kind: RegExp) =>
  existsSync(dir)
    ? readdirSync(dir, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile() && kind.test(entry.name))
        .map((entry) => join(entry.parentPath, entry.name))
    : [];

const imagesIn = (dir: string) => filesIn(dir, IMAGE);

const hashOf = (file: string) => createHash('sha256').update(readFileSync(file)).digest('hex');

function fail(problems: string[]) {
  if (problems.length > 0) {
    throw new Error(`The production build must not go out:\n${problems.join('\n')}`);
  }
}

export default function siteCheck(): AstroIntegration {
  let media = '';
  let redirects = '';
  let site = '';
  return {
    name: 'site-check',
    hooks: {
      'astro:config:done': ({ config }) => {
        media = fileURLToPath(new URL('../media/', config.root));
        redirects = fileURLToPath(new URL('../ops/redirects.map', config.root));
        site = config.site ?? '';
      },
      'astro:build:done': async ({ dir, pages, logger }) => {
        const root = fileURLToPath(dir);
        const images: BuiltImage[] = await Promise.all(
          imagesIn(root).map(async (file) => ({
            path: `/${file.slice(root.length)}`,
            hash: hashOf(file),
            metadata: metadataKinds(await sharp(file).metadata()),
          })),
        );
        fail(checkBuiltImages(images, new Set(imagesIn(media).map(hashOf))));
        const texts = filesIn(root, TEXT).map((file) => ({
          path: file.slice(root.length),
          text: readFileSync(file, 'utf8'),
        }));
        const fonts = filesIn(root, FONT).map((file) => file.slice(root.length));
        fail([...devTraces(texts), ...unusedFonts(fonts, texts)]);

        if (isLabEnabled(process.env.LAB_ENABLED)) return;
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
        // the image of the Dockerfile's build stage has only frontend/
        const moved = existsSync(redirects) ? [redirectsPage(readFileSync(redirects, 'utf8'))] : [];
        const sitemap = sitemapPaths(readFileSync(join(root, 'sitemap.xml'), 'utf8'));
        fail([
          ...checkBuiltSite([...built, ...moved], (path) => isFile(join(root, path))),
          ...checkPageHeads(built, site, sitemap),
          ...themeTraces(texts, theme),
        ]);
        logger.info(`${built.length} page(s) and ${images.length} image(s) checked`);
      },
    },
  };
}
