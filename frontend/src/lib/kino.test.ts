import { describe, expect, it } from 'vitest';
import { SPEED, SPEEDS, step, type Show, type ShowEvent } from './kino';

/** a show of an album of `count` photos, at rest, 5 s a photo, with motion allowed */
const idle = (over: Partial<Show> = {}): Show => ({
  phase: 'idle',
  at: 0,
  count: 12,
  interval: 5,
  still: false,
  ...over,
});

/** the show after these events, one by one */
const after = (show: Show, ...events: ShowEvent['type'][]) =>
  events.reduce((s, type) => step(s, { type } as ShowEvent), show);

const PHASES = ['idle', 'opening', 'playing', 'paused', 'end', 'closing'] as const;

describe('step: the show of the cinema', () => {
  it('play opens, then plays from the first photo', () => {
    // a show left on its fifth photo starts again from the first
    const opening = step(idle({ at: 4 }), { type: 'play' });
    expect(opening).toEqual(idle({ phase: 'opening', at: 0 }));
    expect(step(opening, { type: 'opened' })).toEqual(idle({ phase: 'playing', at: 0 }));
    // with reduced motion there are no curtains to wait for
    expect(step(idle({ at: 4, still: true }), { type: 'play' })).toEqual(
      idle({ phase: 'playing', at: 0, still: true }),
    );
    // a show already on does not start again, and the curtains open only once
    for (const phase of ['opening', 'playing', 'paused', 'closing'] as const) {
      const show = idle({ phase, at: 3 });
      expect(step(show, { type: 'play' }), phase).toBe(show);
    }
    for (const phase of ['idle', 'playing', 'paused', 'closing'] as const) {
      const show = idle({ phase, at: 3 });
      expect(step(show, { type: 'opened' }), phase).toBe(show);
    }
  });

  it('a tick moves on only while playing, and never when still', () => {
    expect(step(idle({ phase: 'playing', at: 2 }), { type: 'tick' })).toEqual(
      idle({ phase: 'playing', at: 3 }),
    );
    for (const phase of PHASES.filter((p) => p !== 'playing')) {
      const show = idle({ phase, at: 2 });
      expect(step(show, { type: 'tick' }), phase).toBe(show);
    }
    const still = idle({ phase: 'playing', at: 2, still: true });
    expect(step(still, { type: 'tick' })).toBe(still);
    // pause and resume
    const paused = step(idle({ phase: 'playing', at: 2 }), { type: 'pause' });
    expect(paused).toEqual(idle({ phase: 'paused', at: 2 }));
    expect(step(paused, { type: 'tick' })).toBe(paused);
    expect(step(paused, { type: 'resume' })).toEqual(idle({ phase: 'playing', at: 2 }));
    // only a show that plays pauses, only a paused one resumes
    for (const phase of PHASES.filter((p) => p !== 'playing')) {
      const show = idle({ phase });
      expect(step(show, { type: 'pause' }), phase).toBe(show);
    }
    for (const phase of PHASES.filter((p) => p !== 'paused')) {
      const show = idle({ phase });
      expect(step(show, { type: 'resume' }), phase).toBe(show);
    }
  });

  it('next and prev step through the album; it has a beginning and an end (ADR 0046)', () => {
    for (const phase of ['playing', 'paused'] as const) {
      expect(after(idle({ phase, at: 5 }), 'next', 'next', 'prev'), phase).toEqual(
        idle({ phase, at: 6 }),
      );
      // after the last photo the show is over, before the first one there is nothing
      expect(step(idle({ phase, at: 11 }), { type: 'next' }), phase).toEqual(
        idle({ phase: 'end', at: 11 }),
      );
      const first = idle({ phase, at: 0 });
      expect(step(first, { type: 'prev' }), phase).toBe(first);
    }
    // the last photo has its time as well, then the show ends by itself
    expect(step(idle({ phase: 'playing', at: 11 }), { type: 'tick' })).toEqual(
      idle({ phase: 'end', at: 11 }),
    );
    // with reduced motion the visitor steps to the end as well
    expect(after(idle({ phase: 'playing', at: 11, still: true }), 'next')).toEqual(
      idle({ phase: 'end', at: 11, still: true }),
    );
    // whoever does not want to wait for the title steps past it
    expect(step(idle({ phase: 'opening' }), { type: 'next' })).toEqual(idle({ phase: 'playing' }));
    // nothing to step while the hall is at rest or the curtains close
    for (const phase of ['idle', 'closing'] as const) {
      const show = idle({ phase, at: 3 });
      expect(step(show, { type: 'next' }), phase).toBe(show);
      expect(step(show, { type: 'prev' }), phase).toBe(show);
    }
  });

  it('from the end the show starts again, or goes back to its last photo', () => {
    const end = idle({ phase: 'end', at: 11 });
    expect(step(end, { type: 'play' })).toEqual(idle({ phase: 'playing', at: 0 }));
    expect(step(end, { type: 'prev' })).toEqual(idle({ phase: 'playing', at: 11 }));
    for (const type of ['tick', 'next', 'pause', 'resume', 'opened'] as const) {
      expect(step(end, { type }), type).toBe(end);
    }
  });

  it('leave from any phase ends in idle at the photo it was on', () => {
    for (const still of [false, true]) {
      for (const phase of PHASES) {
        const show = idle({ phase, at: 7, still });
        const left = step(show, { type: 'leave' });
        // the curtains close first, unless nothing may move
        if (phase === 'idle') expect(left, phase).toBe(show);
        else expect(left.phase, phase).toBe(still ? 'idle' : 'closing');
        expect(after(left, 'closed'), `${phase}, still: ${still}`).toEqual(idle({ at: 7, still }));
      }
    }
    // leaving twice is leaving once; and only closing curtains close
    const closing = idle({ phase: 'closing', at: 7 });
    expect(step(closing, { type: 'leave' })).toBe(closing);
    for (const phase of PHASES.filter((p) => p !== 'closing')) {
      const show = idle({ phase, at: 7 });
      expect(step(show, { type: 'closed' }), phase).toBe(show);
    }
  });

  it('speed changes the interval, never the photo', () => {
    for (const phase of PHASES) {
      for (const interval of [3, 5, 8, 12] as const) {
        expect(step(idle({ phase, at: 4 }), { type: 'speed', interval }), phase).toEqual(
          idle({ phase, at: 4, interval }),
        );
      }
    }
    const show = idle({ phase: 'playing', at: 4, interval: 8 });
    expect(step(show, { type: 'speed', interval: 8 })).toBe(show);
    // the speeds the visitor may choose, 5 s at first, written once
    expect(SPEEDS).toEqual([3, 5, 8, 12]);
    expect(SPEED).toBe(5);
    expect(SPEEDS).toContain(SPEED);
  });

  it('a still show has nothing to pause, and a speed starts no ticks', () => {
    // the show waits for the visitor anyway: pause and resume mean nothing
    const playing = idle({ phase: 'playing', at: 2, still: true });
    expect(step(playing, { type: 'pause' })).toBe(playing);
    // paused before the motion stopped: it stays as it is, and the visitor still steps through
    const paused = idle({ phase: 'paused', at: 2, still: true });
    expect(step(paused, { type: 'resume' })).toBe(paused);
    expect(step(paused, { type: 'next' })).toEqual(idle({ phase: 'paused', at: 3, still: true }));
    // a speed is kept for when the motion comes back, and moves nothing now
    const faster = step(playing, { type: 'speed', interval: 3 });
    expect(faster).toEqual(idle({ phase: 'playing', at: 2, interval: 3, still: true }));
    expect(step(faster, { type: 'tick' })).toBe(faster);
    expect(after(faster, 'tick', 'tick', 'tick')).toBe(faster);
  });

  it('an album of one photo has its title, its photo and its end', () => {
    const one = idle({ count: 1 });
    const playing = after(one, 'play', 'opened');
    expect(playing).toEqual(idle({ count: 1, phase: 'playing' }));
    expect(step(playing, { type: 'prev' })).toBe(playing);
    expect(step(playing, { type: 'tick' })).toEqual(idle({ count: 1, phase: 'end' }));
    expect(after(playing, 'next', 'leave', 'closed')).toEqual(one);
  });
});
