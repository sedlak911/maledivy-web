import { afterEach, describe, expect, it, vi } from 'vitest';
import { campIsOn, initCampDays, revealDuringCamp } from './camp-days';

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

describe('a page that stays open', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  const setup = () => {
    const block = { hidden: true, dataset: { od: '2027-07-12', do: '2027-07-26' } };
    const doc = Object.assign(new EventTarget(), {
      visibilityState: 'visible',
      querySelector: (sel: string) => (sel === '#behem-tabora' ? block : null),
    });
    return { block, doc, win: new EventTarget() };
  };

  it('a block shown inside the dates is hidden again outside them', () => {
    const block = { hidden: false, dataset: { od: '2027-07-12', do: '2027-07-26' } };
    const doc = { querySelector: () => block } as unknown as Document;
    revealDuringCamp(doc, prague('2027-07-27', '00:00:01'));
    expect(block.hidden).toBe(true);
  });

  it('a page left in front shows the block on the first day and hides it after the last', () => {
    vi.useFakeTimers();
    vi.setSystemTime(prague('2027-07-11', '23:50:00'));
    const { block, doc, win } = setup();
    initCampDays(doc as unknown as Document, win);
    expect(block.hidden).toBe(true);
    vi.advanceTimersByTime(30 * 60_000);
    expect(block.hidden).toBe(false);
    vi.setSystemTime(prague('2027-07-27', '00:10:00'));
    vi.advanceTimersByTime(30 * 60_000);
    expect(block.hidden).toBe(true);
  });

  it('shown again, the page looks at the day again', () => {
    vi.useFakeTimers();
    vi.setSystemTime(prague('2027-07-11', '12:00:00'));
    const { block, doc, win } = setup();
    initCampDays(doc as unknown as Document, win);
    expect(block.hidden).toBe(true);
    vi.setSystemTime(prague('2027-07-12', '08:00:00'));
    doc.dispatchEvent(new Event('visibilitychange'));
    expect(block.hidden).toBe(false);
  });
});
