import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseDesignMd, resolveRef } from '../../tools/tokens-from-design';
import { tokenColors } from './token-colors';

const TOKENS = new URL('../styles/tokens.generated.css', import.meta.url);
const DESIGN = new URL('../../../DESIGN.md', import.meta.url);

describe('tokenColors', () => {
  const colors = tokenColors(readFileSync(TOKENS, 'utf8'));

  it('reads the day colours of tokens.generated.css', () => {
    expect(colors['paper-cream']).toBe('#FBF3E0');
    expect(colors.ink).toBe('#2B1D14');
    expect(colors['color-night-paper-sand']).toBe('#57534A');
  });

  it('has every paper and the ink of DESIGN.md, with the same hex', () => {
    // a test may read DESIGN.md; the build may not (Z103)
    const design = parseDesignMd(readFileSync(DESIGN, 'utf8'));
    const names = Object.keys(design.colors).filter((n) => n === 'ink' || n.startsWith('paper-'));
    expect(names.length).toBeGreaterThan(10);
    for (const name of names)
      expect(colors[name], name).toBe(resolveRef(design, design.colors[name]));
  });

  it('keeps the value as written and ignores what is not a hex', () => {
    expect(tokenColors(':root {\n --a: #aBc123;\n --b: 1rem;\n}\n:root { --c: #000000; }')).toEqual(
      {
        a: '#aBc123',
      },
    );
  });
});
