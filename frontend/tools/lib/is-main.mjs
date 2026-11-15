import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/**
 * True when the module at `metaUrl` is the script node was started with. Node realpaths the main
 * module, `process.argv[1]` it does not, so a script reached through a symlink would never match
 * by plain comparison and a tool would exit 0 having done nothing. Plain `.mjs` so the system
 * `node` on the host loads it without a loader.
 *
 * @param {string} metaUrl `import.meta.url` of the tool
 * @param {string | undefined} [argv1] the script node was started with
 * @returns {boolean}
 */
export function isMain(metaUrl, argv1 = process.argv[1]) {
  if (!argv1) return false;
  try {
    return realpathSync(argv1) === realpathSync(fileURLToPath(metaUrl));
  } catch {
    return false;
  }
}
