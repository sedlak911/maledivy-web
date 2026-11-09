import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import { documentSchema, teamSchema } from '../../lib/schemas';
import DocumentEnvelope from '../DocumentEnvelope.astro';
import DraftNote from '../DraftNote.astro';
import Hero from '../Hero.astro';
import TeamCard from './TeamCard.astro';

let container: AstroContainer;

beforeAll(async () => {
  container = await AstroContainer.create();
});

const hero = (props: Record<string, unknown>) =>
  container.renderToString(Hero, {
    props: { slogan: 'Slogan', cta: { text: 'Přihlásit dítě', href: '/x/' }, seed: 2027, ...props },
  });

describe('Hero', () => {
  it('gives the date when there is one', async () => {
    expect(await hero({ termin: '1.–14. 8. 2027' })).toContain('1.–14. 8. 2027');
  });

  it('says nothing about a date it does not know', async () => {
    expect(await hero({})).not.toContain('hero__date');
  });
});

describe('a draft says so wherever it can show (code review S4)', () => {
  const mark = /<[a-z][^>]*\sdata-draft[\s>=]/;
  const person = (draft: boolean) =>
    teamSchema.parse({ jmeno: 'Ema', funkce: 'vedouci', role: 'vedoucí', poradi: 9, draft });
  const document = (draft: boolean) =>
    documentSchema.parse({
      nazev: 'Přihláška',
      soubor: '/x.pdf',
      rocnik: 2027,
      velikost: '1 MB',
      draft,
    });

  it('the note carries the mark the production build looks for', async () => {
    expect(await container.renderToString(DraftNote)).toMatch(mark);
  });

  it('a person in draft', async () => {
    const card = (draft: boolean) =>
      container.renderToString(TeamCard, { props: { person: person(draft), tiltSign: 1 } });
    expect(await card(true)).toMatch(mark);
    expect(await card(false)).not.toMatch(mark);
  });

  it('a document in draft', async () => {
    const envelope = (draft: boolean) =>
      container.renderToString(DocumentEnvelope, { props: { documents: [document(draft)] } });
    expect(await envelope(true)).toMatch(mark);
    expect(await envelope(false)).not.toMatch(mark);
  });
});
