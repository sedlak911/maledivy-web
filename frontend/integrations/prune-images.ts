/**
 * A glob import copies every file it finds to `_astro/`, rendered or not, and Astro removes only the
 * originals it has resized. So a photo in media/ that no page shows would go out whole, with its EXIF.
 * Runs before site-check, which fails the build on whatever would still carry one.
 */
import type { AstroIntegration } from 'astro';
import { existsSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { unusedImages } from '../tools/prune-images';

const filesIn = (dir: string) =>
  existsSync(dir)
    ? readdirSync(dir, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) => join(entry.parentPath, entry.name))
    : [];

export default function pruneImages(): AstroIntegration {
  return {
    name: 'prune-images',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const files = filesIn(root);
        const images = filesIn(join(root, '_astro')).filter((file) =>
          /\.(jpe?g|png|webp|avif)$/i.test(file),
        );
        const texts = files
          .filter((file) => /\.(html|css|js|xml)$/.test(file))
          .map((file) => readFileSync(file, 'utf8'));
        const unused = unusedImages(images, texts);
        for (const file of unused) rmSync(file);
        logger.info(`${unused.length} image(s) nobody shows removed`);
      },
    },
  };
}
