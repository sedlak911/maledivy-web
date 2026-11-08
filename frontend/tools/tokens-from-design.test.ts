import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { contrastRatio } from './lib/contrast';
import {
  ContrastError,
  parseDesignMd,
  REQUIRED_CONTRAST_PAIRS,
  renderCss,
  resolveRef,
} from './tokens-from-design';

const designMd = readFileSync(resolve(__dirname, '../../DESIGN.md'), 'utf8');

describe('parseDesignMd', () => {
  const tokens = parseDesignMd(designMd);

  it('reads colours from the front matter', () => {
    expect(tokens.colors['paper-cream']).toBe('#FBF3E0');
    expect(tokens.colors['text']).toBe('{colors.ink}');
  });

  it('reads typography, rounded and spacing', () => {
    expect(tokens.typography['body'].fontFamily).toBe('Nunito');
    expect(tokens.rounded['soft']).toBe('3px');
    expect(tokens.spacing['m']).toBe('24px');
  });

  it('reads the fluid font-size table from the Typography section', () => {
    expect(tokens.fluid['display-hero']).toBe('clamp(3.5rem, 2.4rem + 5.2vw, 7.5rem)');
    expect(tokens.fluid['body']).toBe('clamp(1.0625rem, 1rem + 0.3vw, 1.1875rem)');
    expect(tokens.fluid['theme-word']).toBe('clamp(3rem, 2.2rem + 3.6vw, 5.5rem)');
  });
});

describe('resolveRef', () => {
  const tokens = parseDesignMd(designMd);

  it('follows references to a concrete value', () => {
    expect(resolveRef(tokens, '{colors.text}')).toBe('#2B1D14');
  });

  it('returns literals unchanged', () => {
    expect(resolveRef(tokens, '#123456')).toBe('#123456');
  });
});

describe('renderCss', () => {
  const css = renderCss(parseDesignMd(designMd));

  it('emits primitive colours and semantic references', () => {
    expect(css).toContain('--paper-cream: #FBF3E0;');
    expect(css).toContain('--color-text: var(--ink);');
    expect(css).toContain('--color-on-dark: var(--paper-cream);');
  });

  it('emits font roles, fluid sizes, rounded and spacing', () => {
    expect(css).toContain('--font-body: "Nunito"');
    expect(css).toContain('--display-hero: clamp(3.5rem, 2.4rem + 5.2vw, 7.5rem);');
    expect(css).toContain('--text-body: clamp(1.0625rem, 1rem + 0.3vw, 1.1875rem);');
    expect(css).toContain('--rounded-soft: 3px;');
    expect(css).toContain('--space-m: 24px;');
  });

  it('wraps everything in @layer tokens with a generated header', () => {
    expect(css.startsWith('/* generated from DESIGN.md')).toBe(true);
    expect(css).toContain('@layer tokens {');
  });

  it('throws ContrastError when a required text/paper pair drops below 7:1', () => {
    const tokens = parseDesignMd(designMd);
    tokens.colors['ink'] = '#999999';
    expect(() => renderCss(tokens)).toThrow(ContrastError);
  });
});

describe('renderCss guards against silent fallbacks', () => {
  it('throws when a typography role has no fluid clamp row', () => {
    const tokens = parseDesignMd(designMd);
    delete tokens.fluid['display-hero'];
    expect(() => renderCss(tokens)).toThrow(/fluid/);
  });

  it('throws on a dangling colour reference', () => {
    const tokens = parseDesignMd(designMd);
    tokens.colors['danger'] = '{colors.paper-coral-txt}';
    expect(() => renderCss(tokens)).toThrow(/Unresolvable/);
  });

  it('throws on a colour reference into another token group', () => {
    const tokens = parseDesignMd(designMd);
    tokens.colors['oops'] = '{typography.body}';
    expect(() => renderCss(tokens)).toThrow(/colors/);
  });
});

describe('danger text', () => {
  it('is a checked text/paper pair like every other ink', () => {
    expect(REQUIRED_CONTRAST_PAIRS).toContainEqual(['danger', 'surface']);
    expect(REQUIRED_CONTRAST_PAIRS).toContainEqual(['danger', 'surface-alt']);
  });

  it('passes the 7:1 rule in the real DESIGN.md', () => {
    const tokens = parseDesignMd(designMd);
    expect(() => renderCss(tokens)).not.toThrow();
    expect(
      contrastRatio(
        resolveRef(tokens, tokens.colors.danger),
        resolveRef(tokens, tokens.colors.surface),
      ),
    ).toBeGreaterThanOrEqual(7);
  });
});
