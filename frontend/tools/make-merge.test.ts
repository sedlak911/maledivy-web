import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const rootMakefile = new URL('../../Makefile', import.meta.url).pathname;

let repo: string;

const env = {
  ...process.env,
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_SYSTEM: '/dev/null',
  GIT_AUTHOR_NAME: 'T',
  GIT_AUTHOR_EMAIL: 't@example.com',
  GIT_COMMITTER_NAME: 'T',
  GIT_COMMITTER_EMAIL: 't@example.com',
};

function git(...args: string[]): void {
  const r = spawnSync(
    'git',
    ['-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...args],
    { cwd: repo, env, encoding: 'utf8' },
  );
  if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.stdout}${r.stderr}`);
}

function put(path: string, text: string): void {
  mkdirSync(dirname(join(repo, path)), { recursive: true });
  writeFileSync(join(repo, path), text);
}

function merge(): { status: number | null; output: string } {
  const r = spawnSync('make', ['-C', repo, 'merge'], { env, encoding: 'utf8' });
  return { status: r.status, output: `${r.stdout}${r.stderr}` };
}

beforeEach(() => {
  repo = mkdtempSync(join(tmpdir(), 'make-merge-'));
  git('init', '-q', '-b', 'main');
  copyFileSync(rootMakefile, join(repo, 'Makefile'));
  put('a.txt', 'one\n');
  put('.gitignore', '.env\n');
  git('add', '.');
  git('commit', '-q', '-m', 'init');
  git('checkout', '-q', '-b', 'feat');
});

afterEach(() => rmSync(repo, { recursive: true, force: true }));

describe('make merge', () => {
  it('refuses a change nobody committed, before any check', () => {
    put('a.txt', 'two\n');
    const run = merge();
    expect(run.status).not.toBe(0);
    expect(run.output).toContain('make merge: commit or remove these first');
    expect(run.output).toContain(' M a.txt');
    expect(run.output).not.toContain('run lint');
  });

  it('refuses a new file nobody added', () => {
    put('frontend/src/new.ts', 'export {};\n');
    const run = merge();
    expect(run.status).not.toBe(0);
    expect(run.output).toContain('commit or remove these first');
    expect(run.output).toContain('?? frontend/');
    expect(run.output).not.toContain('run lint');
  });

  it('lets through what git ignores', () => {
    put('.env', 'SECRET=1\n');
    const run = merge();
    expect(run.output).not.toContain('commit or remove these first');
    expect(run.output).not.toContain('rebase on main first');
    expect(run.output).toContain('run lint');
  });

  it('refuses a branch main has moved past', () => {
    git('checkout', '-q', 'main');
    put('b.txt', 'main only\n');
    git('add', '.');
    git('commit', '-q', '-m', 'main moves');
    git('checkout', '-q', 'feat');
    const run = merge();
    expect(run.status).not.toBe(0);
    expect(run.output).toContain(
      'make merge: main has commits this branch lacks, rebase on main first',
    );
    expect(run.output).not.toContain('run lint');
  });
});
