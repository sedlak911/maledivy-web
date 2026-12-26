/**
 * Astro integration: a production build with a draft, a sample picture, a way into the lab or a
 * dead link in it fails (tools/site-check.ts), and so does one whose page heads break plan 6B:
 * a title or description too long, a placeholder in one, a data block a search engine cannot read,
 * a draft in a meta tag or an Event of a camp without dates. These read the pages this build has
 * just written, so `make check` and `make merge` hold them. A build with the lab on has all of
 * these on purpose, but no build at all may hand out a photo's EXIF, an original from media/, the
 * dev panel or a font no page asks for, nor pages without the fonts they ask for; a production build
 * also never names the font of a theme still in draft or carries its film, and never goes out with a
 * head script its CSP would block.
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
import { routes } from '../src/lib/routes';
import { theme } from '../src/theme/year';
import { pageFile } from '../tools/lib/page-file';
import {
  type BuiltImage,
  type BuiltPage,
  type Camp,
  checkBuiltImages,
  checkBuiltSite,
  checkEvents,
  checkInlineScripts,
  checkPageHeads,
  checkPageWeight,
  checkScriptPolicy,
  devTraces,
  headSecrets,
  metadataKinds,
  missingFonts,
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

const json = (file: string): unknown => JSON.parse(readFileSync(file, 'utf8'));

/** the camps of src/content/events/, for checkEvents */
const campsIn = (dir: string) =>
  readdirSync(dir)
    .filter((file) => file.endsWith('.json'))
    .map((file) => json(join(dir, file)) as Camp);

/**
 * What production keeps out of every title, meta tag and data block (headSecrets): the theme of a
 * year still in draft, the questions in draft and, while it is one, the privacy page.
 */
function secretsIn(content: string): string[] {
  const faq = Object.values(json(join(content, 'faq.json')) as object) as {
    otazka: string;
    draft?: boolean;
  }[];
  const privacy = readFileSync(join(content, 'privacy.md'), 'utf8').split('---')[1] ?? '';
  return [
    ...(theme.draft ? [theme.slovo, theme.font].filter((word): word is string => !!word) : []),
    ...faq.filter(({ draft }) => draft).map(({ otazka }) => otazka),
    ...(/^draft: true$/m.test(privacy) ? [routes.privacy] : []),
  ];
}

function fail(problems: string[]) {
  if (problems.length > 0) {
    throw new Error(`The production build must not go out:\n${problems.join('\n')}`);
  }
}

export default function siteCheck(): AstroIntegration {
  let media = '';
  let redirects = '';
  let content = '';
  let site = '';
  let headScript = '';
  let policy: string | undefined;
  return {
    name: 'site-check',
    hooks: {
      'astro:config:done': ({ config }) => {
        media = fileURLToPath(new URL('../media/', config.root));
        redirects = fileURLToPath(new URL('../ops/redirects.map', config.root));
        content = fileURLToPath(new URL('src/content/', config.root));
        site = config.site ?? '';
        headScript = readFileSync(new URL('src/scripts/head.inline.js', config.root), 'utf8');
        const headers = new URL('../ops/nginx/security-headers.conf', config.root);
        policy = existsSync(headers) ? readFileSync(headers, 'utf8') : undefined;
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
        fail([...devTraces(texts), ...unusedFonts(fonts, texts), ...missingFonts(texts)]);

        if (isLabEnabled(process.env.LAB_ENABLED)) return;
        const isFile = (path: string) => existsSync(path) && statSync(path).isFile();
        // the pages this build has just written, never a cache of an earlier one
        const built: BuiltPage[] = pages.flatMap(({ pathname }) => {
          const file = pageFile(root, pathname);
          if (!isFile(file)) return [];
          return [{ path: `/${pathname.replace(/^\/+/, '')}`, html: readFileSync(file, 'utf8') }];
        });
        // the build stage of the Dockerfile has frontend/ and the CSP, not the old addresses
        const moved = existsSync(redirects) ? [redirectsPage(readFileSync(redirects, 'utf8'))] : [];
        const sitemap = sitemapPaths(readFileSync(join(root, 'sitemap.xml'), 'utf8'));
        fail([
          ...checkBuiltSite([...built, ...moved], (path) => isFile(join(root, path))),
          ...checkInlineScripts(built, headScript),
          ...checkScriptPolicy(built, policy),
          ...checkPageHeads(built, site, sitemap),
          ...built.flatMap(({ path, html }) => checkPageWeight(html, path)),
          ...headSecrets(built, secretsIn(content)),
          ...checkEvents(built, campsIn(join(content, 'events'))),
          ...themeTraces(texts, theme),
        ]);
        logger.info(`${built.length} page(s) and ${images.length} image(s) checked`);
      },
    },
  };
}
