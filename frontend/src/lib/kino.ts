/**
 * The show of the cinema (plan 5C, decisions 3 to 5): what the hall does, as a pure function of
 * what happens to it. scripts/kino.ts only ties it to the page: it sends the events (Přehrát, the
 * keys and buttons, the end of the curtains' way, the time of a photo) and draws the result.
 *
 *   idle ── play ──▶ opening ── opened ──▶ playing ⇄ paused (pause, resume)
 *     ▲                                       │
 *     └── closed ── closing ◀──── leave ──────┘   (leave from opening, playing or paused)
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
  phase: 'idle' | 'opening' | 'playing' | 'paused' | 'closing';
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

/** the photo `by` places on, round the album: after the last one comes the first */
function around(show: Show, by: 1 | -1): Show {
  if (show.count < 2) return show;
  return { ...show, at: (show.at + by + show.count) % show.count };
}

export function step(show: Show, event: ShowEvent): Show {
  const { phase } = show;
  /** the curtains are open and a photo is on the screen */
  const on = phase === 'playing' || phase === 'paused';
  switch (event.type) {
    case 'play':
      return phase === 'idle'
        ? { ...show, phase: show.still ? 'playing' : 'opening', at: 0 }
        : show;
    case 'opened':
      return phase === 'opening' ? { ...show, phase: 'playing' } : show;
    case 'tick':
      return phase === 'playing' && !show.still ? around(show, 1) : show;
    case 'pause':
      return phase === 'playing' && !show.still ? { ...show, phase: 'paused' } : show;
    case 'resume':
      return phase === 'paused' && !show.still ? { ...show, phase: 'playing' } : show;
    case 'next':
      return on ? around(show, 1) : show;
    case 'prev':
      return on ? around(show, -1) : show;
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
