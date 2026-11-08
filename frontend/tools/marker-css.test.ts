import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (f: string) => readFileSync(resolve(__dirname, '..', f), 'utf8');
const base = read('src/styles/base.css');
const tokens = read('src/styles/tokens.css');

/** the text between the opening brace of `at` and its matching closing brace */
function block(css: string, at: string): string {
  const start = css.indexOf(at);
  if (start < 0) return '';
  let i = css.indexOf('{', start);
  const from = i + 1;
  let depth = 1;
  while (depth > 0 && ++i < css.length) {
    if (css[i] === '{') depth++;
    if (css[i] === '}') depth--;
  }
  return css.slice(from, i);
}

describe('marker headings CSS (spec § 4.7)', () => {
  const gate = block(base, '@supports (background-clip: text) and (paint-order: stroke fill)');

  it('makes the fill transparent only behind the feature gate, on screen, without forced colours', () => {
    expect(gate).toContain('@media screen and (forced-colors: none)');
    expect(gate).toContain('color: transparent');
    expect(base.replace(gate, '')).not.toContain('color: transparent');
  });

  it('paints a solid navy edge and an opaque tile over a navy fill first paint', () => {
    expect(gate).toContain('-webkit-text-stroke: 0.012em var(--color-heading)');
    expect(gate).toContain('paint-order: stroke fill');
    expect(gate).toContain('background-clip: text');
    expect(gate).toContain('var(--tex-marker)');
    // WebKit ignored blend modes under background-clip: text until 2026: grey headings at 3 : 1
    expect(gate).not.toContain('background-blend-mode');
    expect(gate).toContain('linear-gradient(var(--color-heading) 0 0)');
    expect(gate).toContain('padding: 0.25em 0.1em');
    expect(gate).toContain('margin: -0.25em -0.1em');
  });

  it('spares .flat-ink and anything on dark paper', () => {
    expect(gate).toContain(':not(.flat-ink, .on-dark *)');
  });

  it('gives children a readable colour and selection its own', () => {
    expect(gate).toMatch(/> \*\s*{[^}]*color: var\(--color-heading\)/);
    expect(gate).toMatch(/::selection\s*{[^}]*-webkit-text-fill-color: var\(--paper-cream\)/);
  });

  it('never blurs or animates a heading', () => {
    expect(gate).not.toMatch(/text-shadow|filter:|animation|transition|feTurbulence/);
  });

  it('declares its tokens', () => {
    expect(tokens).toContain("--tex-marker: url('/textures/marker-1024.webp')");
    expect(tokens).toContain('--marker-size: 8em');
    expect(tokens).toContain('--heading-rgb: 18 48 74');
    expect(tokens).toContain('--marker-veil-md: 0.2');
    expect(tokens).toContain('--marker-veil-sm: 0.5');
  });
});
