import { readdirSync, readFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * The Docker build stage copies frontend/ and nothing else (Dockerfile: COPY frontend/ .), so a
 * file the build imports from outside it is missing there and Rollup stops (Z103). `make check`
 * builds inside the repo, where the file exists, and cannot see it.
 * Read: module specifiers, CSS `@import '…'` and `@import url('…')` (from the folder of the file),
 * the first string of `readFileSync|existsSync|readdirSync|statSync|globSync(` when it starts with `../`
 * and `new URL('…', config.root)` (both from frontend/, the working folder of the build).
 * Not read: a path put together at run time, and `url()` in CSS.
 */
export const OUTSIDE: Record<string, string> = {
  'ops/redirects.map':
    'read behind existsSync by integrations/site-check.ts: a build without it skips the check of the old addresses (Docker), make check runs it',
  'ops/nginx/security-headers.conf':
    'integrations/site-check.ts compares its script-src with the finished pages and fails without it (S9), so the Dockerfile copies it, see below',
  'media/':
    'the photo originals lie beside the repo, outside git (ADR 0010); the build without them fails with the first published photo (Z132, before 1.0)',
};

const ROOT = new URL('../', import.meta.url).pathname;

function lineOf(source: string, index: number): number {
  return source.slice(0, index).split('\n').length;
}

/** Repo-relative path of a specifier that leaves frontend/, or null when it stays or is a package. */
function leaves(file: string, spec: string, glob: boolean): string | null {
  const path = spec.replace(/[?#].*$/, '');
  let resolved: string;
  if (path.startsWith('.')) resolved = posix.normalize(posix.join(posix.dirname(file), path));
  else if (glob && path.startsWith('/')) resolved = posix.normalize(path.slice(1));
  else return null;
  return resolved === '..' || resolved.startsWith('../') ? resolved.slice(3) : null;
}

const used = new Set<string>();

export function leavingFrontend(file: string, source: string): string[] {
  const found: { index: number; spec: string; glob: boolean; from: string }[] = [];
  // `from` is the file the path is read against: the file itself, or `.` for the working folder (frontend/)
  const add = (re: RegExp, glob = false, from = file) => {
    for (const m of source.matchAll(re)) found.push({ index: m.index, spec: m[1], glob, from });
  };
  add(/\bimport\s[^'"`;]*?\bfrom\s*['"]([^'"]+)['"]/g);
  add(/\bexport\s[^'"`;]*?\bfrom\s*['"]([^'"]+)['"]/g);
  add(/(?<!@)\bimport\s*['"]([^'"]+)['"]/g);
  add(/\bimport\(\s*['"]([^'"]+)['"]/g);
  add(/\bnew URL\(\s*['"]([^'"]+)['"]\s*,\s*import\.meta\.url/g);
  add(/@import\s+(?:url\(\s*)?['"]([^'"]+)['"]/g);
  add(
    /\b(?:readFileSync|existsSync|readdirSync|statSync|globSync)\(\s*['"](\.\.\/[^'"]*)['"]/g,
    false,
    '.',
  );
  add(/\bnew URL\(\s*['"]([^'"]+)['"]\s*,\s*config\.root/g, false, '.');
  for (const m of source.matchAll(
    /import\.meta\.glob(?:<[^>]*>)?\(\s*(\[[^\]]*\]|'[^']*'|"[^"]*")/g,
  )) {
    for (const s of m[1].matchAll(/['"]([^'"]+)['"]/g)) {
      found.push({ index: m.index, spec: s[1], glob: true, from: file });
    }
  }
  const out: string[] = [];
  for (const { index, spec, glob, from } of found.sort((a, b) => a.index - b.index)) {
    const outside = leaves(from, spec, glob);
    if (outside === null) continue;
    const exception = Object.keys(OUTSIDE).find((key) => outside.startsWith(key));
    if (exception) {
      used.add(exception);
      continue;
    }
    out.push(`${file}:${lineOf(source, index)} ${spec}`);
  }
  return out;
}

function walk(dir: string): string[] {
  return readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
    const path = posix.join(dir, entry.name);
    if (entry.isDirectory()) return walk(path);
    return /\.(astro|ts|mjs|js|css)$/.test(entry.name) && !entry.name.endsWith('.test.ts')
      ? [path]
      : [];
  });
}

/** What the build reads: the lab too, since Rollup resolves its imports when no lab page renders. */
function buildSources() {
  const files = [...walk('src'), ...walk('integrations'), 'astro.config.ts'];
  return files.map((file) => ({ file, source: readFileSync(join(ROOT, file), 'utf8') }));
}

describe('the build stays inside frontend/', () => {
  it('no import or glob of the build leaves frontend/, but media/', () => {
    used.clear();
    expect(buildSources().flatMap(({ file, source }) => leavingFrontend(file, source))).toEqual([]);
  });

  it('sees an import, a re-export, a dynamic import and a URL that leave', () => {
    expect(leavingFrontend('src/lab/x.astro', "import d from '../../../DESIGN.md?raw';")).toEqual([
      'src/lab/x.astro:1 ../../../DESIGN.md?raw',
    ]);
    expect(
      leavingFrontend(
        'integrations/x.ts',
        "const u = new URL('../../ops/a.map', import.meta.url);\nawait import('../../docs/a.md');",
      ),
    ).toEqual(['integrations/x.ts:1 ../../ops/a.map', 'integrations/x.ts:2 ../../docs/a.md']);
    expect(
      leavingFrontend(
        'src/lib/x.ts',
        "import.meta.glob(['/src/a/*.jpg', '../../../media/**/*']); import y from 'astro/config';",
      ),
    ).toEqual([]);
    expect(leavingFrontend('src/lib/x.ts', "import.meta.glob('../../../ops/*')")).toEqual([
      'src/lib/x.ts:1 ../../../ops/*',
    ]);
    expect(
      leavingFrontend(
        'src/lib/x.ts',
        "export { a } from '../../../a';\nexport * from '../../../b';\nexport * as c from '../d';",
      ),
    ).toEqual(['src/lib/x.ts:1 ../../../a', 'src/lib/x.ts:2 ../../../b']);
    expect(leavingFrontend('src/lib/x.ts', "import '../../x.css'; import a from '../b';")).toEqual(
      [],
    );
  });

  it('sees a CSS import, a read of the file system and a URL from the root that leave', () => {
    expect(
      leavingFrontend(
        'src/styles/x.css',
        '@import \'../../../a.css\';\n@import url("../../../b.css");',
      ),
    ).toEqual(['src/styles/x.css:1 ../../../a.css', 'src/styles/x.css:2 ../../../b.css']);
    expect(
      leavingFrontend(
        'integrations/x.ts',
        "readFileSync('../ops/a.map');\nexistsSync('src/a');\nnew URL('../docs/', config.root);",
      ),
    ).toEqual(['integrations/x.ts:1 ../ops/a.map', 'integrations/x.ts:3 ../docs/']);
  });

  it('the Dockerfile gives the build the policy, at the place the build reads it from', () => {
    const dockerfile = readFileSync(join(ROOT, 'Dockerfile'), 'utf8').split('\n');
    const line = (re: RegExp) => dockerfile.findIndex((source) => re.test(source));
    const workdir = /^WORKDIR (\S+)$/.exec(dockerfile[line(/^WORKDIR /)] ?? '')?.[1] ?? '';
    // `new URL('../ops/…', config.root)`, where the root is the working folder of the build stage
    const target = posix.join(workdir, '../ops/nginx/security-headers.conf');
    const copied = dockerfile.indexOf(`COPY ops/nginx/security-headers.conf ${target}`);
    expect(copied, `COPY … ${target}`).toBeGreaterThan(line(/^FROM \S+ AS build$/));
    expect(copied).toBeLessThan(line(/^RUN npm run build$/));
    const ignored = readFileSync(join(ROOT, '../.dockerignore'), 'utf8');
    expect(ignored, 'the context has ops/').not.toMatch(/^\/?ops/m);
  });

  it('every listed exception is still used', () => {
    used.clear();
    for (const { file, source } of buildSources()) leavingFrontend(file, source);
    for (const key of Object.keys(OUTSIDE)) expect(used.has(key), key).toBe(true);
  });
});
