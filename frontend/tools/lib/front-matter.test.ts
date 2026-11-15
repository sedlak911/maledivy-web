import { describe, expect, it } from 'vitest';
import { frontMatter } from './front-matter';

describe('frontMatter', () => {
  it('reads quoted values with a colon and an apostrophe, and the body', () => {
    expect(
      frontMatter("---\ntitulek: 'Tábor: den ''D'''\ndatum: '2026-04-01'\n---\nText.\n"),
    ).toEqual({
      data: { titulek: "Tábor: den 'D'", datum: '2026-04-01' },
      body: 'Text.\n',
    });
    expect(() => frontMatter('Text.')).toThrow('no front matter');
  });
});
