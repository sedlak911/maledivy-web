import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { pageFile } from './page-file';

/** Where the Playwright config builds the production site that the shots read (code review Z33). */
export const PRODUCTION_DIR = 'node_modules/.cache/dist-prod';

const checked = new Map<string, string>();

function newest(dir: string): { file: string; time: number } {
  let best = { file: dir, time: 0 };
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    const found = entry.isDirectory() ? newest(path) : { file: path, time: statSync(path).mtimeMs };
    if (found.time > best.time) best = found;
  }
  return best;
}

/**
 * The production build, once it is known to be there and not older than the sources (code review
 * Z33, Z61): a test that reads a stale build would pass or fail for the wrong page. Remembered per
 * pair of arguments, so a run walks `src/` once.
 */
export function productionDir(dir = PRODUCTION_DIR, sources = 'src'): string {
  const key = `${dir}\0${sources}`;
  const known = checked.get(key);
  if (known) return known;
  const index = join(dir, 'index.html');
  if (!existsSync(index)) {
    throw new Error(
      `no production build in ${dir}: playwright.config.ts builds it first; for the fast run build it with LAB_ENABLED= npx astro build --outDir ${dir}`,
    );
  }
  const built = statSync(index).mtimeMs;
  const latest = newest(sources);
  if (latest.time > built) {
    throw new Error(
      `the production build in ${dir} is older than ${latest.file}: build it again with LAB_ENABLED= npx astro build --outDir ${dir}`,
    );
  }
  checked.set(key, dir);
  return dir;
}

/** The text of a page in the production build, by its address. */
export function productionPage(path: string, dir = PRODUCTION_DIR, sources = 'src'): string {
  const file = pageFile(productionDir(dir, sources), path);
  if (!existsSync(file)) throw new Error(`${path} is not in the production build`);
  return readFileSync(file, 'utf8');
}
