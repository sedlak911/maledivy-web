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
  it('in the cinema only the curtains travel, by translate; the rest of the hall only fades', () => {
    const css = files.find(([f]) => f === 'components/album/cinema.css')![1];
    const moves = [...css.matchAll(/([^{}]*)\{([^{}]*)\}/g)].flatMap(([, selector, body]) =>
      transitioned(body!).map((property) => ({ selector: selector!.trim(), property })),
    );
    expect(moves.map((m) => m.property)).toContain('translate');
    for (const { selector, property } of moves) {
      if (property === 'translate') {
        expect(selector, 'the curtains alone travel').toMatch(/^[^,]*\.cinema__curtain\b[^,]*$/);
      } else {
        expect(['opacity', 'display', 'overlay', 'none'], `${selector}: ${property}`).toContain(
          property,
        );
      }
    }
    expect(keyframed(css), 'no loop in the hall').toEqual([]);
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
