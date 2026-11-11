import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(import.meta.dirname, '..');
const SRC = join(ROOT, 'src');
const REACH = /\.m__lift\s*>\s*(:global\(|:is\()?\.m__paper/g;

// Today's reaches into Paper's inner sheet, per file. Nothing is added here:
// a new component sets --paper-pad and lays out its content in its own wrapper in the slot.
// Hero.astro is fixed in plan 3C, which opens the hero.
const ALLOWED: Record<string, number> = {
  'src/components/DocumentEnvelope.astro': 3,
  'src/components/Hero.astro': 4,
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

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

function reaches(): Record<string, number> {
  const found: Record<string, number> = {};
  for (const file of walk(SRC)) {
    const rel = relative(ROOT, file).split(sep).join('/');
    if (!/\.(astro|css)$/.test(rel)) continue;
    if (rel.startsWith('src/components/materials/') || rel.startsWith('src/lab/')) continue;
    const count = (readFileSync(file, 'utf8').match(REACH) ?? []).length;
    if (count > 0) found[rel] = count;
  }
  return found;
}

describe('paper padding', () => {
  it('no component reaches inside Paper', () => {
    const found = reaches();
    const over = Object.entries(found).filter(([file, n]) => n > (ALLOWED[file] ?? 0));
    expect(over, 'reach into .m__lift > .m__paper; use --paper-pad and an inner wrapper').toEqual(
      [],
    );
  });
});
