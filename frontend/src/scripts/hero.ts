/**
 * The hero's one choreography (DESIGN.md § Motion, ADR 0002). Everything here only adds movement:
 * without this script the collage stands complete, and so it does under reduced motion, because
 * this branch of matchMedia never runs there. CSS loops write translate, rotate and scale; this
 * writes transform, so the two simply add up.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { note } from './diag';
import { SETTINGS_MOTION_EVENT, weakAtStart } from './motion-toggle';
import { WEAK_EVENT } from './perf';

/** where each layer ends, from the table in DESIGN.md */
const LAYERS: [string, gsap.TweenVars][] = [
  ['.hero-sky', { yPercent: -4, scale: 1.03 }],
  ['.hero-sun', { yPercent: -18, xPercent: -30, scale: 1.12 }],
  ['.hero-clouds--far', { yPercent: -10 }],
  ['.hero-sea', { yPercent: 6, scale: 1.08 }],
  // as on the old page (review P34): the beach drops out of the window, the palms swing out of it.
  // The sand is the lowest third of its box: slow at first, or it is gone before the big sheet shows
  ['.hero-beach', { yPercent: 140, scale: 1.2, ease: 'power2.in' }],
  ['.hero-palm--left', { xPercent: -90, yPercent: 60, scale: 1.5, rotation: -30 }],
  ['.hero-palm--right', { xPercent: 90, yPercent: 60, scale: 1.5, rotation: 30 }],
  ['.hero-clouds--near', { yPercent: -60, scale: 1.4 }],
  // the fog in front of the palms (review P18) goes down with the beach, off the sheet coming up
  ['.hero-weather--fore', { yPercent: 75, ease: 'power2.in' }],
];

/** Builds the choreography of a page with the hero; importing this module does nothing by itself. */
export function initHero(): void {
  const first = document.querySelector<HTMLElement>('.first-screen');
  if (!first?.querySelector('.hero')) return;
  const root = document.documentElement;
  gsap.registerPlugin(ScrollTrigger);
  // a hiding address bar is not a new layout: no refresh, no jump
  ScrollTrigger.config({ ignoreMobileResize: true });

  /** a browser that paused by itself is spared the parallax, until the visitor starts the loops.
    This runs before initMotion on purpose (Hero.astro), so a browser that is weak by nature is
    told by weakAtStart, not by the attribute that initMotion sets only afterwards: the timeline is
    built once, and WEAK_EVENT then finds it built already */
  let lean = root.hasAttribute('data-motion-auto') || weakAtStart();
  const media = gsap.matchMedia();
  const choreograph = () =>
    media.add('(prefers-reduced-motion: no-preference)', () => {
      root.classList.add('hero-anim');

      // without the token the layers follow the scroll with no smoothing: a number that is not one
      // would leave the timeline to play by itself
      const scrub = parseFloat(getComputedStyle(root).getPropertyValue('--hero-scrub')) || true;
      /** the top edge of the big sheet passes under the bars: from there the window shows no scene,
        and a jump to an anchor near that edge stops right there, at the page's own scroll padding
        (larger while the notice is open). Whole pixels, or a scroll position could never get there
        and the loops would run on behind the sheet */
      const trackEnd = () =>
        Math.floor(
          first.getBoundingClientRect().bottom +
            window.scrollY +
            parseFloat(getComputedStyle(first).marginBlockEnd) -
            (parseFloat(getComputedStyle(root).scrollPaddingBlockStart) || 0),
        );
      const markDone = (self: ScrollTrigger) =>
        first.toggleAttribute('data-hero-done', self.progress >= 1);

      const timeline = gsap.timeline({
        defaults: { ease: 'none', duration: 1 },
        scrollTrigger: {
          start: 0,
          end: trackEnd,
          scrub,
          invalidateOnRefresh: true,
          onUpdate: markDone,
          onRefresh: (self) => {
            timeline.progress(self.progress);
            markDone(self);
          },
        },
      });
      // a browser that paused by itself keeps the fade over the same track
      note('hero', `timeline built ${lean ? 'without' : 'with'} the parallax`);
      if (lean) timeline.set({}, {}, 1);
      else for (const [selector, end] of LAYERS) timeline.to(selector, end, 0);
      // sky, sea and sun stay behind the big sheet, which rises from behind the beach (ADR 0016); the
      // front stays whole and slides away, as on the old page (review P34): the near clouds thin out
      // on the way up, and only what is left of the front fades in the last steps of the track
      timeline.to('.hero-clouds--near', { autoAlpha: 0, duration: 0.6 }, 0);
      timeline.to('.hero-group--front', { autoAlpha: 0, duration: 0.15 }, 0.85);

      const trigger = timeline.scrollTrigger!;

      /** where the page is right now: ScrollTrigger measures later and updates on the next tick */
      const settle = () => {
        const progress = gsap.utils.clamp(0, 1, window.scrollY / trackEnd());
        // no tween (GSAP says 0) where nothing is smoothed
        const smoothing = trigger.getTween() as gsap.core.Tween | 0 | undefined;
        if (smoothing) smoothing.progress(1);
        timeline.progress(progress);
        first.toggleAttribute('data-hero-done', progress >= 1);
      };
      // the browser may already be down at an anchor: the hero must not show over it for one frame
      settle();

      /** no smoothing when the page is past the hero or has jumped: nothing may fly over the content */
      let lastY = window.scrollY;
      const onScroll = () => {
        const jumped = Math.abs(window.scrollY - lastY) > window.innerHeight;
        lastY = window.scrollY;
        const past = window.scrollY >= (trigger.end || trackEnd()) && timeline.progress() < 1;
        if (jumped || past) settle();
      };
      // the browser jumps to an anchor or back to its old position when it pleases and says so only
      // frames later: until the page has settled, look in every frame, before it is painted
      let watching = true;
      const watch = () => {
        if (!watching) return;
        onScroll();
        requestAnimationFrame(watch);
      };
      requestAnimationFrame(watch);
      const stopWatching = () => window.setTimeout(() => (watching = false), 1000);
      if (document.readyState === 'complete') stopWatching();
      else window.addEventListener('load', stopWatching, { once: true });

      /** the sun's switch lies in the fixed scene, behind the big sheet once that has come up: a key
        reaching it takes the page back up to it (WCAG 2.4.11) */
      const onFocus = (event: FocusEvent) => {
        const target = event.target;
        if (!(target instanceof Element) || !target.closest('.hero-group')) return;
        if (!target.matches(':focus-visible') || window.scrollY === 0) return;
        window.scrollTo({ top: 0, behavior: 'instant' });
        settle();
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      document.addEventListener('focusin', onFocus);

      return () => {
        watching = false;
        window.removeEventListener('scroll', onScroll);
        document.removeEventListener('focusin', onFocus);
        root.classList.remove('hero-anim');
        first.removeAttribute('data-hero-done');
      };
    });

  const rebuild = (withParallax: boolean) => {
    if (lean !== withParallax) return;
    lean = !withParallax;
    media.revert();
    choreograph();
  };
  choreograph();
  // the frames came too slowly long after the timeline was built (perf.ts)
  document.addEventListener(WEAK_EVENT, () => rebuild(false));
  // Zapnuté in the settings after such a pause brings the parallax back without a reload (code
  // review K9). The head script has set html[data-motion] before it tells; whether motion-toggle.ts
  // has heard it yet does not matter here
  document.addEventListener(SETTINGS_MOTION_EVENT, () => {
    if (root.dataset.motion !== 'paused') rebuild(true);
  });
}
