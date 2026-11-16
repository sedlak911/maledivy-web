import { describe, expect, it } from 'vitest';
import cs from '../i18n/cs.json';
import camp from '../content/events/tabor-2027.json';
import {
  campDescription,
  downloadsDescription,
  downloadsTitle,
  landingDescription,
  yearDescription,
} from './descriptions';
import { fill, formatKc, formatTermin } from './format';
import { eventSchema, type EventData } from './schemas';
import { pageTitle } from './title';

/** the camp as the content has it today: no dates, and the price of the year before */
const real = eventSchema.parse(camp);
const dated: EventData = { ...real, od: '2027-07-04', do: '2027-07-17' };
const kit = 'Pro média logo, barvy a obrázky pro sociální sítě.';
/** a description as a search engine counts it, letter by letter */
const length = (text: string) => [...text].length;

describe('campDescription', () => {
  it('campDescription says the place, length and ages', () => {
    expect(campDescription(real)).toBe(
      'Letní tábor 2027, Borač u Doubravníku: 14 dní ve stanech pro děti 6–16 let. Termín upřesníme.',
    );
  });

  it('campDescription names the dates once they are set', () => {
    const text = campDescription(dated);
    expect(text).toContain(formatTermin('2027-07-04', '2027-07-17'));
    expect(text).not.toContain(cs.format.terminUpresnime);
  });

  it('campDescription names a price only of the same year', () => {
    expect(campDescription({ ...dated, cena: { castka: 5000, rok: 2026 } })).not.toContain('Kč');
    expect(campDescription({ ...dated, cena: { castka: 5000, rok: 2027 } })).toContain(
      formatKc(5000),
    );
    // a price of the year is a price even before the date is known
    expect(campDescription({ ...real, cena: { castka: 5000, rok: 2027 } })).toContain(
      formatKc(5000),
    );
  });

  it('a camp without its length is not given one', () => {
    const text = campDescription({ ...real, delkaDni: undefined });
    expect(text).not.toMatch(/undefined|NaN|\{/);
    expect(text).not.toContain('dní');
  });
});

describe('downloadsDescription', () => {
  it('downloadsDescription promises no form before the documents are out', () => {
    expect(downloadsDescription(2027, false)).toBe(
      `${fill(cs.documents.zadne, { rok: 2027 })} ${kit}`,
    );
    // documents carry no kind: a form is never named, only that the year's documents are out
    expect(downloadsDescription(2027, true)).toBe(`Dokumenty k táboru 2027 ke stažení. ${kit}`);
  });
});

describe('yearDescription', () => {
  it('a year without its camp names neither a place nor ages', () => {
    const text = yearDescription(2028);
    expect(text).toBe(
      'Tábor DT Maledivy 2028: Přihlášky připravujeme. Termín, místo a cenu zveřejníme, jakmile je budeme znát.',
    );
    expect(text).not.toContain(real.misto);
    expect(text).not.toMatch(/\d+–\d+| let\b/);
    expect(text).not.toContain('..');
  });
});

describe('the descriptions from the data', () => {
  it('every one has 70 to 160 characters', () => {
    const all = [
      campDescription(real),
      campDescription(dated),
      campDescription({ ...dated, cena: { castka: 12500, rok: 2027 } }),
      campDescription({ ...real, delkaDni: undefined }),
      downloadsDescription(2027, false),
      downloadsDescription(2027, true),
      yearDescription(2028),
    ];
    for (const text of all) {
      expect(length(text), text).toBeGreaterThanOrEqual(70);
      expect(length(text), text).toBeLessThanOrEqual(160);
    }
  });
});

describe('landingDescription', () => {
  it('the landing description takes the length and age from the camp', () => {
    expect(landingDescription(real)).toBe(
      'Dětský tábor ve stanech pro děti 6–16 let v Borači u Doubravníku. 14 dní, celotáborová hra, malý kolektiv a bez mobilů.',
    );
    const changed = landingDescription({ ...real, delkaDni: 10, vek: { od: 8, do: 12 } });
    expect(changed).toContain('8–12 let');
    expect(changed).toContain('10 dní');
    expect(changed).not.toContain('6–16');
    expect(changed).not.toContain('14 dní');
    for (const text of [landingDescription(real), changed, landingDescription(undefined)]) {
      expect(text).not.toContain('Neziskov');
      expect(text).not.toContain('Tišnov');
    }
  });

  it('keeps what the landing shows: tents, the game, a small group, no phones', () => {
    for (const text of [landingDescription(real), landingDescription(undefined)]) {
      for (const word of ['stanech', 'celotáborová hra', 'malý kolektiv', 'bez mobilů']) {
        expect(text.toLowerCase()).toContain(word);
      }
    }
  });

  it('is a head description in length, without a length when the camp has none', () => {
    for (const event of [real, { ...real, delkaDni: undefined }, undefined]) {
      const n = length(landingDescription(event));
      expect(n).toBeGreaterThanOrEqual(70);
      expect(n).toBeLessThanOrEqual(160);
    }
    expect(landingDescription({ ...real, delkaDni: undefined })).not.toContain('dní');
  });
});

describe('downloadsTitle', () => {
  it('the title of Ke stažení promises documents only once they are out', () => {
    expect(downloadsTitle(true)).toBe(cs.pages.keStazeni.nazev);
    expect(downloadsTitle(false)).not.toMatch(/dokument/i);
    expect(pageTitle(downloadsTitle(false)).length).toBeLessThanOrEqual(60);
  });
});
