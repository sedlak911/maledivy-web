import { describe, expect, it } from 'vitest';
import { excerpt, rssXml } from './rss';

describe('rssXml', () => {
  const xml = rssXml(
    { title: 'Tábor & spol.', link: 'https://example.com/', description: 'a < b' },
    [
      {
        title: 'Hry > učení & <b>',
        link: 'https://example.com/clanky/a/',
        date: '2026-09-01',
        description: 'Tom & Jerry',
      },
    ],
  );

  it('escapes what would break the XML in titles and descriptions', () => {
    expect(xml).toContain('<title>Tábor &amp; spol.</title>');
    expect(xml).toContain('<description>a &lt; b</description>');
    expect(xml).toContain('<title>Hry &gt; učení &amp; &lt;b&gt;</title>');
    expect(xml).toContain('<description>Tom &amp; Jerry</description>');
  });

  it('gives each item a link, a stable id and a date in the mail format', () => {
    expect(xml).toContain('<link>https://example.com/clanky/a/</link>');
    expect(xml).toContain('<guid>https://example.com/clanky/a/</guid>');
    expect(xml).toContain('<pubDate>Tue, 01 Sep 2026 12:00:00 GMT</pubDate>');
  });

  it('is an RSS 2.0 document', () => {
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('<rss version="2.0">');
  });
});

describe('excerpt', () => {
  it('turns markdown into plain words', () => {
    expect(excerpt('Ahoj **táborníci**!\n\nPřijeďte na [výlet](/x/).')).toBe(
      'Ahoj táborníci! Přijeďte na výlet.',
    );
  });

  it('cuts at a word and says so', () => {
    const cut = excerpt('slovo '.repeat(100), 30);
    expect(cut.length).toBeLessThanOrEqual(30);
    expect(cut.endsWith('slovo…')).toBe(true);
  });

  it('a cut text keeps its ellipsis within the length (plan 6B: no description over 160)', () => {
    // a word ending right at the length left the ellipsis one letter over it
    const text = `${'a'.repeat(150)} ${'b'.repeat(9)} ${'c'.repeat(20)}`;
    expect(excerpt(text)).toBe(`${'a'.repeat(150)}…`);
    // a first word longer than the length is cut inside it
    expect(excerpt('a'.repeat(200))).toBe(`${'a'.repeat(159)}…`);
    expect(excerpt('a'.repeat(160))).toBe('a'.repeat(160));
  });

  it('counts letters as a reader does: an emoji is one', () => {
    const text = `${'🌴'.repeat(10)} ${'a'.repeat(140)}`;
    expect(excerpt(text)).toBe(text);
    expect(excerpt(`${'🌴'.repeat(10)} ${'a'.repeat(160)}`)).toBe(`${'🌴'.repeat(10)}…`);
  });
});
