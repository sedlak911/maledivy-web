import { readdirSync, readFileSync, statSync } from 'node:fs';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';
// postcss is not in package.json: it comes with postcss-html (its peer dependency, and Astro's
// through Vite); declaring it would change package-lock.json
import postcss, { type ChildNode, type Container, type Root } from 'postcss';
import html from 'postcss-html';
import ts from 'typescript';

/**
 * One walk over the CSS of the site for the audits in tools/ (review G4): every declaration of every
 * stylesheet and every <style> block or style attribute of an .astro file, read by postcss (and
 * postcss-html for .astro) rather than matched as text. A declaration knows its source line, the
 * selector of the rule it sits in with CSS nesting unfolded, and the at-rules round it.
 */

const FRONTEND = resolve(import.meta.dirname, '../..');
const SRC = join(FRONTEND, 'src');

export interface CssDeclaration {
  /** relative to frontend/, with forward slashes: `src/styles/base.css` */
  file: string;
  /** the line in the source file, also inside an .astro file */
  line: number;
  prop: string;
  /** whitespace collapsed to single spaces, none inside parentheses or before a comma; no comments */
  value: string;
  /** the rule's selector as nesting reads it (`&` replaced, a list in :is()); '' in a style attribute */
  selector: string;
  /** outermost first, as written with whitespace collapsed: `@layer components`, `@media (hover: hover)` */
  atRules: string[];
  /** set (true) only on a declaration marked `!important`, which `value` leaves out */
  important?: true;
}

export interface CssRule {
  file: string;
  line: number;
  selector: string;
  atRules: string[];
}

/** Every declaration under the roots (files or folders; default frontend/src), in source order. */
export function cssDeclarations(roots: string[] = [SRC]): CssDeclaration[] {
  return sources(roots).flatMap((path) => parseCss(read(path), name(path)).declarations);
}

/** Every style rule under the roots, with its unfolded selector; a keyframe's own (`from`, `50%`). */
export function cssRules(roots: string[] = [SRC]): CssRule[] {
  return sources(roots).flatMap((path) => parseCss(read(path), name(path)).rules);
}

/**
 * The declarations and rules of one source given as text; `file` says how to read it (.astro or
 * .css) and is what the results carry. For a test that shifts a stylesheet in memory.
 */
export function parseCss(
  code: string,
  file: string,
): { declarations: CssDeclaration[]; rules: CssRule[] } {
  const declarations: CssDeclaration[] = [];
  const rules: CssRule[] = [];
  const visit = (container: Container, selector: string, atRules: string[]) => {
    for (const node of container.nodes ?? []) visitNode(node, selector, atRules);
  };
  const visitNode = (node: ChildNode, selector: string, atRules: string[]) => {
    const line = node.source?.start?.line ?? 0;
    if (node.type === 'decl') {
      declarations.push({
        file,
        line,
        prop: node.prop,
        value: squash(node.value),
        selector,
        atRules,
        ...(node.important && { important: true as const }),
      });
    } else if (node.type === 'rule') {
      const inKeyframes = atRules.some((at) => /^@(-\w+-)?keyframes\b/.test(at));
      const own = inKeyframes ? squashSelector(node.selector) : nest(selector, node.selector);
      rules.push({ file, line, selector: own, atRules });
      visit(node, own, atRules);
    } else if (node.type === 'atrule') {
      const at = squash(`@${node.name} ${node.params}`);
      visit(node, /keyframes$/.test(node.name) ? '' : selector, [...atRules, at]);
    }
  };
  for (const root of cssRoots(code, file)) visit(root, '', []);
  return { declarations, rules };
}

/**
 * What an .astro file holds outside its style blocks and style attributes: the frontmatter, the
 * template and its scripts, where CSS can still sit in a string or a style={…} expression that no
 * parser reads as CSS. Comments and the CSS the walk reads are blanked, so an index into `text`
 * still gives the source line (`lineAt`).
 */
export function codeOutsideCss(roots: string[] = [SRC]): { file: string; text: string }[] {
  return sources(roots)
    .filter((path) => path.endsWith('.astro'))
    .map((path) => {
      const code = read(path);
      let text = code;
      for (const root of cssRoots(code, name(path))) {
        const start = root.source?.start?.offset ?? 0;
        text = blank(text, start, start + root.source!.input.css.length);
      }
      for (const comment of text.matchAll(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g)) {
        text = blank(text, comment.index, comment.index + comment[0].length);
      }
      // the `//` comments of the frontmatter and the scripts: TypeScript tells them from a string
      for (const code of scriptSpans(text)) {
        for (const [from, to] of comments(text.slice(code.start, code.end))) {
          text = blank(text, code.start + from, code.start + to);
        }
      }
      return { file: name(path), text };
    });
}

/**
 * The TypeScript of the site under the roots (tests and declaration files left out), where CSS sits
 * in strings: a style that materials/types.ts composes, a property a script reads. Comments are
 * blanked, as TypeScript's own parser tells them from a string, so a token named in a comment is
 * not a read and an index into `text` still gives the source line (`lineAt`).
 */
export function scriptCode(roots: string[] = [SRC]): { file: string; text: string }[] {
  return files(roots, /(?<!\.test|\.d)\.ts$/).map((path) => {
    const code = read(path);
    let text = code;
    for (const [from, to] of comments(code)) text = blank(text, from, to);
    return { file: name(path), text };
  });
}

/** where the TypeScript of an .astro file sits: its frontmatter and the body of each <script> */
function scriptSpans(text: string): { start: number; end: number }[] {
  const spans: { start: number; end: number }[] = [];
  const front = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  if (front)
    spans.push({
      start: front[0].indexOf(front[1]),
      end: front[0].indexOf(front[1]) + front[1].length,
    });
  for (const m of text.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)) {
    const start = m.index + m[0].indexOf('>') + 1;
    spans.push({ start, end: start + m[1].length });
  }
  return spans;
}

/** every comment of a TypeScript source as [start, end): the trivia round each of its tokens */
function comments(code: string): [number, number][] {
  const file = ts.createSourceFile('x.ts', code, ts.ScriptTarget.Latest, true);
  const found = new Map<number, number>();
  const visit = (node: ts.Node) => {
    const round = [
      ...(ts.getLeadingCommentRanges(code, node.pos) ?? []),
      ...(ts.getTrailingCommentRanges(code, node.end) ?? []),
    ];
    for (const range of round) found.set(range.pos, range.end);
    for (const child of node.getChildren(file)) visit(child);
  };
  visit(file);
  return [...found];
}

/** the 1-based line of an index into a text */
export function lineAt(text: string, index: number): number {
  return text.slice(0, index).split('\n').length;
}

/** a nested selector under its parent's, as CSS nesting reads it */
export function nest(parent: string, child: string): string {
  const parts = postcss.list.comma(squashSelector(child));
  if (!parent) return parts.join(', ');
  const outer = postcss.list.comma(parent).length > 1 ? `:is(${parent})` : parent;
  return parts
    .map((one) => (one.includes('&') ? one.replaceAll('&', outer) : `${outer} ${one}`))
    .join(', ');
}

const ASTRO = html();

/** a stylesheet's one root, or one root per <style> block and style attribute of an .astro file */
function cssRoots(code: string, file: string): Root[] {
  if (!file.endsWith('.astro')) return [postcss.parse(code, { from: file })];
  if (!ASTRO.parse) throw new Error('postcss-html gives no parser');
  return ASTRO.parse(code, { from: file }).nodes as Root[];
}

function sources(roots: string[]): string[] {
  return files(roots, /\.(css|astro)$/);
}

function files(roots: string[], kind: RegExp): string[] {
  return roots
    .map((root) => (isAbsolute(root) ? root : resolve(FRONTEND, root)))
    .flatMap((path) => (statSync(path).isDirectory() ? walk(path) : [path]))
    .filter((path) => kind.test(path))
    .sort();
}

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const read = (path: string) => readFileSync(path, 'utf8');
const name = (path: string) => relative(FRONTEND, path).split(sep).join('/');

function squash(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .replace(/\(\s/g, '(')
    .replace(/\s\)/g, ')')
    .replace(/\s,/g, ',')
    .trim();
}

function squashSelector(selector: string): string {
  return postcss.list.comma(squash(selector)).join(', ');
}

function blank(text: string, from: number, to: number): string {
  return text.slice(0, from) + text.slice(from, to).replace(/[^\n]/g, ' ') + text.slice(to);
}
