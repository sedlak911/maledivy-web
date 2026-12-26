import postcss from 'postcss';
import { describe, expect, it } from 'vitest';
import { codeOutsideCss, cssRules, lineAt, type CssRule } from './lib/css-walk';

/**
 * Components never reach inside Paper (review A5, Z5): they set --paper-pad and lay out their
 * content in a wrapper of their own in the slot. A reach is any selector that names Paper's inner
 * sheet `.m__paper`, read rule by rule (tools/lib/css-walk.ts) with nesting unfolded, `:global()`
 * or not. The materials style their own sheet; that is where `.m__paper` is defined.
 *
 * An allowance names the selector it excuses (as the walk unfolds it), once for each time it is
 * written, so an old allowance cannot take in a new reach of the same file.
 */
const OWNER = 'src/components/materials/';
const SHEET = /\.m__paper(?![\w-])/;

// Today's reaches into Paper's inner sheet as `.m__lift > .m__paper`, per file, from before the
// walk. Nothing is added here: a new component sets --paper-pad and lays out its content in its own
// wrapper in the slot.
const ALLOWED: Record<string, string[]> = {
  'src/components/DocumentEnvelope.astro': [
    '.envelope :global(.envelope__sheet > .m__lift > .m__paper)',
    '.envelope :global(.envelope__body > .m__lift > .m__paper)',
    '.envelope :global(.envelope__strip > .m__lift > .m__paper)',
  ],
  'src/components/InfoMenu.astro': [
    '.info-menu :global(.info-menu__carton > .m__lift > .m__paper)',
    '.info-menu :global(.info-menu__carton .m-paper > .m__lift > .m__paper)',
  ],
  'src/components/NoticeBar.astro': [
    '.notice-bar :global(.notice-bar__label > .m__lift > .m__paper)',
  ],
  'src/components/brand/brand.css': ['.logo--nav.m-cardboard--sheet > .m__lift > .m__paper'],
  'src/components/hero/HeroBoat.astro': [
    ":global(html[data-lighting='night']) .hero-boat :global(.hero-boat__sail > .m__lift > .m__paper)",
  ],
  'src/components/hero/HeroCloud.astro': [
    '.hero-cloud > :global(.m > .m__lift > .m__paper)',
    ":global(html[data-lighting='night']) .hero-cloud > :global(.m > .m__lift > .m__paper)",
  ],
  'src/components/hero/HeroPalm.astro': [
    '.hero-palm__trunk :global(.m-cardboard--cutout > .m__lift > :is(.m__paper, .m__edge))',
  ],
  'src/components/hero/HeroSea.astro': [
    '.hero-sea__track :global(.m-paper--cutout > .m__lift > .m__paper)',
  ],
  'src/components/hero/HeroWeather.astro': [
    '.hero-rain :global(.m-paper--cutout > .m__lift > .m__paper)',
    '.hero-snow :global(.m-paper--cutout > .m__lift > .m__paper)',
    '.hero-fall :global(.m-paper--cutout > .m__lift > .m__paper)',
    '.hero-petals :global(.m-paper--cutout > .m__lift > .m__paper)',
    '.hero-petals :global(.m-paper--cutout > .m__lift > .m__paper)',
    '.hero-fog :global(.m-paper--cutout > .m__lift > .m__paper)',
  ],
  'src/components/sections/FaqList.astro': [
    '.faq-list :global(.faq-list__ask > .m__lift > .m__paper)',
  ],
  'src/components/sections/Team.astro': ['.team :global(.team__letter > .m__lift > .m__paper)'],
  'src/pages/404.astro': [
    '.not-found :global(.not-found__base > .m__lift > .m__paper)',
    '.not-found :global(.not-found__sheet > .m__lift > .m__paper)',
  ],
  'src/theme/2027/HeroProp.astro': [
    ":global(html[data-lighting='night']) .hero-prop :global(.hero-prop__sail > .m__lift > .m__paper)",
  ],
  'src/theme/2027/Pribeh.astro': [
    '.pribeh :global(.rip__under > .m__lift > .m__paper)',
    '.pribeh :global(.pribeh__card > .m__lift > .m__paper)',
    '.pribeh :global(.pribeh__map > .m__lift > .m__paper)',
    '.pribeh :global(.rip__under > .m__lift > .m__paper)',
  ],
};

/** The reaches the old text match did not see (it knew only `.m__lift > .m__paper`), with why. */
const ALSO_ALLOWED: Record<string, { why: string; selectors: string[] }> = {
  'src/components/hardware/hardware.css': {
    why: "a pin or clip in Paper's hardware slot lies in .m__paper; `.m__paper > .hw` only outranks the sheet's own `.m__paper > *`",
    selectors: ['.m__paper > .hw'],
  },
  'src/components/hero/HeroCloud.astro': {
    why: 'a flipped cloud mirrors its sheet (scale: -1 1); Paper has no way to mirror itself',
    selectors: ['.hero-cloud--flip :global(.m__paper)'],
  },
  'src/components/hero/HeroPalm.astro': {
    why: 'the right palm mirrors its trunk and a flipped leaf its sheet, the coconuts tint theirs: Paper can neither mirror nor take a mixed colour',
    selectors: [
      '.hero-palm--right .hero-palm__trunk :global(:is(.m__paper, .m__edge))',
      '.hero-palm__coconut :global(.m__paper)',
      '.hero-leaf--flip :global(.m__paper)',
    ],
  },
  'src/components/sections/Years.astro': {
    why: 'on a printed sheet a pennant is its words: the cloth is a mask, and Safari prints a mask as a black shape (ADR 0052)',
    selectors: ['.years :global(.years__pennant > .m__lift > .m__paper)'],
  },
  'src/styles/print.css': {
    why: 'what a note is on a printed sheet, a frame round its words, whatever component it is in (ADR 0052)',
    selectors: ['.m-paper--sheet > .m__lift > .m__paper'],
  },
  'src/lab/lab.css': {
    why: 'prototypes of the lab, out of the production build (was skipped as a folder)',
    selectors: [
      '.lab__dark > .m__lift > .m__paper',
      '.lab-collage .rip__under > .m__lift > .m__paper',
      '.lab-collage__card > .m__lift > .m__paper',
      '.lab-collage .rip__under > .m__lift > .m__paper',
      '.lab-collage__card > .m__lift > .m__paper',
      '.lab-hardware__notice > .m__lift > .m__paper',
      '.lab-hardware__sheet > .m__lift > .m__paper',
      '.lab-brand__strip > .m__lift > .m__paper',
      '.lab-brand__hero > .m__lift > .m__paper',
      '.lab-brand__master > .m__lift > .m__paper',
      '.lab-brand__type > .m__lift > .m__paper',
    ],
  },
  'src/lab/motion.css': {
    why: 'a prototype of the lab, out of the production build (was skipped as a folder)',
    selectors: ['.lab-motion__sheet > .m__lift > .m__paper'],
  },
};

interface Reach {
  file: string;
  line: number;
  selector: string;
}

const show = ({ file, line, selector }: Reach) => `${file}:${line} ${selector}`;

/** every selector outside the materials that names `.m__paper` */
function reaches(rules: CssRule[]): Reach[] {
  return rules
    .filter((r) => !r.file.startsWith(OWNER))
    .flatMap((r) =>
      postcss.list
        .comma(r.selector)
        .filter((one) => SHEET.test(one))
        .map((selector) => ({ file: r.file, line: r.line, selector })),
    );
}

/** CSS that no parser reads as CSS, in a string of an .astro file: the old text match stays on it */
function textReaches(sources: { file: string; text: string }[]): Reach[] {
  return sources.flatMap(({ file, text }) =>
    [...text.matchAll(/\.m__lift\s*>\s*(:global\(|:is\()?\.m__paper/g)].map((m) => ({
      file,
      line: lineAt(text, m.index),
      selector: `${m[0]} (in a string)`,
    })),
  );
}

/** the reaches no allowance excuses: each allowed selector excuses one reach of its file */
function unexcused(found: Reach[]): string[] {
  const left = new Map<string, string[]>();
  const pool = (file: string) => {
    if (!left.has(file)) {
      left.set(file, [...(ALLOWED[file] ?? []), ...(ALSO_ALLOWED[file]?.selectors ?? [])]);
    }
    return left.get(file)!;
  };
  return found
    .filter(({ file, selector }) => {
      const allowed = pool(file);
      const at = allowed.indexOf(selector);
      if (at >= 0) allowed.splice(at, 1);
      return at < 0;
    })
    .map(show);
}

/** allowances no reach uses any more: a fixed reach must leave the list, or it excuses its return */
function unusedAllowances(found: Reach[]): string[] {
  const files = new Set([...Object.keys(ALLOWED), ...Object.keys(ALSO_ALLOWED)]);
  return [...files].flatMap((file) => {
    const left = [...(ALLOWED[file] ?? []), ...(ALSO_ALLOWED[file]?.selectors ?? [])];
    for (const { selector } of found.filter((r) => r.file === file)) {
      const at = left.indexOf(selector);
      if (at >= 0) left.splice(at, 1);
    }
    return left.map((selector) => `${file}: allowance for ${selector} is unused, drop it`);
  });
}

describe('paper padding', () => {
  const found = () => [...reaches(cssRules()), ...textReaches(codeOutsideCss())];

  it('no component reaches inside Paper', () => {
    expect(found().length).toBeGreaterThan(0);
    expect(
      unexcused(found()),
      'reach into .m__paper; use --paper-pad and an inner wrapper',
    ).toEqual([]);
  });

  it('every reach the walk added has a reason', () => {
    for (const [file, { why }] of Object.entries(ALSO_ALLOWED)) {
      expect(why.length, file).toBeGreaterThan(20);
    }
  });

  it('an allowance excuses its own selector, not a new reach in the same file', () => {
    const today = found();
    const gone = today.findIndex((r) => r.file === 'src/components/sections/Team.astro');
    expect(gone).toBeGreaterThanOrEqual(0);
    // one old reach of Team.astro is fixed and a new one written: the count stays, the reach is caught
    const fresh = { file: today[gone].file, line: 1, selector: '.team :global(.m__paper)' };
    expect(unexcused([...today.filter((_, i) => i !== gone), fresh])).toEqual([show(fresh)]);
  });

  it('every allowance still excuses a reach: a fixed one is dropped from the list', () => {
    expect(unusedAllowances(found()), 'allowance for a reach that is gone: drop it').toEqual([]);
  });

  it('an allowance whose reach is fixed shows as unused', () => {
    const today = found();
    const gone = today.findIndex((r) => r.file === 'src/components/sections/Team.astro');
    expect(gone).toBeGreaterThanOrEqual(0);
    expect(unusedAllowances(today.filter((_, i) => i !== gone))).toEqual([
      `${today[gone].file}: allowance for ${today[gone].selector} is unused, drop it`,
    ]);
  });

  it('a bare :global(.m__paper) and any selector naming the sheet is a reach', () => {
    const fixture = 'tools/lib/__fixtures__/paper-reach.astro';
    const inFixture = reaches(cssRules([fixture]));
    expect(inFixture.map((r) => show(r).replace(`${fixture}:`, ''))).toEqual([
      '12 .card :global(.m__paper)',
      '16 .card > :global(.m > .m__lift > .m__paper)',
      '20 .card :global(.m__lift > .m__paper)',
      '24 .card:has(:global(.m__paper))',
      '29 .card :global(.m__paper)',
      '32 .card :global(.m__paper) > p',
    ]);
    expect(unexcused(inFixture)).toHaveLength(6);
  });
});
