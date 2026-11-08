import { describe, expect, it } from 'vitest';
import { formatDate, formatKc, formatTermin } from './format';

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
});
