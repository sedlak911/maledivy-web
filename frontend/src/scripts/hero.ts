/**
 * The hero's one choreography (DESIGN.md § Motion, ADR 0002). Everything here only adds movement:
 * without this script the collage stands complete, and so it does under reduced motion, because
 * this branch of matchMedia never runs there. CSS loops write translate, rotate and scale; this
 * writes transform, so the two simply add up.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motionPaused } from './motion-toggle';

/** where each layer ends, from the table in DESIGN.md */
const LAYERS: [string, gsap.TweenVars][] = [
  ['.hero-sky', { yPercent: -8, scale: 1.05 }],
  ['.hero-sun', { yPercent: -45, xPercent: 15, scale: 1.3 }],
  ['.hero-sea', { yPercent: 10, scale: 1.15 }],
  ['.hero-beach', { yPercent: 60, scale: 1.5 }],
  ['.hero-palm--left', { xPercent: -90, scale: 1.8, rotation: -8 }],
  ['.hero-palm--right', { xPercent: 90, scale: 1.8, rotation: 8 }],
  ['.hero-clouds', { yPercent: -60, scale: 1.4 }],
];

const first = document.querySelector<HTMLElement>('.first-screen');

if (first?.querySelector('.hero')) {
  gsap.registerPlugin(ScrollTrigger);
  // a hiding address bar is not a new layout: no refresh, no jump
  ScrollTrigger.config({ ignoreMobileResize: true });

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const root = document.documentElement;
    root.classList.add('hero-anim');

    const scrub = parseFloat(getComputedStyle(root).getPropertyValue('--hero-scrub'));
    /** the top edge of the sheet reaches the top of the window; whole pixels, or a scroll position
        could never get there and the loops would run on behind the sheet */
    const trackEnd = () =>
      Math.floor(
        first.getBoundingClientRect().bottom +
          window.scrollY +
          parseFloat(getComputedStyle(first).marginBlockEnd),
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
    for (const [selector, end] of LAYERS) timeline.to(selector, end, 0);
    timeline.to('.hero-group--back', { autoAlpha: 0, duration: 0.15 }, 0.85);
    // gone by 92 %: the beach must never lie over what the visitor came to read
    timeline.to('.hero-group--front', { autoAlpha: 0, duration: 0.06 }, 0.86);

    const trigger = timeline.scrollTrigger!;

    /** where the page is right now: ScrollTrigger measures later and updates on the next tick */
    const settle = () => {
      const progress = gsap.utils.clamp(0, 1, window.scrollY / trackEnd());
      trigger.getTween()?.progress(1);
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

    /** a link reached with Tab must not stay behind the beach (WCAG 2.4.11) */
    const onFocus = (event: FocusEvent) => {
      const target = event.target;
      if (!(target instanceof Element) || !target.closest('.sheet')) return;
      if (!target.matches(':focus-visible') || window.scrollY >= trigger.end) return;
      window.scrollTo({ top: trigger.end, behavior: 'instant' });
      target.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      settle();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('focusin', onFocus);

    /** a tap on a palm shakes it; its coconuts fall the first time only (ADR 0006) */
    const stagger = parseFloat(getComputedStyle(root).getPropertyValue('--stagger')) / 1000;
    const shaken = new WeakSet<Element>();
    const onTap = (event: Event) => {
      const palm = event.target instanceof Element ? event.target.closest('.hero-palm') : null;
      if (!palm || motionPaused()) return;
      gsap.to(palm.querySelector('.hero-palm__trunk'), {
        keyframes: { x: [-2, 2, -2, 2, 0] },
        duration: 0.5,
        overwrite: 'auto',
      });
      gsap.to(palm.querySelector('.hero-palm__crown'), {
        keyframes: { rotation: [-5, 5, -5, 5, 0] },
        duration: 0.5,
        overwrite: 'auto',
      });
      if (shaken.has(palm)) return;
      shaken.add(palm);
      gsap.to(palm.querySelectorAll('.hero-palm__coconut'), {
        y: () => window.innerHeight * 1.5,
        rotation: 180,
        autoAlpha: 0,
        duration: 1.5,
        ease: 'power2.in',
        stagger,
      });
    };
    const front = document.querySelector('.hero-group--front');
    front?.addEventListener('click', onTap);

    return () => {
      watching = false;
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('focusin', onFocus);
      front?.removeEventListener('click', onTap);
      root.classList.remove('hero-anim');
      first.removeAttribute('data-hero-done');
    };
  });
}
