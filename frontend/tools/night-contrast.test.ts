import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contrastRatio } from './lib/contrast';

const yaml = readFileSync(new URL('../../DESIGN.md', import.meta.url), 'utf8');
const color = (name: string) => {
  const match = yaml.match(new RegExp(`^  ${name}: "(#[0-9A-Fa-f]{6})"`, 'm'));
  if (!match) throw new Error(`no colour ${name} in DESIGN.md`);
  return match[1]!;
};
const css = readFileSync(new URL('../src/styles/tokens.css', import.meta.url), 'utf8');

/** every paper that carries words at night, and the words on it (DESIGN.md § Osvětlení) */
const WORDS = ['night-ink', 'night-ink-soft', 'night-ink-navy'];
const PAPERS = ['night-paper-cream', 'night-paper-parchment', 'night-paper-table'];

describe('words at night', () => {
  for (const paper of PAPERS) {
    for (const word of WORDS) {
      it(`${word} on ${paper} reads at 4.5 : 1 and more`, () => {
        expect(contrastRatio(color(word), color(paper))).toBeGreaterThanOrEqual(4.5);
      });
    }
  }

  it('the dark words on the yellow button stay', () => {
    expect(contrastRatio(color('ink-on-cta'), color('night-paper-sun'))).toBeGreaterThanOrEqual(
      4.5,
    );
  });

  for (const paper of ['night-paper-deep', 'night-paper-wine', 'night-paper-coral-text']) {
    it(`the light words on ${paper} read`, () => {
      expect(contrastRatio(color('night-on-dark'), color(paper))).toBeGreaterThanOrEqual(4.5);
    });
  }

  it('the focus ring shows on the sheet', () => {
    expect(
      contrastRatio(color('night-paper-sun'), color('night-paper-cream')),
    ).toBeGreaterThanOrEqual(3);
  });

  it('every paper of the day has a night', () => {
    const papers = [...yaml.matchAll(/^ {2}paper-([a-z-]+): "#/gm)].map((match) => match[1]!);
    for (const paper of papers) {
      if (['moon', 'logo', 'dawn', 'dusk'].includes(paper)) continue;
      expect(css, paper).toContain(`--paper-${paper}: var(--color-night-paper-${paper})`);
    }
  });
});
