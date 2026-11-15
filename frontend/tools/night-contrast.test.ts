import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseCss } from './lib/css-walk';
import { contrastRatio, relativeLuminance } from './lib/contrast';

const yaml = readFileSync(new URL('../../DESIGN.md', import.meta.url), 'utf8');
const color = (name: string) => {
  const match = yaml.match(new RegExp(`^  ${name}: "(#[0-9A-Fa-f]{6})"`, 'm'));
  if (!match) throw new Error(`no colour ${name} in DESIGN.md`);
  return match[1]!;
};
const css = readFileSync(new URL('../src/styles/tokens.css', import.meta.url), 'utf8');

/** every paper that carries words at night, and the words on it (DESIGN.md § Osvětlení) */
const WORDS = ['night-ink', 'night-ink-soft', 'night-ink-navy'];
const PAPERS = ['night-paper-cream', 'night-paper-parchment'];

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

  // a caption is written on the print's own coated paper, which stays light in the moonlight
  it('the caption on the chin of a print reads by day and at night', () => {
    expect(contrastRatio(color('ink-on-gloss'), color('paper-gloss'))).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(color('night-ink-on-gloss'), color('night-paper-gloss')),
    ).toBeGreaterThanOrEqual(4.5);
  });

  it('the ink on a print switches to its night at night', () => {
    expect(css).toContain('--ink-on-gloss: var(--color-night-ink-on-gloss)');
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

/** the four tones of the notes on the big sheet (ADR 0017) */
const NOTES = ['note-yellow', 'note-sky', 'note-white', 'note-brown'];

describe('the notes (ADR 0017)', () => {
  for (const note of NOTES) {
    for (const [word, night] of [
      ['ink', 'night-ink'],
      ['ink-soft', 'night-ink-soft'],
      ['ink-navy', 'night-ink-navy'],
    ] as const) {
      it(`every note reads by day: ${word} on paper-${note}`, () => {
        expect(contrastRatio(color(word), color(`paper-${note}`))).toBeGreaterThanOrEqual(4.5);
      });
      it(`every note reads at night: ${night} on night-paper-${note}`, () => {
        expect(contrastRatio(color(night), color(`night-paper-${note}`))).toBeGreaterThanOrEqual(
          4.5,
        );
      });
    }

    it(`every note stands off the sheet: ${note}`, () => {
      // the white note is told from the cream sheet by shadow and tape by day, not by colour
      const byDay = note === 'note-white' ? 1.05 : 1.15;
      expect(contrastRatio(color(`paper-${note}`), color('paper-cream'))).toBeGreaterThanOrEqual(
        byDay,
      );
      expect(
        contrastRatio(color(`night-paper-${note}`), color('night-paper-cream')),
      ).toBeGreaterThanOrEqual(1.15);
    });

    it(`${note} switches to its night at night`, () => {
      expect(css).toContain(`--paper-${note}: var(--color-night-paper-${note})`);
    });
  }

  it("the note yellow is plainly not the button's", () => {
    const gap =
      relativeLuminance(color('paper-note-yellow')) - relativeLuminance(color('paper-sun'));
    expect(Math.abs(gap)).toBeGreaterThanOrEqual(0.15);
  });
});

describe('the album at night', () => {
  const materialsCss = readFileSync(
    new URL('../src/components/materials/materials.css', import.meta.url),
    'utf8',
  );

  for (const word of ['night-ink', 'night-ink-navy']) {
    it(`${word} on night-paper-sand reads at 4.5 : 1 and more`, () => {
      expect(contrastRatio(color(word), color('night-paper-sand'))).toBeGreaterThanOrEqual(4.5);
    });
  }

  it('the caption under a classic print reads on the sand of the album at night', () => {
    const caption = parseCss(materialsCss, 'materials.css').declarations.find(
      (d) =>
        d.prop === 'color' &&
        /html\[data-lighting='night'\].*\.m-instax--classic > \.m__caption/.test(d.selector),
    );
    expect(caption?.value).toBe('var(--color-text)');
  });
});
