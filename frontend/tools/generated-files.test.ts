import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { edgeTokensCss, generateEdgeFiles } from './generate-edges';
import { generateHead, OUTPUT, POLICY, SOURCE, withHash } from './generate-head';
import { motionTokensCss } from './generate-motion';
import { parseDesignMd, renderCss } from './tokens-from-design';

const read = (path: string) => readFileSync(path, 'utf8');
const styles = (name: string) => resolve(__dirname, '../src/styles', name);

/** Fails with the first differing line when a committed file is not what its generator gives. */
function expectSame(file: string, committed: string, generated: string): void {
  if (committed === generated) return;
  const show = (line: string | undefined) =>
    line === undefined ? '(end of file)' : line.length > 160 ? `${line.slice(0, 160)}...` : line;
  const a = committed.split('\n');
  const b = generated.split('\n');
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  throw new Error(
    `${file}:${i + 1} differs from what its generator gives\n` +
      `  committed: ${show(a[i])}\n  generated: ${show(b[i])}\n` +
      'Run `make assets` and commit the result.',
  );
}

/** The CSP hash itself is checked against head.inline.js by csp.test.ts. */
describe('generated files are what their sources give (make assets)', () => {
  it('tokens.generated.css is what DESIGN.md gives', () => {
    const file = styles('tokens.generated.css');
    const design = read(resolve(__dirname, '../../DESIGN.md'));
    expectSame(file, read(file), renderCss(parseDesignMd(design)));
  });

  it('edges.generated.css is what the edge generator gives', () => {
    const file = styles('edges.generated.css');
    expectSame(file, read(file), edgeTokensCss());
  });

  it('every strip and shape outline is what the edge generator gives (Z88)', () => {
    const root = resolve(__dirname, '..');
    const files = generateEdgeFiles(root);
    expect(files.size).toBeGreaterThan(100);
    for (const [path, content] of files) {
      expectSame(path, read(resolve(root, path)), content);
    }
    // and no SVG is left in the folders it writes that it no longer writes
    for (const dir of ['public/edges', 'src/assets/shapes/generated']) {
      const stale = readdirSync(resolve(root, dir))
        .filter((name) => name.endsWith('.svg'))
        .filter((name) => !files.has(`${dir}/${name}`));
      expect(stale, dir).toEqual([]);
    }
  });

  it('a hand-edited file is found, with its first differing line', () => {
    expect(() =>
      expectSame('x.svg', '<svg><path d="m0 0l1 1z"/></svg>', '<svg><path d="m0 0l1 2z"/></svg>'),
    ).toThrow(/x\.svg:1 differs[\s\S]*l1 1z[\s\S]*l1 2z/);
    expect(() => expectSame('x.svg', 'a\n', 'a\n')).not.toThrow();
  });

  it('motion.generated.css is what the motion generator gives', () => {
    const file = styles('motion.generated.css');
    expectSame(file, read(file), motionTokensCss());
  });

  it('head.inline.js and the hash in the CSP are what head.source.ts gives', async () => {
    const { code, hash } = await generateHead(read(SOURCE));
    expectSame(OUTPUT, read(OUTPUT), code);
    const policy = read(POLICY);
    expectSame(POLICY, policy, withHash(policy, hash));
  });
});
