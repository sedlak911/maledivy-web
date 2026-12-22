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
import { scrollFilm } from './film-scroll';
import { SETTINGS_MOTION_EVENT, weakAtStart } from './motion-toggle';

/** the timeline runs from 0 to here, so a theme places its shots as on a ruler */
export const FILM_LENGTH = 100;

export type FilmBuild = (timeline: gsap.core.Timeline, film: HTMLElement) => void;

/**
 * Starts the film of a year's page; importing this module does nothing by itself. With `stops`
 * (places on the ruler) a push of the scroll plays to the next stop and rests there.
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
          // a move between two stops is smooth already (film-scroll.ts); this smooths only what a
          // scroll bar or a jump does
          scrub: 0.2,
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
      // what the film moves has a layer of its own, drawn once and then only moved: without it
      // every step of the camera drew the whole picture anew
      const moving = timeline
        .getChildren(true, true, false)
        .flatMap((tween) => (tween as gsap.core.Tween).targets<unknown>())
        .filter((target) => target instanceof Element);
      gsap.set([...new Set(moving)], { willChange: 'transform' });
      const free = stops.length > 1 ? scrollFilm(film, stops) : undefined;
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
