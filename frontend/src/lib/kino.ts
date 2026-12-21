/**
 * The show of the cinema (plan 5C, decisions 3 to 5): what the hall does, as a pure function of
 * what happens to it. scripts/kino.ts only ties it to the page: it sends the events (Přehrát, the
 * keys and buttons, the end of the curtains' way, the time of a photo) and draws the result.
 *
 *   idle ── play ──▶ opening ── opened ──▶ playing ⇄ paused (pause, resume)
 *     ▲                                       │  ▲
 *     │                       after the last ─┤  └─ play, prev
 *     │                                       ▼  │
 *     └── closed ── closing ◀──── leave ───── end      (leave from any phase of the show)
 *
 * The show has a beginning and an end (ADR 0046): while it opens the screen says what is on, next
 * goes straight to the first photo, and after the last one comes the card „Konec“, not the first
 * photo again.
 *
 * `still` is reduced motion (the system's or Animace off): nothing may move by itself, so there are
 * no curtains to wait for (play goes straight to playing, leave straight to idle), no tick moves
 * the show on and there is nothing to pause or resume; the visitor steps through it. A speed chosen
 * then is kept for when the motion comes back. An event that means nothing in a phase leaves the
 * show as it is, the same object, so the caller can tell nothing happened.
 */
/** how many seconds a photo may stay on the screen, as the visitor chooses on the desk */
export const SPEEDS = [3, 5, 8, 12] as const;
export type Interval = (typeof SPEEDS)[number];
/** the speed a show starts with */
export const SPEED: Interval = 5;
/** the longest a show waits after a tick for the next photo to arrive, in ms (plan 8C, Z145) */
export const PHOTO_WAIT_MS = 10_000;

export type Show = {
  phase: 'idle' | 'opening' | 'playing' | 'paused' | 'end' | 'closing';
  /** the photo on the screen, from 0 */
  at: number;
  /** how many photos the album has */
  count: number;
  /** how many seconds a photo stays on the screen */
  interval: Interval;
  /** reduced motion: the show waits for the visitor */
  still: boolean;
};

export type ShowEvent =
  | { type: 'play' }
  | { type: 'opened' }
  | { type: 'tick' }
  | { type: 'pause' }
  | { type: 'resume' }
  | { type: 'next' }
  | { type: 'prev' }
  | { type: 'leave' }
  | { type: 'closed' }
  | { type: 'speed'; interval: Show['interval'] };

/** one photo on; after the last one the show is over */
function on(show: Show): Show {
  return show.at + 1 < show.count ? { ...show, at: show.at + 1 } : { ...show, phase: 'end' };
}

export function step(show: Show, event: ShowEvent): Show {
  const { phase } = show;
  /** the curtains are open and a photo is on the screen */
  const running = phase === 'playing' || phase === 'paused';
  switch (event.type) {
    case 'play':
      if (phase === 'end') return { ...show, phase: 'playing', at: 0 };
      return phase === 'idle'
        ? { ...show, phase: show.still ? 'playing' : 'opening', at: 0 }
        : show;
    case 'opened':
      return phase === 'opening' ? { ...show, phase: 'playing' } : show;
    case 'tick':
      return phase === 'playing' && !show.still ? on(show) : show;
    case 'pause':
      return phase === 'playing' && !show.still ? { ...show, phase: 'paused' } : show;
    case 'resume':
      return phase === 'paused' && !show.still ? { ...show, phase: 'playing' } : show;
    case 'next':
      if (phase === 'opening') return { ...show, phase: 'playing' };
      return running ? on(show) : show;
    case 'prev':
      if (phase === 'end') return { ...show, phase: 'playing' };
      return running && show.at > 0 ? { ...show, at: show.at - 1 } : show;
    case 'leave':
      if (phase === 'idle') return show;
      if (show.still) return { ...show, phase: 'idle' };
      return phase === 'closing' ? show : { ...show, phase: 'closing' };
    case 'closed':
      return phase === 'closing' ? { ...show, phase: 'idle' } : show;
    case 'speed':
      return event.interval === show.interval ? show : { ...show, interval: event.interval };
  }
}
