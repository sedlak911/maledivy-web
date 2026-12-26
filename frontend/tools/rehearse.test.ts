import { describe, expect, it } from 'vitest';
import { frontMatter } from './lib/front-matter';
import { fileURLToPath } from 'node:url';
import {
  type Content,
  misread,
  readContent,
  READINGS,
  REHEARSALS,
  type State,
  wordsOf,
} from './rehearse';
import {
  documentSchema,
  eventSchema,
  eventStates,
  faqSchema,
  landingSchema,
  privacySchema,
  siteSchema,
} from '../src/lib/schemas';

const root = fileURLToPath(new URL('..', import.meta.url));
const states = Object.keys(REHEARSALS) as State[];
const play = (state: State): Content => REHEARSALS[state](readContent(root));

/** the paths of everything still marked as a draft */
function drafts(value: unknown, path = ''): string[] {
  if (typeof value !== 'object' || value === null) return [];
  return Object.entries(value).flatMap(([key, v]) =>
    key === 'draft' && v === true ? [path] : drafts(v, `${path}/${key}`),
  );
}

describe('the rehearsal of the camp year (make rehearse)', () => {
  it('every state a camp can be in is played, always with its date', () => {
    const played = states.map((state) => play(state).camp.stav);
    expect([...new Set(played)].sort()).toEqual([...eventStates.options].sort());
    for (const state of states) expect(play(state).camp.od, state).toBeDefined();
  });

  it.each(states)('%s is content the owner could write', (state) => {
    const { camp, site, documents, landing, faq, privacy } = play(state);
    eventSchema.parse(camp);
    siteSchema.parse(site.main);
    landingSchema.parse(landing.main);
    privacySchema.parse(frontMatter(privacy).data);
    for (const doc of Object.values(documents)) documentSchema.parse(doc);
    for (const question of Object.values(faq)) faqSchema.parse(question);
  });

  it('confirmed: nothing waits for the owner but the made-up photos', () => {
    const { landing, faq, privacy } = play('confirmed');
    // the places in the text are filled in, its links and comments are left alone
    expect(privacy.replace(/^\[\/\/\]:.*(?:\n(?!\n).*)*/gm, '')).not.toMatch(/\[[^\]\n]+\](?!\()/);
    expect(privacy).toContain('[uoou.gov.cz](https://uoou.gov.cz/)');
    expect(drafts(faq)).toEqual([]);
    expect(frontMatter(privacy).data.draft).toBeUndefined();
    for (const path of drafts(landing)) expect(path).toMatch(/^\/main\/momentky\//);
  });

  it('the theme of the year is out only in the rehearsals of that day and of the days after', () => {
    expect(states.filter((state) => play(state).themeShown)).toEqual(['over-theme', 'theme']);
  });

  it('every state says what a visitor has to read, in words the site has', () => {
    for (const state of states) {
      const readings = READINGS[state](play(state).camp);
      expect(readings.length, state).toBeGreaterThan(0);
      for (const { on, says = [], silent = [] } of readings) {
        expect(on, state).toMatch(/^\/(?:.*\/)?$/);
        expect([...says, ...silent].length, state).toBeGreaterThan(0);
        for (const text of [...says, ...silent]) expect(text, state).not.toMatch(/^\s*$|\{\w+\}/);
      }
    }
  });

  it('reads the words of a page, not its code, and names what is wrong', () => {
    const page =
      '<p title="Zapsat">V\u00a0Borači, e-\u2060mail</p><script>"Přihlásit dítě"</script><p>Konec</p>';
    expect(wordsOf(page).trim()).toBe('V Borači, e-mail Konec');
    const read = () => page;
    expect(misread([{ on: '/', says: ['V Borači'], silent: ['Přihlásit dítě'] }], read)).toEqual(
      [],
    );
    expect(misread([{ on: '/', says: ['Zapsat'], silent: ['Konec'] }], read)).toEqual([
      '/ does not say "Zapsat"',
      '/ still says "Konec"',
    ]);
  });

  it('a rehearsal changes a copy of the content, not what it was given', () => {
    const given = readContent(root);
    for (const state of states) REHEARSALS[state](given);
    expect(given).toEqual(readContent(root));
  });
});
