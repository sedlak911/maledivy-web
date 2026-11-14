import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { codeOutsideCss, cssDeclarations, cssRules, lineAt, nest, parseCss } from './css-walk';

const TWO_STYLES = 'tools/lib/__fixtures__/two-styles.astro';
const decls = () => cssDeclarations([TWO_STYLES]);
const at = (prop: string) => decls().filter((d) => d.prop === prop);

describe('the CSS walk (review G4)', () => {
  it('finds declarations in every style block of an .astro file with their source lines', () => {
    expect(at('padding')).toEqual([
      {
        file: TWO_STYLES,
        line: 13,
        prop: 'padding',
        value: 'var(--space-m)',
        selector: '.card',
        atRules: ['@layer components'],
      },
    ]);
    expect(cssRules([TWO_STYLES]).find((r) => r.selector === '.card')?.line).toBe(12);
    // the second block, and the style attribute of the template with its own line
    expect(at('color').map((d) => [d.line, d.value, d.selector])).toEqual([
      [6, 'var(--ink-navy)', ''],
      [36, 'var(--color-heading)', ':is(.card--loud, .card--quiet) .card__title'],
    ]);
    expect(at('--card-shift')).toMatchObject([{ line: 6, value: '1px', atRules: [] }]);
  });

  it('unfolds nested selectors', () => {
    const where = (prop: string) => at(prop).map((d) => [d.selector, d.atRules]);
    expect(where('margin')).toEqual([['.card > p', ['@layer components']]]);
    expect(where('rotate')).toEqual([
      ['.note .card', ['@layer components']],
      // a keyframe keeps its own selector
      ['from', ['@keyframes card-sway']],
    ]);
    expect(where('translate')).toEqual([
      ['.card:hover', ['@layer components', '@media (hover: hover)']],
    ]);
    expect(nest('.a, .b', '&:hover, .c &')).toBe(':is(.a, .b):hover, .c :is(.a, .b)');
    expect(nest('.a', '> .b')).toBe('.a > .b');
  });

  it('reports is:global blocks too', () => {
    const global = decls().filter((d) => d.line > 32);
    expect(global.map((d) => `${d.line} ${d.prop}`)).toEqual(['36 color', '42 rotate']);
  });

  it('reads a stylesheet with whitespace and comments squashed out of values and selectors', () => {
    const { declarations, rules } = parseCss(
      `.a:not(\n  .b,\n  .c *\n) {\n  transition:\n    translate 1s /* moves */,\n    opacity ( 1s );\n}\n`,
      'x.css',
    );
    expect(rules).toEqual([{ file: 'x.css', line: 1, selector: '.a:not(.b, .c *)', atRules: [] }]);
    expect(declarations.map((d) => [d.line, d.value])).toEqual([[5, 'translate 1s, opacity (1s)']]);
  });

  it('leaves the rest of an .astro file for what CSS hides in strings, lines kept', () => {
    const [outside] = codeOutsideCss([TWO_STYLES]);
    expect(outside.file).toBe(TWO_STYLES);
    expect(outside.text.length).toBe(
      readFileSync(resolve(import.meta.dirname, '../..', TWO_STYLES), 'utf8').length,
    );
    const tilt = outside.text.indexOf('--card-tilt: 2deg');
    expect(lineAt(outside.text, tilt)).toBe(3);
    expect(outside.text).not.toContain('var(--ink-navy)');
    expect(outside.text).not.toContain('padding');
  });

  it('walks the whole site by default', () => {
    const files = new Set(cssDeclarations().map((d) => d.file));
    expect(files).toContain('src/styles/base.css');
    expect(files).toContain('src/components/Faq.astro');
    expect(files).toContain('src/styles/tokens.generated.css');
    expect([...files].every((f) => f.startsWith('src/'))).toBe(true);
  });
});
