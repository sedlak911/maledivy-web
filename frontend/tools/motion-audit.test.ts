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

const src = resolve(__dirname, '../src');

const EASING =
  /^(ease|ease-in|ease-out|ease-in-out|linear|step-start|step-end)$|^(cubic-bezier|steps|linear)\(/;
const BEHAVIOUR = /^(normal|allow-discrete)$/;
/** a time, a delay or a number, maybe calculated */
const TIME = /^[-+]?\d*\.?\d+(m?s)?$|^calc\(/;
const isTransition = (prop: string) => /^(-[a-z]+-)?transition(-property)?$/.test(prop);
const inKeyframes = (d: CssDeclaration) =>
  d.atRules.some((at) => /^@(-[a-z]+-)?keyframes /.test(at));

/** the values a custom property holds, one for each definition anywhere in the walk */
type Definitions = Map<string, CssDeclaration[]>;
const definitionsOf = (declarations: CssDeclaration[]): Definitions => {
  const map: Definitions = new Map();
  for (const d of declarations) {
    if (d.prop.startsWith('--')) map.set(d.prop, [...(map.get(d.prop) ?? []), d]);
  }
  return map;
};
const NO_DEFINITIONS: Definitions = new Map();
/** every custom property the site defines, generated tokens included */
const SITE = definitionsOf(cssDeclarations());

/**
 * What one transition declaration moves, a property for each comma part: the property it names,
 * `all` when it names none. A part that is a var() is read through every definition of the custom
 * property (its tokens in tokens*.css, a rule of a component), so what hides in it is found. A var()
 * defined nowhere and without a fallback cannot be read: it is a finding of its own, `var(--x)`.
 */
function moved(prop: string, value: string, defined: Definitions = NO_DEFINITIONS): string[] {
  return postcss.list.comma(value).flatMap((part) =>
    reads(part, defined, []).flatMap((text) =>
      postcss.list.comma(text).map((one) => {
        if (prop.endsWith('-property') && !one.includes(' ')) return one;
        const tokens = postcss.list.space(one);
        const unread = tokens.find((t) => t.startsWith('var(--'));
        if (unread) return unread;
        const named = tokens.find(
          (t) => !TIME.test(t) && !EASING.test(t) && !BEHAVIOUR.test(t) && !/^env\(/.test(t),
        );
        return named ?? 'all';
      }),
    ),
  );
}

/**
 * The texts a part reads as: each top-level var() token replaced by every definition of its custom
 * property, else by its fallback, else left as it is (unread). A cycle is left unread too.
 */
function reads(part: string, defined: Definitions, seen: string[]): string[] {
  const tokens = postcss.list.space(part);
  let texts = [''];
  for (const token of tokens) {
    const m = /^var\((--[\w-]+)\s*(?:,\s*(.+))?\)$/.exec(token);
    let options = [token];
    if (m && !seen.includes(m[1])) {
      const values = defined.get(m[1])?.map((d) => d.value) ?? (m[2] ? [m[2]] : []);
      if (values.length) {
        options = values.flatMap((v) =>
          postcss.list.comma(v).length > 1 ? [v] : reads(v, defined, [...seen, m[1]]),
        );
      }
    }
    texts = texts.flatMap((text) => options.map((o) => (text ? `${text} ${o}` : o)));
  }
  return texts;
}

/** why a moved property may not move, or undefined when it may */
function refused(property: string): string | undefined {
  if (property === 'none' || TRANSITIONS.has(property)) return undefined;
  if (property.startsWith('var('))
    return `${property} is defined nowhere, so what it moves cannot be checked`;
  return `transitions ${property}`;
}

/** each transition and keyframe that moves what may not move, as `file:line prop: value — why` */
function motionFindings(declarations: CssDeclaration[], defined: Definitions = SITE): string[] {
  const at = (d: CssDeclaration, why: string) =>
    `${d.file}:${d.line} ${d.prop}: ${d.value} — ${why}`;
  return declarations.flatMap((d) => {
    if (inKeyframes(d)) return KEYFRAMES.has(d.prop) ? [] : [at(d, `keyframes ${d.prop}`)];
    if (!isTransition(d.prop)) return [];
    const whys = moved(d.prop, d.value, defined).map(refused);
    return [...new Set(whys.filter((why) => why !== undefined))].map((why) => at(d, why));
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
function hallMoves(
  css: string,
  defined: Definitions = SITE,
): { selector: string; property: string }[] {
  return parseCss(css, 'cinema.css')
    .declarations.filter((d) => isTransition(d.prop))
    .flatMap(({ selector, prop, value }) =>
      moved(prop, value, defined).map((property) => ({ selector, property })),
    );
}

/**
 * What may travel in the hall: the curtain itself, maybe in a state of its own, and nothing in it
 * or next to it; and a guest of the house walking to a seat (the guest and its body).
 */
const CURTAIN = /^\.cinema__(curtain|guest|guest-body)(--[a-z0-9-]+)?(:[a-z-]+(\([^)]*\))?)*$/;

/**
 * Two slow moves of one piece each (ADR 0046): the camera comes nearer to the photo on the screen,
 * and the hand of the film leader goes round once while the title is on.
 */
const OWN_MOVE: Record<string, RegExp> = {
  scale: /^\.cinema__photo$/,
  rotate: /^\.cinema__hand$/,
};

/** what moves in the hall that may not: translate off the curtains, anything but a fade */
function outOfLine(css: string) {
  return hallMoves(css).filter(({ selector, property }) =>
    property === 'translate'
      ? !postcss.list.comma(selector).every((one) => CURTAIN.test(lastCompound(one)))
      : OWN_MOVE[property]
        ? !postcss.list.comma(selector).every((one) => OWN_MOVE[property]!.test(lastCompound(one)))
        : !['opacity', 'display', 'overlay', 'none'].includes(property),
  );
}

const ZERO_TIME = /^(0+(\.0+)?(m?s)?)$/;
/** the classes of a compound selector, pseudo-classes and a BEM modifier (`--x`) left out */
const classesOf = (compound: string): string[] =>
  [
    ...compound
      .replace(/:[a-z-]+(\([^)]*\))?/g, '')
      .matchAll(/\.([a-zA-Z0-9_]+(?:-[a-zA-Z0-9_]+)*?)(?=--|\.|$|[^a-zA-Z0-9_-])/g),
  ].map((m) => m[1]!);
const reach = (selector: string) =>
  postcss.list.comma(selector).flatMap((one) => classesOf(lastCompound(one)));

/**
 * A duration or delay that is not zero in a rule with no transition-property of its own moves all,
 * unless another rule of the same file binds the property to a class they share.
 */
function unboundTimings(declarations: CssDeclaration[]): string[] {
  const bound = declarations.filter(
    (d) => d.prop === 'transition' || d.prop === 'transition-property',
  );
  return declarations
    .filter(
      (d) =>
        (d.prop === 'transition-duration' || d.prop === 'transition-delay') &&
        !d.value.split(',').every((part) => ZERO_TIME.test(part.trim())),
    )
    .filter((d) => {
      const own = reach(d.selector);
      return (
        !bound.some(
          (b) =>
            b.file === d.file && b.selector === d.selector && b.atRules.join() === d.atRules.join(),
        ) && !bound.some((b) => b.file === d.file && reach(b.selector).some((c) => own.includes(c)))
      );
    })
    .map(
      (d) =>
        `${d.file}:${d.line} ${d.prop}: ${d.value} — transitions all: no transition-property in reach`,
    );
}

const FIXTURE = 'tools/lib/__fixtures__/motion.css';

describe('what may animate (spec § 4.8)', () => {
  const declarations = cssDeclarations().filter((d) => !GENERATED.test(d.file));

  it('walks every stylesheet and component', () => {
    const button = declarations.filter(
      (d) => d.file === 'src/components/PaperButton.astro' && isTransition(d.prop),
    );
    expect(button.flatMap((d) => moved(d.prop, d.value, SITE))).toContain('translate');
  });

  it('transitions and keyframes only what is allowed', () => {
    expect(motionFindings(declarations)).toEqual([]);
  });

  it('no string in an .astro file transitions or keyframes anything else', () => {
    expect(textFindings(codeOutsideCss())).toEqual([]);
  });

  it('a transition whose properties hide in a custom property is read through its definitions', () => {
    const fixture = cssDeclarations([FIXTURE]);
    const defined = definitionsOf([...fixture, ...cssDeclarations(['src/styles'])]);
    const lines = (found: string[]) => found.map((f) => f.replace(/^[^:]+:(\d+) .* — /, '$1 '));
    // the first rule of the fixture is all findings, the second none
    expect(lines(motionFindings(fixture, defined))).toEqual([
      // --hall-move holds a filter, read where it is defined
      '3 transitions filter',
      '4 var(--hall-more) is defined nowhere, so what it moves cannot be checked',
      // the tokens give a duration and an easing and no property: all
      '8 transitions all',
      '9 transitions all',
      '10 transitions filter',
      '11 transitions box-shadow',
      '16 keyframes box-shadow',
    ]);
    // nothing is defined: every var() is unread
    expect(lines(motionFindings(fixture, NO_DEFINITIONS)).slice(0, 3)).toEqual([
      '3 var(--hall-move) is defined nowhere, so what it moves cannot be checked',
      '4 var(--hall-more) is defined nowhere, so what it moves cannot be checked',
      '7 var(--hall-fade) is defined nowhere, so what it moves cannot be checked',
    ]);
  });

  it('every definition of a custom property is read, not the first only', () => {
    const css = `.a { transition: var(--m); } .b { --m: opacity 1s; } .c { --m: filter 1s; }`;
    const { declarations } = parseCss(css, 'x.css');
    const found = motionFindings(declarations, definitionsOf(declarations));
    expect(found).toEqual(['x.css:1 transition: var(--m) — transitions filter']);
  });

  /*
   * A passing move stays within 2° and 3 px of rest (DESIGN.md § Motion). The ways further than that
   * have names: the envelope (ADR 0018, guarded by its own tests in tests/shots/site.spec.ts) and the
   * curtains of the cinema (plan 5C, decision 7), which ride off the screen by translate. Nothing
   * else of the hall moves: the lights, the photos and the controls only fade.
   */

  describe('a duration or a delay needs a property in reach', () => {
    const timings = (css: string) => unboundTimings(parseCss(css, 'x.css').declarations);

    it('is found when no rule of the file binds a property', () => {
      expect(timings('.a:active { transition-duration: 1s; }')).toEqual([
        'x.css:1 transition-duration: 1s — transitions all: no transition-property in reach',
      ]);
    });

    it('is fine when a rule on the same class binds one', () => {
      expect(
        timings('.a { transition: translate 1s; } .a:active { transition-duration: 1s; }'),
      ).toEqual([]);
      expect(timings('.a { transition: scale 1s; } .a--open { transition-delay: 1s; }')).toEqual(
        [],
      );
      expect(
        timings('.a, .c { transition: opacity 1s; } .x .c:hover { transition-delay: 1s; }'),
      ).toEqual([]);
      expect(timings('.b { transition-duration: 0s; transition-delay: 0ms; }')).toEqual([]);
    });

    it('no duration or delay of the site moves all', () => {
      expect(unboundTimings(cssDeclarations())).toEqual([]);
    });
  });

  describe('the cinema', () => {
    const cinema = () => readFileSync(resolve(src, 'components/album/cinema.css'), 'utf8');

    it('in the cinema only the curtains and the guests travel, by translate; the rest only fades', () => {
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
    // on a printed sheet every answer simply lies open (ADR 0052)
    const open = uses
      .filter((u) => !supported(u.atRules) && !u.atRules.includes('@media print'))
      .map((u) => `${u.file}:${u.line}`);
    expect(open, 'outside @supports (interpolate-size: allow-keywords)').toEqual([]);
  });
});
