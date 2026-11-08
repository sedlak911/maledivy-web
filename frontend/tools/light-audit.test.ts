import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Spec § 4.2: nothing reads the light by a fixed number. Angles come from --light-angle(-local),
 * bevel offsets from --light-dx/dy, highlight colour from --light-rgb, face brightness from
 * --face-*-light. A night lighting or a lamp scope must be able to re-aim every one of them.
 */
const src = resolve(__dirname, '../src');
const files = (readdirSync(src, { recursive: true }) as string[])
  .filter((f) => /\.(css|astro)$/.test(f) && !f.includes('.generated.'))
  .map((f) => [f, stripComments(readFileSync(resolve(src, f), 'utf8'))] as const);

function stripComments(code: string): string {
  return code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/<!--[\s\S]*?-->/g, '');
}

describe('no hard-coded light (spec § 4.2 audit)', () => {
  it('walks every stylesheet and component', () => {
    const names = files.map(([f]) => f);
    expect(names).toContain('components/materials/materials.css');
    expect(names).toContain('components/PaperButton.astro');
    expect(names).toContain('styles/base.css');
    expect(names.length).toBeGreaterThan(8);
  });

  it.each(files)('%s has no fixed light angle, bevel offset or white literal', (f, css) => {
    expect(css).not.toMatch(/135deg/);
    expect(css).not.toMatch(/125deg/);
    expect(css).not.toMatch(/inset 1px 1px/);
    expect(css).not.toMatch(/to bottom right/);
    expect(css).not.toMatch(/255 255 255/);
    expect(css).not.toMatch(/translate: -0\.4px -0\.4px/);
    expect(css).not.toMatch(/brightness\(0\.(9|62)\)/);
    expect(css).not.toMatch(/rgb\(0 0 0/);
    // the light's colour is defined once, in tokens.css
    if (f !== 'styles/tokens.css') expect(css).not.toMatch(/253 252 247/);
  });
});
