/**
 * A year's film (ADR 0033): the stage stays in the window while the page scrolls, and the scroll
 * plays the film. This is the frame every year shares: it decides whether the film runs at all,
 * pins the stage (CSS sticky, the class film--live) and ties one timeline of FILM_LENGTH units to
 * the scroll. What happens in the film is the theme's (theme/<rok>/film.ts). Without this script,
 * under reduced motion, with Animace off and in a weak browser the page shows the film's first
 * picture and every line of the story as plain text, with the way to the application.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SETTINGS_MOTION_EVENT, weakAtStart } from './motion-toggle';

/** the timeline runs from 0 to here, so a theme places its shots as on a ruler */
export const FILM_LENGTH = 100;

export type FilmBuild = (timeline: gsap.core.Timeline, film: HTMLElement) => void;

/** Starts the film of a year's page; importing this module does nothing by itself. */
export function initFilm(build: FilmBuild): void {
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
      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: film,
          // from the moment the stage sticks under the bar to the moment it lets go
          start: () => `top ${parseFloat(getComputedStyle(stage).top) || 0}px`,
          end: 'bottom bottom',
          scrub: 0.5,
          invalidateOnRefresh: true,
        },
      });
      build(timeline, film);
      // the ruler is whole even when the last shot ends early
      timeline.set({}, {}, FILM_LENGTH);
      return () => film.classList.remove('film--live');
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
