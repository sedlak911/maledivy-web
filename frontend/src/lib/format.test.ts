import { describe, expect, it } from 'vitest';
import {
  fill,
  formatDate,
  formatDny,
  formatFotky,
  formatKc,
  formatMista,
  formatMonth,
  formatSoubor,
  formatTermin,
  formatVelikost,
  pragueDay,
  internationalPhone,
  telHref,
} from './format';

describe('pragueDay', () => {
  it('turns over with Prague, not with the build server', () => {
    expect(pragueDay(new Date('2026-12-31T22:59:00Z'))).toBe('2026-12-31');
    expect(pragueDay(new Date('2026-12-31T23:01:00Z'))).toBe('2027-01-01');
    expect(pragueDay(new Date('2026-07-01T21:59:00Z'))).toBe('2026-07-01');
    expect(pragueDay(new Date('2026-07-01T22:01:00Z'))).toBe('2026-07-02');
  });
});

describe('formatTermin', () => {
  it('one month: the month once', () => {
    expect(formatTermin('2027-08-01', '2027-08-14')).toBe('1.–14. 8. 2027');
  });
  it('across months: both months, the year once', () => {
    expect(formatTermin('2027-07-29', '2027-08-11')).toBe('29. 7. – 11. 8. 2027');
  });
  it('across years: both in full', () => {
    expect(formatTermin('2027-12-30', '2028-01-02')).toBe('30. 12. 2027 – 2. 1. 2028');
  });
  it('one day is one date', () => {
    expect(formatTermin('2027-05-01', '2027-05-01')).toBe('1. 5. 2027');
  });
  it('no date yet says so', () => {
    expect(formatTermin()).toBe('Termín upřesníme');
  });
});

describe('formatKc and formatDate', () => {
  it('thousands are spaced', () => {
    expect(formatKc(5000)).toBe('5 000 Kč');
    expect(formatKc(950)).toBe('950 Kč');
    expect(formatKc(12500)).toBe('12 500 Kč');
  });
  it('a date has no leading zeros', () => {
    expect(formatDate('2026-09-01')).toBe('1. 9. 2026');
  });
  it('the month of a date by its name', () => {
    expect(formatMonth('2027-07-03')).toBe('Červenec');
    expect(formatMonth('2027-12-31')).toBe('Prosinec');
    expect(formatMonth('2027-01-01')).toBe('Leden');
  });
});

describe('formatSoubor', () => {
  it('says what kind of file a link opens, and how big it is', () => {
    expect(formatSoubor('/dokumenty/prihlaska-2027.pdf', '236 kB')).toBe('PDF, 236 kB');
    expect(formatSoubor('https://example.com/a.DOCX?v=2', '1 MB')).toBe('DOCX, 1 MB');
  });
  it('an address that names no kind says the size alone', () => {
    expect(formatSoubor('https://example.com/soubor/42', '1 MB')).toBe('1 MB');
    expect(formatSoubor('/pdf/', '1 MB')).toBe('1 MB');
  });
});

describe('formatMista', () => {
  it('declines the seats left', () => {
    expect(formatMista(1)).toBe('zbývá 1 místo');
    expect(formatMista(2)).toBe('zbývají 2 místa');
    expect(formatMista(3)).toBe('zbývají 3 místa');
    expect(formatMista(4)).toBe('zbývají 4 místa');
    expect(formatMista(5)).toBe('zbývá 5 míst');
    expect(formatMista(7)).toBe('zbývá 7 míst');
  });
});

describe('formatDny', () => {
  it('declines the days', () => {
    expect(formatDny(1)).toBe('1 den');
    expect(formatDny(3)).toBe('3 dny');
    expect(formatDny(14)).toBe('14 dní');
  });
});

describe('telHref', () => {
  it('makes a phone link without the spaces', () => {
    expect(telHref('736 210 687')).toBe('tel:+420736210687');
  });
  it('keeps a number that brings its own dialling code', () => {
    expect(telHref('+421 900 111 222')).toBe('tel:+421900111222');
  });
});

describe('internationalPhone', () => {
  it('adds the Czech code unless the number has one', () => {
    expect(internationalPhone('736 210 687')).toBe('+420 736 210 687');
    expect(internationalPhone('+421 900 111 222')).toBe('+421 900 111 222');
  });
});

describe('formatFotky', () => {
  it('declines the photos', () => {
    expect(formatFotky(1)).toBe('1 fotka');
    expect(formatFotky(3)).toBe('3 fotky');
    expect(formatFotky(12)).toBe('12 fotek');
  });
});

describe('formatVelikost', () => {
  it('says a file size the way the documents do', () => {
    expect(formatVelikost(236_400)).toBe('236 kB');
    expect(formatVelikost(52_556)).toBe('53 kB');
    expect(formatVelikost(800)).toBe('1 kB');
  });
  it('from a megabyte on, in MB with a decimal comma', () => {
    expect(formatVelikost(1_000_000)).toBe('1 MB');
    expect(formatVelikost(1_449_000)).toBe('1,4 MB');
    expect(formatVelikost(12_380_000)).toBe('12,4 MB');
  });
});

describe('fill', () => {
  it('puts each value in its place in a sentence of cs.json', () => {
    expect(fill('Obrázek {sirka} × {vyska}', { sirka: 1640, vyska: 624 })).toBe(
      'Obrázek 1640 × 624',
    );
    expect(fill('{n} s, {n} s', { n: 2 })).toBe('2 s, 2 s');
  });
  it('a place without its value is a mistake, not a hole in the page', () => {
    expect(() => fill('Tábor {rok}', {})).toThrow(/rok/);
  });
});
