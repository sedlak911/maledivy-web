import { describe, expect, it } from 'vitest';
import { nbspHtml, nbspText } from './nbsp';

const NB = '\u00a0';

describe('nbspText (Czech typography)', () => {
  it('binds one-letter prepositions and conjunctions to the next word', () => {
    expect(nbspText('Stránka v lese a u moře')).toBe(`Stránka v${NB}lese a${NB}u${NB}moře`);
    expect(nbspText('K tomu i s ním, o něm')).toBe(`K${NB}tomu i${NB}s${NB}ním, o${NB}něm`);
    expect(nbspText('Zpět na úvod')).toBe('Zpět na úvod'); // two letters: free to break
  });

  it('binds a number to its unit and groups of thousands', () => {
    expect(nbspText('7 dní, 12 let, 3 200 Kč, 15 %')).toBe(
      `7${NB}dní, 12${NB}let, 3${NB}200${NB}Kč, 15${NB}%`,
    );
    // the size of a file and of a picture, as the downloads say them
    expect(nbspText('1080 × 1080 px, 1,1 MB nebo 48 kB')).toBe(
      `1080 × 1080${NB}px, 1,1${NB}MB nebo 48${NB}kB`,
    );
    expect(nbspText('5 kBovek')).toBe('5 kBovek');
  });

  it('binds a year or a number to the word that announces it (roku 2026, str. 12)', () => {
    expect(nbspText('fotky z roku 2026')).toBe(`fotky z${NB}roku${NB}2026`);
    expect(nbspText('viz str. 12 a č. 4')).toBe(`viz str.${NB}12 a${NB}č.${NB}4`);
  });

  it('keeps a date in one piece', () => {
    expect(nbspText('Aktualizováno 8. 11. 2026.')).toBe('Aktualizováno 8.\u00a011.\u00a02026.');
    expect(nbspText('1.–14. 8. 2027')).toBe('1.–14.\u00a08.\u00a02027');
    expect(nbspText('Konec věty 3. Další věta')).toBe('Konec věty 3. Další věta');
  });

  it('does not take the end of a year or a number for a day', () => {
    expect(nbspText('Konec 2026. 150 dětí')).toBe('Konec 2026. 150 dětí');
  });

  it('keeps a postcode in one piece and with its town', () => {
    expect(nbspText('Nové sady 988/2, Staré Brno, 602 00 Brno')).toBe(
      'Nové sady 988/2, Staré Brno, 602\u00a000\u00a0Brno',
    );
    expect(nbspText('za 100 25 dětí')).toBe('za 100 25 dětí');
  });

  it('leaves everything else alone', () => {
    expect(nbspText('')).toBe('');
    expect(nbspText('Tady ostrov není')).toBe('Tady ostrov není');
  });
});

describe('nbspHtml', () => {
  it('touches text nodes only: never tags, attributes, scripts, styles or code', () => {
    const html =
      '<p class="a b" title="v lese">v lese</p><script>var a = 1; v = 2;</script>' +
      '<style>.x { a: v b; }</style><code>a v b</code><pre>k a</pre>';
    expect(nbspHtml(html)).toBe(
      `<p class="a b" title="v lese">v${NB}lese</p><script>var a = 1; v = 2;</script>` +
        '<style>.x { a: v b; }</style><code>a v b</code><pre>k a</pre>',
    );
  });

  it('a > inside a quoted attribute does not end the tag', () => {
    expect(nbspHtml('<div title="a > v lese">v lese</div>')).toBe(
      `<div title="a > v lese">v${NB}lese</div>`,
    );
    expect(nbspHtml("<div data-x='a > k nám'>k nám</div>")).toBe(
      `<div data-x='a > k nám'>k${NB}nám</div>`,
    );
  });

  it('holds "e-mail" together, in the text of the page alone', () => {
    const WJ = '\u2060';
    expect(nbspHtml('<p>Přijde s e-mailem.</p>')).toBe(`<p>Přijde s${NB}e-${WJ}mailem.</p>`);
    expect(nbspHtml('<title>Telefon a e-mail</title><p title="e-mail">E-mail</p>')).toBe(
      `<title>Telefon a${NB}e-mail</title><p title="e-mail">E-${WJ}mail</p>`,
    );
    expect(nbspHtml('<p>dtmaledivy@gmail.com, web-e-mail</p>')).not.toContain(WJ);
    // a name with a hyphen of its own, at the end of a line in the privacy page
    expect(nbspHtml('<p>ze služby <a href="https://open-meteo.com">Open-Meteo</a></p>')).toBe(
      `<p>ze služby <a href="https://open-meteo.com">Open-${WJ}Meteo</a></p>`,
    );
  });

  it('binds across inline markup boundaries only within one text node', () => {
    expect(nbspHtml('<p>jdu k <b>moři</b></p>')).toBe('<p>jdu k <b>moři</b></p>');
  });
});
