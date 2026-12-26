/**
 * A glob import copies every file it finds to `_astro/`, rendered or not, and Astro removes only the
 * originals it has resized. So a photo in media/ that no page shows would go out whole, with its EXIF.
 * The same with code: the styles of the laboratory and the script of the cinema lay in every
 * production build, linked by no page. They go first, an image only they name goes with them.
 * Runs before site-check, which fails the build on whatever would still carry EXIF.
 */
import type { AstroIntegration } from 'astro';
import { existsSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { unreachedCode, unusedImages } from '../tools/prune-images';

const filesIn = (dir: string, kind: RegExp) =>
  existsSync(dir)
    ? readdirSync(dir, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile() && kind.test(entry.name))
        .map((entry) => join(entry.parentPath, entry.name))
    : [];

const textOf = (file: string) => readFileSync(file, 'utf8');

export default function pruneImages(): AstroIntegration {
  return {
    name: 'prune-images',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const assets = join(root, '_astro');
        const code = unreachedCode(
          filesIn(root, /\.html$/).map(textOf),
          filesIn(assets, /\.(css|js)$/).map((file) => ({ file, text: textOf(file) })),
        );
        for (const file of code) rmSync(file);
        const images = unusedImages(
          filesIn(assets, /\.(jpe?g|png|webp|avif)$/i),
          filesIn(root, /\.(html|css|js|xml)$/).map(textOf),
        );
        for (const file of images) rmSync(file);
        logger.info(
          `${images.length} image(s) nobody shows and ${code.length} style(s) and script(s) nobody links removed`,
        );
      },
    },
  };
}
