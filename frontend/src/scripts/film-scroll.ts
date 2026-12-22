/**
 * How a scroll plays a film (ADR 0045). The picture follows the wheel and the finger from the first
 * pixel, slows into the next line of the story and rests there; one push never runs past a line,
 * however hard it is (owner, 2026-12-19), and the way there is one smooth move that the next push
 * may take over at any moment (owner, 2026-12-21: riding from stop to stop felt choppy).
 *
 * Places are on the film's ruler, 0 to 100, so a window of any height behaves the same.
 */
import { gsap } from 'gsap';

/** the stop a step from `at` leads to: the next one in that direction, or none at either end */
export function nextStop(
  stops: readonly number[],
  at: number,
  direction: 1 | -1,
): number | undefined {
  // half a unit of slack: resting on a stop is not being before it
  return direction === 1
    ? stops.find((stop) => stop > at + 0.5)
    : [...stops].reverse().find((stop) => stop < at - 0.5);
}

/** how long a line stays before the film goes on by itself, in seconds: time to read it aloud */
export const holdSeconds = (line: string): number =>
  1.2 + line.split(/\s+/).filter(Boolean).length / 2.6;

export interface Glide {
  at: number;
  speed: number;
}

/**
 * One frame of a move towards `target` that never jumps in speed and never overshoots (a critically
 * damped spring): `ease` is roughly the seconds it takes, `top` the most units a second.
 */
export function glide(
  { at, speed }: Glide,
  target: number,
  ease: number,
  top: number,
  dt: number,
): Glide {
  const omega = 2 / ease;
  const x = omega * dt;
  const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  const reach = top * ease;
  const gap = Math.min(reach, Math.max(-reach, at - target));
  const push = (speed + omega * gap) * dt;
  const next = at - gap + (gap + push) * decay;
  // past the target in this frame: it has arrived
  if (target > at === next > target) return { at: target, speed: 0 };
  return { at: next, speed: (speed - omega * push) * decay };
}

/** a wheel that has been quiet this long has begun a new push; the rest is one push coasting */
const QUIET_MS = 160;
/**
 * A touchpad's coasting ends in moves of a pixel or two, further and further apart, and a finger
 * leaving it trembles back: moves this small, so soon after others, are what is left of a push.
 */
const REMNANT_PX = 3;
const REMNANT_MS = 400;
/** at a line: a push that grows again is a new one, but not sooner than this */
const REST_MS = 300;
/** a wheel turned on and on, as a mouse's is, goes on when the picture has rested at a line so long */
const KEEP_MS = 700;

export interface Push {
  /** when the wheel last moved, ms */
  last: number;
  direction: number;
  /** the size of its last moves and the largest of this push, px */
  recent: number;
  peak: number;
  /** since when the push has been held by a line, and since when the picture has stood at it */
  held?: number | undefined;
  stood?: number | undefined;
}

export const NO_PUSH: Push = { last: -Infinity, direction: 0, recent: 0, peak: 0 };

/** whether a move of the wheel begins a new push, and the push with that move in it */
export function pushed(push: Push, delta: number, now: number): { push: Push; fresh: boolean } {
  const size = Math.abs(delta);
  const direction = Math.sign(delta);
  const rested = push.held === undefined ? 0 : now - push.held;
  if (size <= REMNANT_PX && now - push.last < REMNANT_MS) {
    return { fresh: false, push: { ...push, last: now, recent: push.recent * 0.6 + size * 0.4 } };
  }
  const fresh =
    now - push.last > QUIET_MS ||
    direction !== push.direction ||
    (rested > REST_MS && size > push.recent * 1.5 + 6) ||
    (push.stood !== undefined && now - push.stood > KEEP_MS && size > push.peak * 0.8);
  return {
    fresh,
    push: {
      last: now,
      direction,
      recent: fresh ? size : push.recent * 0.6 + size * 0.4,
      peak: fresh ? size : Math.max(push.peak, size),
      held: fresh ? undefined : push.held,
      stood: fresh ? undefined : push.stood,
    },
  };
}

/** the length of the film's ruler */
const RULER = 100;
/** a push or a swipe this long, px, means the next line; a shorter one falls back */
const MEANT_PX = 36;
/** this near to a line, on the ruler, the picture looks arrived: the next push is for the line after */
const NEARLY = 1.2;
/** how the picture moves: after a finger, after a wheel, and when it finds its own way to a line */
const FINGER = { ease: 0.09, top: 40 };
const WHEEL = { ease: 0.22, top: 9 };
const SETTLE = { ease: 0.62, top: 5 };
/** the last way is the film's finale, the voyage over the map: never hurried */
const FINALE = { ease: 0.9, top: 1.7 };

/** Plays the film with the wheel, the finger, the keys and its own buttons. Returns what undoes it. */
export function scrollFilm(film: HTMLElement, stops: readonly number[]): () => void {
  const lines = [...film.querySelectorAll<HTMLElement>('.film__shot')];
  const playButton = film.querySelector<HTMLElement>('[data-film-go="play"]');
  const listeners = new AbortController();
  const top = () => film.getBoundingClientRect().top + window.scrollY;
  const length = () => film.offsetHeight - window.innerHeight;
  const onPage = () => ((window.scrollY - top()) / length()) * RULER;

  let now: Glide = { at: onPage(), speed: 0 };
  let target = now.at;
  let way = SETTLE;
  let moving = false;
  let left = window.scrollY;
  let playing = false;
  let waiting: gsap.core.Tween | undefined;
  let push = NO_PUSH;

  const setPlaying = (on: boolean) => {
    playing = on;
    waiting?.kill();
    playButton?.toggleAttribute('data-playing', on);
  };
  const rest = () => {
    moving = false;
    gsap.ticker.remove(frame);
    if (push.held !== undefined) push.stood = performance.now();
    if (!playing) return;
    const stop = stops.findIndex((place) => Math.abs(place - now.at) < 0.5);
    if (stop === stops.length - 1) setPlaying(false);
    else waiting = gsap.delayedCall(holdSeconds(lines[stop - 1]?.textContent ?? ''), () => step(1));
  };
  function frame(_time: number, passed: number) {
    // the scroll bar or a link has moved the page meanwhile: it is theirs
    if (Math.abs(window.scrollY - left) > 2) {
      setPlaying(false);
      return rest();
    }
    now = glide(now, target, way.ease, way.top, Math.min(passed, 50) / 1000);
    // instant: the page's own smooth scrolling would start a move of its own at every frame
    window.scrollTo({ top: top() + (now.at / RULER) * length(), behavior: 'instant' });
    left = window.scrollY;
    if (Math.abs(now.at - target) < 0.01 && Math.abs(now.speed) < 0.05 && !finger) rest();
  }
  const go = (to: number, how: { ease: number; top: number }) => {
    waiting?.kill();
    target = to;
    way = how;
    if (moving) return;
    moving = true;
    now = { at: onPage(), speed: 0 };
    left = window.scrollY;
    gsap.ticker.add(frame);
  };
  const place = () => (moving ? now.at : onPage());
  const settle = (to: number) => go(to, to === stops.at(-1) ? FINALE : SETTLE);
  /** one line on or back; pressed again on the way, one more */
  const step = (direction: 1 | -1) => {
    const stop = nextStop(stops, moving ? target : onPage(), direction);
    if (stop !== undefined) settle(stop);
  };

  /** the two lines a push may move between, and where it began */
  let bounds: [back: number, on: number] = [0, RULER];
  let from = 0;
  const begin = () => {
    from = moving && Math.abs(target - place()) < NEARLY ? target : place();
    bounds = [nextStop(stops, from, -1) ?? stops[0]!, nextStop(stops, from, 1) ?? stops.at(-1)!];
  };
  const within = (to: number) => Math.min(bounds[1], Math.max(bounds[0], to));
  /** the push is over: on to the line it was meant for, or back to the one it came from */
  const release = (to: number) => {
    const meant = Math.abs(to - from) * (length() / RULER) >= MEANT_PX;
    const onStop = stops.find((stop) => Math.abs(stop - from) <= 0.5);
    if (meant) settle(to > from ? bounds[1] : bounds[0]);
    // never left standing between two lines
    else settle(onStop ?? (to - bounds[0] < bounds[1] - to ? bounds[0] : bounds[1]));
  };

  let quiet: gsap.core.Tween | undefined;
  const wheel = (event: WheelEvent) => {
    // a pinch is a zoom, not a scroll
    if (event.ctrlKey) return;
    event.preventDefault();
    const unit = event.deltaMode === 1 ? 32 : event.deltaMode === 2 ? window.innerHeight : 1;
    const delta = event.deltaY * unit;
    if (Math.abs(delta) < 1) return;
    setPlaying(false);
    // when the wheel moved, not when a busy page got to it
    const next = pushed(push, delta, event.timeStamp);
    push = next.push;
    if (next.fresh) {
      const going = moving && (target - place()) * delta > 0;
      begin();
      // a push the way the picture is going joins in; anything else takes it over where it is
      if (!going) target = from;
    }
    // held by a line: what is left of the push is thrown away
    if (push.held !== undefined) return;
    const to = within(target + (delta / length()) * RULER);
    const finale = bounds[1] === stops.at(-1) && delta > 0;
    go(to, finale ? FINALE : WHEEL);
    quiet?.kill();
    if (to === bounds[0] || to === bounds[1]) push.held = performance.now();
    else {
      quiet = gsap.delayedCall(QUIET_MS / 1000, () => {
        push.held = performance.now();
        release(target);
      });
    }
  };

  let finger: { y: number; to: number } | undefined;
  const touchStart = (event: TouchEvent) => {
    finger = undefined;
    if (event.touches.length !== 1) return;
    if (event.target instanceof Element && event.target.closest('a, button')) return;
    setPlaying(false);
    begin();
    finger = { y: event.touches[0]!.clientY, to: from };
  };
  const touchMove = (event: TouchEvent) => {
    if (!finger || event.touches.length !== 1) return;
    if (event.cancelable) event.preventDefault();
    // a swipe of a thumb is about half a line long
    const moved = (finger.y - event.touches[0]!.clientY) * 1.5;
    finger.to = within(from + (moved / length()) * RULER);
    go(finger.to, FINGER);
  };
  const touchEnd = () => {
    if (!finger) return;
    const { to } = finger;
    finger = undefined;
    release(to);
  };

  const key = (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const pressing = event.target instanceof Element && event.target.closest('a, button, input');
    const direction =
      event.key === 'ArrowDown' || event.key === 'PageDown' || (event.key === ' ' && !pressing)
        ? 1
        : event.key === 'ArrowUp' || event.key === 'PageUp'
          ? -1
          : 0;
    if (direction === 0) return;
    event.preventDefault();
    setPlaying(false);
    step(direction);
  };
  const press = (event: MouseEvent) => {
    const button =
      event.target instanceof Element && event.target.closest<HTMLElement>('[data-film-go]');
    if (!button) return;
    const what = button.dataset.filmGo;
    setPlaying(what === 'play' && !playing);
    // back to the very start, however far, in about three seconds
    if (what === 'start') go(0, { ease: 0.8, top: Math.max(SETTLE.top, place() / 2.2) });
    else if (what === 'next' || playing) step(1);
  };

  const { signal } = listeners;
  film.addEventListener('click', press, { signal });
  window.addEventListener('wheel', wheel, { passive: false, signal });
  window.addEventListener('touchstart', touchStart, { passive: true, signal });
  window.addEventListener('touchmove', touchMove, { passive: false, signal });
  window.addEventListener('touchend', touchEnd, { passive: true, signal });
  window.addEventListener('touchcancel', touchEnd, { passive: true, signal });
  window.addEventListener('keydown', key, { signal });
  return () => {
    setPlaying(false);
    quiet?.kill();
    moving = false;
    gsap.ticker.remove(frame);
    listeners.abort();
  };
}
