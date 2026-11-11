import { describe, expect, it } from 'vitest';
import { campIsOn, revealDuringCamp } from './camp-days';

/** a moment given in Prague's own clock, summer time (UTC+2) */
const prague = (date: string, time: string) => new Date(`${date}T${time}+02:00`);

describe('campIsOn', () => {
  const od = '2027-07-12';
  const konec = '2027-07-26';

  it('is on from the first minute of the first day to the last of the last', () => {
    expect(campIsOn(od, konec, prague(od, '00:00:00'))).toBe(true);
    expect(campIsOn(od, konec, prague('2027-07-19', '12:00:00'))).toBe(true);
    expect(campIsOn(od, konec, prague(konec, '23:59:59'))).toBe(true);
  });

  it('is off the day before and the day after', () => {
    expect(campIsOn(od, konec, prague('2027-07-11', '23:59:59'))).toBe(false);
    expect(campIsOn(od, konec, prague('2027-07-27', '00:00:00'))).toBe(false);
  });

  it('is off without a date', () => {
    const now = prague('2027-07-19', '12:00:00');
    expect(campIsOn(undefined, konec, now)).toBe(false);
    expect(campIsOn(od, undefined, now)).toBe(false);
    expect(campIsOn(undefined, undefined, now)).toBe(false);
  });

  it('reads the day in Prague, not in UTC: 23:30 UTC of the last day is the next day there', () => {
    expect(campIsOn(od, konec, new Date(`${konec}T23:30:00Z`))).toBe(false);
    // and 22:30 UTC the day before the first is already the first
    expect(campIsOn(od, konec, new Date('2027-07-11T22:30:00Z'))).toBe(true);
  });
});

describe('revealDuringCamp', () => {
  /** the tests run in node: a stand-in for the part of the document the module touches */
  const pageWith = (block: { hidden: boolean; dataset: Record<string, string> } | null) =>
    ({
      querySelector: (sel: string) => (sel === '#behem-tabora' ? block : null),
    }) as unknown as Document;
  const block = () => ({ hidden: true, dataset: { od: '2027-07-12', do: '2027-07-26' } });

  it('takes hidden off inside the dates and leaves it outside', () => {
    const inside = block();
    revealDuringCamp(pageWith(inside), prague('2027-07-15', '10:00:00'));
    expect(inside.hidden).toBe(false);

    const outside = block();
    revealDuringCamp(pageWith(outside), prague('2027-08-15', '10:00:00'));
    expect(outside.hidden).toBe(true);
  });

  it('does nothing on a page without the block', () => {
    expect(() => revealDuringCamp(pageWith(null))).not.toThrow();
  });
});
