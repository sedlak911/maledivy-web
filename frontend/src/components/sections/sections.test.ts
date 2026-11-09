import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import Hero from '../Hero.astro';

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
