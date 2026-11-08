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

  it('binds across inline markup boundaries only within one text node', () => {
    expect(nbspHtml('<p>jdu k <b>moři</b></p>')).toBe('<p>jdu k <b>moři</b></p>');
  });
});
