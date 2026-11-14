import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import postcss from 'postcss';
import { describe, expect, it } from 'vitest';
import {
  codeOutsideCss,
  cssDeclarations,
  cssRules,
  lineAt,
  parseCss,
  type CssDeclaration,
} from './lib/css-walk';

/**
 * Spec § 4.8 and § 6 row D: only what the compositor can move may animate, plus block-size on the
 * FAQ. display, overlay and content-visibility are discrete bookkeeping of opening and closing.
 * Stylelint forbids the bad ones by name; this says what is allowed, everywhere in src, read
 * declaration by declaration (tools/lib/css-walk.ts). Generated stylesheets are left out: they are
 * what DESIGN.md and the generators give (tools/generated-files.test.ts) and hold only tokens.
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
const GENERATED = /\.generated\.css$/;

/**
 * Custom properties a transition may take the properties it moves from, each with why: a
 * `transition: var(--x)` cannot be checked where it is written. A listed one is still read, and
 * every definition of it must move only what may move. None so far.
 */
const PROPERTY_VARS: Record<string, string> = {};

const src = resolve(__dirname, '../src');

const EASING =
  /^(ease|ease-in|ease-out|ease-in-out|linear|step-start|step-end)$|^(cubic-bezier|steps|linear)\(/;
const BEHAVIOUR = /^(normal|allow-discrete)$/;
/** a time, a delay or a number, maybe calculated */
const TIME = /^[-+]?\d*\.?\d+(m?s)?$|^calc\(/;
const isTransition = (prop: string) => /^(-[a-z]+-)?transition(-property)?$/.test(prop);
const inKeyframes = (d: CssDeclaration) =>
  d.atRules.some((at) => /^@(-[a-z]+-)?keyframes /.test(at));

/**
 * What one transition declaration moves, a property for each comma part: the property it names,
 * `all` when it names none, or the var() tokens of the part when a custom property may hold it.
 */
function moved(prop: string, value: string): string[] {
  return postcss.list.comma(value).map((part) => {
    if (prop.endsWith('-property')) return part;
    const tokens = postcss.list.space(part);
    const named = tokens.find(
      (t) => !TIME.test(t) && !EASING.test(t) && !BEHAVIOUR.test(t) && !/^(var|env)\(/.test(t),
    );
    if (named) return named;
    const hidden = tokens.filter((t) => t.startsWith('var('));
    return hidden.length ? hidden.join(' ') : 'all';
  });
}

/** why a moved property may not move, or undefined when it may */
function refused(
  property: string,
  declarations: CssDeclaration[],
  listed: Record<string, string>,
  seen = new Set<string>(),
): string | undefined {
  if (property === 'none' || TRANSITIONS.has(property)) return undefined;
  if (!property.startsWith('var(')) return `transitions ${property}`;
  const names = [...property.matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]);
  const name = names.find((n) => n in listed);
  if (!name) {
    return `what ${property} moves cannot be checked: name the property, or list the variable`;
  }
  if (seen.has(name)) return undefined;
  const definitions = declarations.filter((d) => d.prop === name);
  if (!definitions.length) return `${name} is listed but never defined`;
  for (const d of definitions) {
    for (const inner of moved('transition', d.value)) {
      const why = refused(inner, declarations, listed, new Set([...seen, name]));
      if (why) return `${name} (${d.file}:${d.line}) ${why}`;
    }
  }
  return undefined;
}

/** each transition and keyframe that moves what may not move, as `file:line prop: value — why` */
function motionFindings(
  declarations: CssDeclaration[],
  listed: Record<string, string> = PROPERTY_VARS,
): string[] {
  const at = (d: CssDeclaration, why: string) =>
    `${d.file}:${d.line} ${d.prop}: ${d.value} — ${why}`;
  return declarations.flatMap((d) => {
    if (inKeyframes(d)) return KEYFRAMES.has(d.prop) ? [] : [at(d, `keyframes ${d.prop}`)];
    if (!isTransition(d.prop)) return [];
    return moved(d.prop, d.value).flatMap((property) => {
      const why = refused(property, declarations, listed);
      return why ? [at(d, why)] : [];
    });
  });
}

/**
 * CSS that no parser reads as CSS: a string in an .astro file's frontmatter or a style={…}
 * expression. The text rules of the audit before the walk stay on it, so nothing they caught is lost.
 */
function textFindings(sources: { file: string; text: string }[]): string[] {
  return sources.flatMap(({ file, text }) => [
    ...[...text.matchAll(/(?:^|[\s;{])transition(?:-property)?\s*:\s*([^;}]+)/g)].flatMap((m) =>
      postcss.list
        .comma(m[1])
        .map((part) => part.split(/\s+/)[0])
        .filter((property) => property !== 'none' && !TRANSITIONS.has(property))
        .map((property) => `${file}:${lineAt(text, m.index)} transitions ${property} in a string`),
    ),
    ...[...text.matchAll(/@keyframes[^{]+\{((?:[^{}]*\{[^{}]*\})*)[^{}]*\}/g)].flatMap((m) =>
      [...m[1].matchAll(/([a-z-]+)\s*:/g)]
        .filter((d) => !KEYFRAMES.has(d[1]))
        .map((d) => `${file}:${lineAt(text, m.index)} keyframes ${d[1]} in a string`),
    ),
  ]);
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
  return parseCss(css, 'cinema.css')
    .declarations.filter((d) => isTransition(d.prop))
    .flatMap(({ selector, prop, value }) =>
      moved(prop, value).map((property) => ({ selector, property })),
    );
}

/** the curtain itself, maybe in a state of its own, and nothing in it or next to it */
const CURTAIN = /^\.cinema__curtain(--[a-z0-9-]+)?(:[a-z-]+(\([^)]*\))?)*$/;

/** what moves in the hall that may not: translate off the curtains, anything but a fade */
function outOfLine(css: string) {
  return hallMoves(css).filter(({ selector, property }) =>
    property === 'translate'
      ? !postcss.list.comma(selector).every((one) => CURTAIN.test(lastCompound(one)))
      : !['opacity', 'display', 'overlay', 'none'].includes(property),
  );
}

const FIXTURE = 'tools/lib/__fixtures__/motion.css';

describe('what may animate (spec § 4.8)', () => {
  const declarations = cssDeclarations().filter((d) => !GENERATED.test(d.file));

  it('walks every stylesheet and component', () => {
    const button = declarations.filter(
      (d) => d.file === 'src/components/PaperButton.astro' && isTransition(d.prop),
    );
    expect(button.flatMap((d) => moved(d.prop, d.value))).toContain('translate');
  });

  it('transitions and keyframes only what is allowed', () => {
    expect(motionFindings(declarations)).toEqual([]);
  });

  it('no string in an .astro file transitions or keyframes anything else', () => {
    expect(textFindings(codeOutsideCss())).toEqual([]);
  });

  it('a transition whose properties hide in a custom property is refused, unless listed', () => {
    const fixture = cssDeclarations([FIXTURE]);
    const lines = (found: string[]) => found.map((f) => f.replace(/^[^:]+:(\d+) .* — /, '$1 '));
    // the first rule of the fixture is all findings, the second none
    expect(lines(motionFindings(fixture))).toEqual([
      '3 what var(--hall-move) moves cannot be checked: name the property, or list the variable',
      '4 what var(--hall-more) moves cannot be checked: name the property, or list the variable',
      '7 what var(--hall-fade) moves cannot be checked: name the property, or list the variable',
      '8 what var(--dur-fast) var(--ease-out) moves cannot be checked: name the property, or list the variable',
      '9 transitions all',
      '10 transitions filter',
      '11 transitions box-shadow',
      '16 keyframes box-shadow',
    ]);
    // a listed variable is read where it is defined: --hall-fade fades, --hall-move also blurs
    const listed = { '--hall-fade': 'test', '--hall-move': 'test' };
    expect(lines(motionFindings(fixture, listed))).toEqual([
      `3 --hall-move (${FIXTURE}:32) transitions filter`,
      '4 what var(--hall-more) moves cannot be checked: name the property, or list the variable',
      '8 what var(--dur-fast) var(--ease-out) moves cannot be checked: name the property, or list the variable',
      '9 transitions all',
      '10 transitions filter',
      '11 transitions box-shadow',
      '16 keyframes box-shadow',
    ]);
    expect(motionFindings(fixture)[0]).toBe(
      `${FIXTURE}:3 transition: var(--hall-move) — what var(--hall-move) moves cannot be checked: name the property, or list the variable`,
    );
  });

  it('every listed variable has a reason', () => {
    for (const [name, why] of Object.entries(PROPERTY_VARS))
      expect(why.length, name).toBeGreaterThan(10);
  });

  /*
   * A passing move stays within 2° and 3 px of rest (DESIGN.md § Motion). The ways further than that
   * have names: the envelope (ADR 0018, guarded by its own tests in tests/shots/site.spec.ts) and the
   * curtains of the cinema (plan 5C, decision 7), which ride off the screen by translate. Nothing
   * else of the hall moves: the lights, the photos and the controls only fade.
   */
  describe('the cinema', () => {
    const cinema = () => readFileSync(resolve(src, 'components/album/cinema.css'), 'utf8');

    it('in the cinema only the curtains travel, by translate; the rest of the hall only fades', () => {
      const css = cinema();
      expect(hallMoves(css).map((m) => m.property)).toContain('translate');
      expect(outOfLine(css)).toEqual([]);
      expect(
        parseCss(css, 'cinema.css').declarations.filter(inKeyframes),
        'no loop in the hall',
      ).toEqual([]);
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
      // a curtain whose move hides in a custom property does not travel either
      expect(outOfLine('.cinema__curtain { transition: var(--cinema-draw-move); }')).toHaveLength(
        1,
      );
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
    const supported = (atRules: string[]) =>
      atRules.some(
        (at) =>
          at.startsWith('@supports ') &&
          at.includes('(interpolate-size: allow-keywords)') &&
          !/\b(not|or)\b/.test(at),
      );
    const uses = [
      ...cssRules().filter((r) => r.selector.includes('::details-content')),
      ...declarations.filter((d) => /\binterpolate-size\b/.test(`${d.prop} ${d.value}`)),
    ];
    expect(uses.map((u) => u.file)).toContain('src/components/Faq.astro');
    const open = uses.filter((u) => !supported(u.atRules)).map((u) => `${u.file}:${u.line}`);
    expect(open, 'outside @supports (interpolate-size: allow-keywords)').toEqual([]);
  });
});
