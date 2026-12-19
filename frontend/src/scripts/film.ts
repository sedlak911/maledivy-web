/**
 * A year's film (ADR 0033): the stage stays in the window while the page scrolls, and the scroll
 * plays the film. This is the frame every year shares: it decides whether the film runs at all,
 * pins the stage (CSS sticky, the class film--live) and ties one timeline of FILM_LENGTH units to
 * the scroll. While it plays the bar is away (html[data-film='playing']); it is back at both ends. What happens in the film is the theme's (theme/<rok>/film.ts). Without this script,
 * under reduced motion, with Animace off and in a weak browser the page shows the film's first
 * picture and every line of the story as plain text, with the way to the application.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SETTINGS_MOTION_EVENT, weakAtStart } from './motion-toggle';

/** the timeline runs from 0 to here, so a theme places its shots as on a ruler */
export const FILM_LENGTH = 100;

export type FilmBuild = (timeline: gsap.core.Timeline, film: HTMLElement) => void;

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

/** how long the ride to a stop takes, in seconds: a longer way takes longer, within reason */
export const rideSeconds = (distance: number): number =>
  Math.min(5, Math.max(1.4, Math.abs(distance) * 0.3));

/** the least the ride to the last stop takes */
const FINALE_SECONDS = 4.5;
/** a wheel that has been quiet this long has begun a new push; the rest is one push coasting */
const QUIET_MS = 160;
/** a finger has to travel this far for a swipe, px */
const SWIPE_PX = 36;

/**
 * One push of the wheel, one swipe or one key plays the film to its next stop and no further
 * (owner, 2026-12-19: a fast scroll on a touchpad ran through two lines). The ride slows down into
 * the stop; what is left of the push while it rides, and its coasting after, is thrown away. The
 * scroll bar and a script still move the page freely. Returns what undoes it.
 */
function stepByStep(film: HTMLElement, stops: readonly number[]): () => void {
  let riding: gsap.core.Tween | undefined;
  let lastWheel = -Infinity;
  let touchY: number | undefined;
  const length = () => film.offsetHeight - window.innerHeight;
  const top = () => film.getBoundingClientRect().top + window.scrollY;
  const at = () => ((window.scrollY - top()) / length()) * FILM_LENGTH;
  const step = (direction: 1 | -1) => {
    if (riding?.isActive()) return;
    const from = at();
    const stop = nextStop(stops, from, direction);
    if (stop === undefined) return;
    const page = { y: window.scrollY };
    riding = gsap.to(page, {
      y: top() + (stop / FILM_LENGTH) * length(),
      // the last ride is the film's finale (the voyage over the map): never hurried
      duration: Math.max(rideSeconds(stop - from), stop === stops.at(-1) ? FINALE_SECONDS : 0),
      ease: 'power2.inOut',
      // instant: the page's smooth scrolling would start a ride of its own at every frame
      onUpdate: () => window.scrollTo({ top: page.y, behavior: 'instant' }),
    });
  };
  const wheel = (event: WheelEvent) => {
    // a pinch is a zoom, not a scroll
    if (event.ctrlKey) return;
    event.preventDefault();
    const now = performance.now();
    const fresh = now - lastWheel > QUIET_MS;
    lastWheel = now;
    if (fresh && Math.abs(event.deltaY) >= 1) step(event.deltaY > 0 ? 1 : -1);
  };
  const touchStart = (event: TouchEvent) => {
    touchY = event.touches.length === 1 ? event.touches[0]!.clientY : undefined;
  };
  const touchMove = (event: TouchEvent) => {
    if (touchY !== undefined && event.cancelable) event.preventDefault();
  };
  const touchEnd = (event: TouchEvent) => {
    const end = event.changedTouches[0]?.clientY;
    if (touchY !== undefined && end !== undefined && Math.abs(touchY - end) >= SWIPE_PX) {
      step(touchY > end ? 1 : -1);
    }
    touchY = undefined;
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
    step(direction);
  };
  /** to the very start, however far: the film's own button */
  const toStart = () => {
    riding?.kill();
    const page = { y: window.scrollY };
    riding = gsap.to(page, {
      y: top(),
      duration: rideSeconds(at()),
      ease: 'power2.inOut',
      onUpdate: () => window.scrollTo({ top: page.y, behavior: 'instant' }),
    });
  };
  const press = (event: MouseEvent) => {
    const go =
      event.target instanceof Element && event.target.closest<HTMLElement>('[data-film-go]');
    if (!go) return;
    if (go.dataset.filmGo === 'start') toStart();
    else step(1);
  };
  film.addEventListener('click', press);
  window.addEventListener('wheel', wheel, { passive: false });
  window.addEventListener('touchstart', touchStart, { passive: true });
  window.addEventListener('touchmove', touchMove, { passive: false });
  window.addEventListener('touchend', touchEnd, { passive: true });
  window.addEventListener('keydown', key);
  return () => {
    riding?.kill();
    film.removeEventListener('click', press);
    window.removeEventListener('wheel', wheel);
    window.removeEventListener('touchstart', touchStart);
    window.removeEventListener('touchmove', touchMove);
    window.removeEventListener('touchend', touchEnd);
    window.removeEventListener('keydown', key);
  };
}

/**
 * Starts the film of a year's page; importing this module does nothing by itself. With `stops`
 * (places on the ruler) a scroll plays to the next stop and waits there.
 */
export function initFilm(build: FilmBuild, stops: readonly number[] = []): void {
  const film = document.querySelector<HTMLElement>('.film');
  const stage = film?.querySelector<HTMLElement>('.film__stage');
  if (!film || !stage) return;
  const root = document.documentElement;
  gsap.registerPlugin(ScrollTrigger);
  // a hiding address bar is not a new layout: no refresh, no jump
  ScrollTrigger.config({ ignoreMobileResize: true });
  const paused = () => root.dataset.motion === 'paused';
  /** a browser that is weak by nature is spared, until the visitor turns Animace on */
  let spared = weakAtStart();
  let media: gsap.MatchMedia | undefined;

  const start = () => {
    media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      film.classList.add('film--live');
      film.dataset.at = 'start';
      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: film,
          // from the moment the stage fills the window to the moment it lets go
          start: 'top top',
          end: 'bottom bottom',
          // the ride between two stops is eased already; the picture only smooths what a
          // scroll bar or a jump does
          scrub: 0.4,
          invalidateOnRefresh: true,
          // the bar leaves while the film plays and is back for its last picture (Film.astro)
          onUpdate: ({ progress }) => {
            root.dataset.film = progress > 0.003 && progress < 0.985 ? 'playing' : 'still';
            // the film's own buttons: no way back at the start, no way on at the end
            film.dataset.at = progress <= 0.003 ? 'start' : progress >= 0.985 ? 'end' : 'middle';
          },
        },
      });
      build(timeline, film);
      // the ruler is whole even when the last shot ends early
      timeline.set({}, {}, FILM_LENGTH);
      const free = stops.length > 1 ? stepByStep(film, stops) : undefined;
      return () => {
        free?.();
        film.classList.remove('film--live');
        delete root.dataset.film;
        delete film.dataset.at;
      };
    });
  };

  if (!paused() && !spared) start();
  // Animace in the settings: off turns the film back into its still picture and plain text
  document.addEventListener(SETTINGS_MOTION_EVENT, () => {
    spared = false;
    media?.revert();
    media = undefined;
    if (!paused()) start();
  });
}
