import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Spec § 4.8 and § 6 row D: only what the compositor can move may animate, plus block-size on the
 * FAQ. display, overlay and content-visibility are discrete bookkeeping of opening and closing.
 * Stylelint forbids the bad ones by name; this says what is allowed, everywhere in src.
 */
const TRANSITIONS = new Set([
  'translate',
  'rotate',
  'scale',
  'opacity',
  'block-size',
  'display',
  'overlay',
  'content-visibility',
]);
const KEYFRAMES = new Set(['translate', 'rotate', 'scale', 'opacity']);

const src = resolve(__dirname, '../src');
const files = (readdirSync(src, { recursive: true }) as string[])
  .filter((f) => /\.(css|astro)$/.test(f) && !f.includes('.generated.'))
  .map((f) => [f, stripComments(readFileSync(resolve(src, f), 'utf8'))] as const);

function stripComments(code: string): string {
  return code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/<!--[\s\S]*?-->/g, '');
}

/** split on commas that are not inside var(), calc() or a timing function */
function topLevel(value: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = '';
  for (const ch of value) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && depth === 0) {
      parts.push(current);
      current = '';
    } else current += ch;
  }
  parts.push(current);
  return parts.map((p) => p.trim()).filter(Boolean);
}

function transitioned(css: string): string[] {
  return [...css.matchAll(/(?:^|[\s;{])transition(?:-property)?\s*:\s*([^;}]+)/g)].flatMap((m) =>
    topLevel(m[1]).map((part) => part.split(/\s+/)[0]),
  );
}

function keyframed(css: string): string[] {
  return [...css.matchAll(/@keyframes[^{]+\{((?:[^{}]*\{[^{}]*\})*)[^{}]*\}/g)].flatMap((m) =>
    [...m[1].matchAll(/([a-z-]+)\s*:/g)].map((d) => d[1]),
  );
}

/**
 * Every block of a stylesheet with its own declarations, nested or not, under the selector of the
 * style rule it belongs to: a nested rule's `&` is its parent, a rule without `&` lies in it, and
 * an at-rule (@layer, @media, @supports, @starting-style) keeps the selector round it. A parent's
 * declarations next to its nested rules are a block of their own under the parent's selector.
 */
function blocksOf(css: string): { selector: string; body: string }[] {
  const blocks: { selector: string; body: string }[] = [];
  const stack: { selector: string; body: string }[] = [{ selector: '', body: '' }];
  let text = '';
  for (const ch of css) {
    const open = stack.at(-1)!;
    if (ch === '{') {
      // what came before the brace since the last declaration is the prelude of a nested block
      const cut = text.lastIndexOf(';') + 1;
      open.body += text.slice(0, cut);
      const prelude = text.slice(cut).trim();
      text = '';
      stack.push({
        selector: prelude.startsWith('@') ? open.selector : nest(open.selector, prelude),
        body: '',
      });
    } else if (ch === '}') {
      const closed = stack.pop()!;
      closed.body += text;
      text = '';
      blocks.push(closed);
    } else text += ch;
  }
  return blocks;
}

/** a nested selector under its parent's, as CSS nesting reads it */
function nest(parent: string, child: string): string {
  if (!parent) return child;
  const outer = topLevel(parent).length > 1 ? `:is(${parent})` : parent;
  return topLevel(child)
    .map((one) => (one.includes('&') ? one.replaceAll('&', outer) : `${outer} ${one}`))
    .join(', ');
}

/** the last compound selector of a complex one: what the rule styles */
function lastCompound(selector: string): string {
  let depth = 0;
  let start = 0;
  for (const [i, ch] of [...selector].entries()) {
    if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') depth--;
    else if (depth === 0 && /[\s>+~]/.test(ch)) start = i + 1;
  }
  return selector.slice(start).trim();
}

/** each transition of a stylesheet with the selector of the rule that declares it */
function hallMoves(css: string): { selector: string; property: string }[] {
  return blocksOf(css).flatMap(({ selector, body }) =>
    transitioned(body).map((property) => ({ selector, property })),
  );
}

/** the curtain itself, maybe in a state of its own, and nothing in it or next to it */
const CURTAIN = /^\.cinema__curtain(--[a-z0-9-]+)?(:[a-z-]+(\([^)]*\))?)*$/;

/** what moves in the hall that may not: translate off the curtains, anything but a fade */
function outOfLine(css: string) {
  return hallMoves(css).filter(({ selector, property }) =>
    property === 'translate'
      ? !topLevel(selector).every((one) => CURTAIN.test(lastCompound(one)))
      : !['opacity', 'display', 'overlay', 'none'].includes(property),
  );
}

describe('what may animate (spec § 4.8)', () => {
  it('walks every stylesheet and component', () => {
    expect(files.map(([f]) => f)).toContain('components/PaperButton.astro');
    expect(transitioned(files.find(([f]) => f === 'components/PaperButton.astro')![1])).toContain(
      'translate',
    );
  });

  it.each(files)('%s transitions only what is allowed', (_, css) => {
    for (const property of transitioned(css)) {
      if (property !== 'none') expect(TRANSITIONS, property).toContain(property);
    }
  });

  it.each(files)('%s keyframes only what is allowed', (_, css) => {
    for (const property of keyframed(css)) expect(KEYFRAMES, property).toContain(property);
  });

  /*
   * A passing move stays within 2° and 3 px of rest (DESIGN.md § Motion). The ways further than that
   * have names: the envelope (ADR 0018, guarded by its own tests in tests/shots/site.spec.ts) and the
   * curtains of the cinema (plan 5C, decision 7), which ride off the screen by translate. Nothing
   * else of the hall moves: the lights, the photos and the controls only fade.
   */
  describe('the cinema', () => {
    const cinema = () => files.find(([f]) => f === 'components/album/cinema.css')![1];

    it('in the cinema only the curtains travel, by translate; the rest of the hall only fades', () => {
      const css = cinema();
      expect(hallMoves(css).map((m) => m.property)).toContain('translate');
      expect(outOfLine(css)).toEqual([]);
      expect(keyframed(css), 'no loop in the hall').toEqual([]);
    });

    it('a move among nested rules is read under its own selector', () => {
      // the reviewer's hole: the declarations of a rule that has nested rules in it as well
      const css = cinema().replace(
        'overscroll-behavior: none;',
        'overscroll-behavior: none; transition: translate 1s, rotate 1s;',
      );
      expect(css).not.toBe(cinema());
      expect(outOfLine(css).map((m) => m.property)).toEqual(['translate', 'rotate']);
    });

    it('only the curtain itself may travel, not what is in it or next to it', () => {
      for (const selector of [
        '.cinema__curtain .cinema__folds',
        '.cinema:has(.cinema__curtain)',
        '.cinema__curtain > span',
        '.cinema__curtain, .cinema__reel',
        '.cinema__curtain ~ .cinema__screen',
      ]) {
        const css = `${selector} { transition: translate 1s; }`;
        expect(outOfLine(css), selector).toHaveLength(1);
      }
      for (const selector of [
        '.cinema__curtain',
        '.cinema .cinema__curtain--left',
        '.cinema__curtain:hover',
      ]) {
        expect(outOfLine(`${selector} { transition: translate 1s; }`), selector).toEqual([]);
      }
      // nested under the hall, `&` or not
      expect(outOfLine('.cinema { & .cinema__curtain { transition: translate 1s; } }')).toEqual([]);
      expect(outOfLine('.cinema__curtain { &:hover { transition: translate 1s; } }')).toEqual([]);
      expect(
        outOfLine('.cinema__curtain { & .cinema__folds { transition: translate 1s; } }'),
      ).toHaveLength(1);
    });
  });

  it('the hero has no runtime randomness: the scene is seeded at build (DESIGN.md § Motion)', () => {
    const hero = (readdirSync(src, { recursive: true }) as string[]).filter((f) =>
      /^(lib[/\\]hero-scene\.ts|components[/\\]Hero\.astro|components[/\\]hero[/\\]|scripts[/\\])/.test(
        f,
      ),
    );
    expect(hero).toContain('lib/hero-scene.ts');
    for (const file of hero.filter((f) => /\.(ts|js|astro)$/.test(f))) {
      expect(readFileSync(resolve(src, file), 'utf8'), file).not.toContain('Math.random');
    }
  });

  it('the height animation hides behind @supports, so Safari just opens at once', () => {
    const css = stripComments(readFileSync(resolve(src, 'components/Faq.astro'), 'utf8'));
    const uses = [...css.matchAll(/::details-content|(?<!\()interpolate-size/g)];
    expect(uses.length).toBeGreaterThan(0);
    for (const use of uses) {
      const before = css.slice(0, use.index);
      const opened = before.lastIndexOf('@supports (interpolate-size: allow-keywords)');
      expect(opened, 'inside the @supports').toBeGreaterThanOrEqual(0);
      // the @supports block is still open at this use: more braces opened than closed since
      const since = before.slice(opened);
      const depth = (since.match(/{/g) ?? []).length - (since.match(/}/g) ?? []).length;
      expect(depth, use[0]).toBeGreaterThan(0);
    }
  });
});
