import { existsSync, globSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * CLAUDE.md and AGENTS.md are what an agent reads first; a path in them that no longer exists
 * sends it looking for a file that is gone. Every backticked token that starts like a path
 * must exist; one with `<…>` or `*` is a pattern and must match at least one file. Plans must
 * say their state (plan 7A, decision 4).
 */
const ROOT = join(import.meta.dirname, '../..');
const DOCS = ['CLAUDE.md', 'AGENTS.md'];
const PREFIX = /^(frontend|docs|research|ops|backend|media)\//;

/**
 * Short roots the docs use for paths below frontend/ (the docs say `tools/nbsp.ts`, meaning
 * `frontend/tools/nbsp.ts`). `lab/` is deliberately absent: it names the lab's address, not a file.
 */
const SHORT_ROOTS: Record<string, string> = {
  'tools/': 'frontend/',
  'src/': 'frontend/',
  'integrations/': 'frontend/',
  'tests/': 'frontend/',
  'lib/': 'frontend/src/',
  'scripts/': 'frontend/src/',
  'styles/': 'frontend/src/',
  'theme/': 'frontend/src/',
};

/** Paths allowed to be absent, each with the reason: git ignores them, so a fresh clone has neither. */
const ABSENT_OK = new Map<string, string>([
  ['media/', 'git-ignored, originals only with the owner (ADR 0010)'],
  ['research/refs/', 'git-ignored, photos of the cameras are looked at and never published'],
]);

/** Backticked tokens of a markdown text, with the line each stands on. */
export function backticked(text: string): { token: string; line: number }[] {
  const out: { token: string; line: number }[] = [];
  text.split('\n').forEach((lineText, i) => {
    for (const m of lineText.matchAll(/`([^`\n]+)`/g)) out.push({ token: m[1], line: i + 1 });
  });
  return out;
}

/** The first word of a token without trailing punctuation, and without a `:N` or `:N-M` line suffix. */
function firstWord(token: string): string {
  return token
    .trim()
    .split(/\s+/)[0]
    .replace(/[.,;:]+$/, '');
}

/** The part of a token that is a repository path, or null when it is not one. */
export function pathOf(token: string): string | null {
  const cleaned = firstWord(token).replace(/:\d+(-\d+)?$/, '');
  if (PREFIX.test(cleaned)) return cleaned;
  const root = Object.keys(SHORT_ROOTS).find((r) => cleaned.startsWith(r));
  return root ? SHORT_ROOTS[root] + cleaned : null;
}

/** The highest line a token names (`tools/x.ts:12-40` → 40), or null when it names none. */
export function lineNamed(token: string): number | null {
  const m = /:(\d+)(?:-(\d+))?$/.exec(firstWord(token));
  return m ? Number(m[2] ?? m[1]) : null;
}

/** Whether the path, or the pattern, names something that exists under root. */
export function resolves(path: string, root: string): boolean {
  if (/[<*]/.test(path)) {
    const pattern = path.replace(/<[^>]*>/g, '*');
    return globSync(pattern, { cwd: root }).length > 0;
  }
  return existsSync(join(root, path));
}

describe('paths in the docs for agents', () => {
  it('every path CLAUDE.md and AGENTS.md name exists', () => {
    const missing: string[] = [];
    for (const doc of DOCS) {
      for (const { token, line } of backticked(readFileSync(join(ROOT, doc), 'utf8'))) {
        const path = pathOf(token);
        if (!path || ABSENT_OK.has(path)) continue;
        if (!resolves(path, ROOT)) {
          missing.push(`${doc}:${line} ${path}`);
          continue;
        }
        const n = lineNamed(token);
        if (n === null || /[<*]/.test(path)) continue;
        const k = readFileSync(join(ROOT, path), 'utf8').split('\n').length;
        if (n > k) missing.push(`${doc}:${line} ${path}:${n} — the file has ${k} lines`);
      }
    }
    expect(missing).toEqual([]);
  });

  it('reads the short paths and the line numbers of the docs', () => {
    expect(pathOf('tools/nbsp.ts')).toBe('frontend/tools/nbsp.ts');
    expect(pathOf('lib/notes.ts')).toBe('frontend/src/lib/notes.ts');
    expect(pathOf('scripts/kino.ts:12')).toBe('frontend/src/scripts/kino.ts');
    expect(pathOf('lab/brand')).toBeNull();
    expect(lineNamed('tools/x.ts:12-40')).toBe(40);
    expect(lineNamed('tools/x.ts')).toBeNull();
    expect(resolves('frontend/tools/nope.ts', ROOT)).toBe(false);
  });

  it('finds a missing path, a missing pattern and accepts a pattern with a match', () => {
    expect(resolves('docs/nope/missing.md', ROOT)).toBe(false);
    expect(resolves('docs/adr/<nope>-zzz.md', ROOT)).toBe(false);
    expect(resolves('docs/adr/*.md', ROOT)).toBe(true);
    expect(resolves('docs/adr/<číslo>-*.md', ROOT)).toBe(true);
    expect(pathOf('`x`')).toBeNull();
    expect(pathOf('make check')).toBeNull();
    expect(pathOf('frontend/src/lib/')).toBe('frontend/src/lib/');
  });

  it('every plan says its state', () => {
    const dir = join(ROOT, 'docs/superpowers/plans');
    const bad: string[] = [];
    for (const name of readdirSync(dir).filter((n) => n.endsWith('.md'))) {
      const lines = readFileSync(join(dir, name), 'utf8').split('\n');
      const h1 = lines.findIndex((l) => l.startsWith('# '));
      const state = lines.slice(h1 + 1, h1 + 4).find((l) => l.startsWith('**Stav:**'));
      const ok =
        state !== undefined &&
        /^\*\*Stav:\*\* (hotovo \(main [0-9a-f]{7}\)|nahrazeno: .+|rozpracováno)$/.test(state);
      if (!ok) bad.push(`${name}: ${state ?? 'no **Stav:** line under the title'}`);
    }
    expect(bad).toEqual([]);
  });
});
