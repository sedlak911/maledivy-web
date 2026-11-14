import postcss from 'postcss';
import { describe, expect, it } from 'vitest';
import { codeOutsideCss, cssRules, lineAt, type CssRule } from './lib/css-walk';

/**
 * Components never reach inside Paper (review A5, Z5): they set --paper-pad and lay out their
 * content in a wrapper of their own in the slot. A reach is any selector that names Paper's inner
 * sheet `.m__paper`, read rule by rule (tools/lib/css-walk.ts) with nesting unfolded, `:global()`
 * or not. The materials style their own sheet; that is where `.m__paper` is defined.
 */
const OWNER = 'src/components/materials/';
const SHEET = /\.m__paper(?![\w-])/;

// Today's reaches into Paper's inner sheet as `.m__lift > .m__paper`, per file, from before the
// walk. Nothing is added here: a new component sets --paper-pad and lays out its content in its own
// wrapper in the slot.
const ALLOWED: Record<string, number> = {
  'src/components/DocumentEnvelope.astro': 3,
  'src/components/InfoMenu.astro': 2,
  'src/components/NoticeBar.astro': 1,
  'src/components/brand/brand.css': 1,
  'src/components/hero/HeroBoat.astro': 1,
  'src/components/hero/HeroCloud.astro': 2,
  'src/components/hero/HeroPalm.astro': 1,
  'src/components/hero/HeroSea.astro': 1,
  'src/components/hero/HeroWeather.astro': 6,
  'src/components/sections/DayTimeline.astro': 1,
  'src/components/sections/FaqList.astro': 1,
  'src/components/sections/ParentsInfo.astro': 2,
  'src/components/sections/Team.astro': 1,
  'src/components/sections/TeamCard.astro': 2,
  'src/pages/404.astro': 2,
  'src/pages/kontakty/index.astro': 1,
  'src/theme/2027/HeroProp.astro': 1,
  'src/theme/2027/Pribeh.astro': 4,
};

/** The reaches the old text match did not see (it knew only `.m__lift > .m__paper`), with why. */
const ALSO_ALLOWED: Record<string, { reaches: number; why: string }> = {
  'src/components/hardware/hardware.css': {
    reaches: 1,
    why: "a pin or clip in Paper's hardware slot lies in .m__paper; `.m__paper > .hw` only outranks the sheet's own `.m__paper > *`",
  },
  'src/components/hero/HeroCloud.astro': {
    reaches: 1,
    why: 'a flipped cloud mirrors its sheet (scale: -1 1); Paper has no way to mirror itself',
  },
  'src/components/hero/HeroPalm.astro': {
    reaches: 3,
    why: 'the right palm mirrors its trunk and a flipped leaf its sheet, the coconuts tint theirs: Paper can neither mirror nor take a mixed colour',
  },
  'src/components/sections/ParentsInfo.astro': {
    reaches: 2,
    why: 'the info cards pad their sheet from outside, at two widths; to move to --paper-pad (ruling)',
  },
  'src/lab/lab.css': {
    reaches: 11,
    why: 'prototypes of the lab, out of the production build (was skipped as a folder)',
  },
  'src/lab/motion.css': {
    reaches: 1,
    why: 'a prototype of the lab, out of the production build (was skipped as a folder)',
  },
};

const allowed = (file: string) => (ALLOWED[file] ?? 0) + (ALSO_ALLOWED[file]?.reaches ?? 0);

/** every selector outside the materials that names `.m__paper`, as `file:line selector` */
function reaches(rules: CssRule[]): string[] {
  return rules
    .filter((r) => !r.file.startsWith(OWNER))
    .flatMap((r) =>
      postcss.list
        .comma(r.selector)
        .filter((one) => SHEET.test(one))
        .map((one) => `${r.file}:${r.line} ${one}`),
    );
}

/** CSS that no parser reads as CSS, in a string of an .astro file: the old text match stays on it */
function textReaches(sources: { file: string; text: string }[]): string[] {
  return sources.flatMap(({ file, text }) =>
    [...text.matchAll(/\.m__lift\s*>\s*(:global\(|:is\()?\.m__paper/g)].map(
      (m) => `${file}:${lineAt(text, m.index)} ${m[0]} (in a string)`,
    ),
  );
}

/** the reaches of the files that have more than their allowance */
function over(found: string[]): string[] {
  const fileOf = (f: string) => f.slice(0, f.indexOf(':'));
  const count = (file: string) => found.filter((f) => fileOf(f) === file).length;
  return found.filter((f) => count(fileOf(f)) > allowed(fileOf(f)));
}

describe('paper padding', () => {
  it('no component reaches inside Paper', () => {
    const found = [...reaches(cssRules()), ...textReaches(codeOutsideCss())];
    expect(found.length).toBeGreaterThan(0);
    expect(over(found), 'reach into .m__paper; use --paper-pad and an inner wrapper').toEqual([]);
  });

  it('every reach the walk added has a reason', () => {
    for (const [file, { why }] of Object.entries(ALSO_ALLOWED)) {
      expect(why.length, file).toBeGreaterThan(20);
    }
  });

  it('a bare :global(.m__paper) and any selector naming the sheet is a reach', () => {
    const fixture = 'tools/lib/__fixtures__/paper-reach.astro';
    expect(reaches(cssRules([fixture])).map((f) => f.replace(`${fixture}:`, ''))).toEqual([
      '12 .card :global(.m__paper)',
      '16 .card > :global(.m > .m__lift > .m__paper)',
      '20 .card :global(.m__lift > .m__paper)',
      '24 .card:has(:global(.m__paper))',
      '29 .card :global(.m__paper)',
      '32 .card :global(.m__paper) > p',
    ]);
    expect(over(reaches(cssRules([fixture])))).toHaveLength(6);
  });
});
