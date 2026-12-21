/**
 * The projection of the cinema (components/album/Cinema.astro, plan 5C, Task 2). Without this the
 * hall is a row of photos to scroll through (ADR 0009); with it Přehrát takes the hall to the whole
 * screen, the lights go down, the curtains open and the album plays, a photo every five seconds.
 *
 * What the show does is lib/kino.ts, a pure function; this only ties it to the page:
 *
 * - `data-show` on the hall is the phase, and the styles draw the lights, the curtains and the
 *   cross-fade from it alone (cinema.css). `data-shown` on a photo of the row is `now` for the one
 *   on the screen and `was` for the one fading out of it; the others are not drawn at all.
 * - One timer moves the show on: the curtains' way (as long as the styles say, `--cinema-draw`),
 *   then the time of each photo. Leaving clears it.
 * - The whole screen is the Fullscreen API on the hall. Where a browser has none for an element
 *   (an iPhone) or refuses it, the styles lay the hall over the window as it is and the page under
 *   it stops scrolling. Leaving puts the page back where it was and the focus on Přehrát; the
 *   browser's own way out of the full screen (Esc) ends the show at once.
 * - The next photo is fetched before its turn, by its `loading`, and no other (decision 6). A step
 *   back (←) fetches the one before the new place instead, so stepping back again does not meet a
 *   dark canvas; the forward fetch of the show itself stays one photo (at most two after Přehrát).
 * - Reduced motion (the system's, or Animace off in the settings, `html[data-motion="paused"]`)
 *   is `still`: everything is at once where it goes and the show waits for the visitor.
 * - The controls come and go as the bar of the landing page (bar-arrived.ts): a move of the mouse,
 *   a tap or a key brings them, three calm seconds take them away; the pointer over them, focus
 *   from the keyboard in them or the open desk holds them. Focus a click left in them goes back to
 *   the hall with them, so a later Space pauses instead of pressing that control again.
 * - While the show runs the focus stays in the hall: Tab goes round the controls (nowhere while the
 *   curtains close), the row and Přehrát are out of reach, and the page behind the hall is `inert`,
 *   for a screen reader too.
 */
import {
  PHOTO_WAIT_MS,
  SPEED,
  SPEEDS,
  step,
  type Interval,
  type Show,
  type ShowEvent,
} from '../lib/kino';
import { SHOW_ANCHOR } from '../lib/photo-id';
import { debugging } from './diag';
import { projector } from './kino-sound';
import { SETTINGS_MOTION_EVENT } from './motion-toggle';

const CALM_MS = 3000;
/** a mouse that only trembles has not moved */
const TREMOR_PX = 4;
/** a finger has to travel this far for a swipe */
const SWIPE_PX = 48;
/** a speed the desk offers, read from a radio's value */
const speedOf = (value: string | undefined): Interval | undefined =>
  SPEEDS.find((speed) => String(speed) === value);

/** how the controls come: fading in, or simply there for a key */
type Coming = 'fade' | 'at once';

/** Plays the album of the cinema on the page; importing this module does nothing by itself. */
export function initCinema(doc: Document): void {
  const win = doc.defaultView;
  const hall = doc.querySelector<HTMLElement>('.cinema');
  const reel = hall?.querySelector<HTMLElement>('.cinema__reel');
  const play = hall?.querySelector<HTMLButtonElement>('.cinema__play');
  const box = hall?.querySelector<HTMLElement>('.cinema__controls');
  const template = hall?.querySelector<HTMLTemplateElement>('.cinema__controls-template');
  if (!win || !hall || !reel || !play || !box || !template) return;
  // ?debug only: the panel is a chunk of its own (code review K1)
  if (debugging()) void import('./debug').then((m) => m.initDebug(doc));
  const root = doc.documentElement;
  const photos = [...reel.children] as HTMLElement[];
  box.append(template.content.cloneNode(true));
  const desk = box.querySelector<HTMLElement>('[popover]');
  const counter = box.querySelector('.cinema__counter');
  const toggle = box.querySelector<HTMLElement>('[data-action="toggle"]');
  /** Zvuk: off until the visitor turns it on, and heard only while the show runs */
  const speaker = box.querySelector<HTMLElement>('[data-action="sound"]');
  const hum = projector(win);
  const sounding = () => speaker?.getAttribute('aria-pressed') === 'true';
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => reduced.matches || root.dataset.motion === 'paused';
  const chosen = speedOf(
    box.querySelector<HTMLInputElement>('[name="cinema-speed"]:checked')?.value,
  );

  let show: Show = {
    phase: 'idle',
    at: 0,
    count: photos.length,
    interval: chosen ?? SPEED,
    still: still(),
  };
  /** the one timer of the show: the curtains on their way, or the photo's time on the screen */
  let timer = 0;
  /** the three calm seconds of the controls */
  let calm = 0;
  /** where the page was when Přehrát was pressed */
  let scroll = 0;
  /** the kind of the last pointer: a finger leaves a :hover behind where it tapped */
  let pointer = '';
  /** where the mouse was when it last counted */
  let last: { x: number; y: number } | undefined;
  /** what the show made inert behind the hall, to give back when it ends */
  let behind: Element[] = [];

  /** the page round the hall out of reach, or back in reach: every sibling up its ancestors */
  const shut = (shut: boolean) => {
    for (const el of behind) el.removeAttribute('inert');
    behind = [];
    if (!shut) return;
    for (let el: Element | null = hall; el && el !== doc.body; el = el.parentElement) {
      for (const sibling of el.parentElement?.children ?? []) {
        if (sibling === el || sibling.hasAttribute('inert')) continue;
        sibling.setAttribute('inert', '');
        behind.push(sibling);
      }
    }
  };

  const matches = (el: Element | null, selector: string) => {
    try {
      return !!el?.matches(selector);
    } catch {
      // a selector the browser does not know (:popover-open): nothing of the kind is there
      return false;
    }
  };
  const deskOpen = () => matches(desk, ':popover-open');
  const held = () =>
    (pointer !== 'touch' && matches(box, ':hover')) ||
    matches(box, ':has(:focus-visible)') ||
    deskOpen();

  /** how long the curtains take, and the title after them: the styles are the one place it is written */
  const styledMs = (name: string) => {
    const value = win.getComputedStyle(hall).getPropertyValue(name).trim();
    const ms = parseFloat(value) * (value.endsWith('ms') ? 1 : 1000);
    return Number.isFinite(ms) ? ms : 0;
  };

  /** what the show waits for after a tick: the next picture's end, dropped by the next arm() */
  let unwait = () => {};

  /** the picture of the photo after this one, if it has not arrived (or failed) yet */
  const pending = () => {
    const img = photos[show.at + 1]?.querySelector('img');
    return img && !img.complete ? img : undefined;
  };

  /** the one timer, set again for what comes next */
  const arm = () => {
    win.clearTimeout(timer);
    timer = 0;
    unwait();
    unwait = () => {};
    const next: ShowEvent['type'] | undefined =
      show.phase === 'opening'
        ? 'opened'
        : show.phase === 'closing'
          ? 'closed'
          : show.phase === 'playing' && !show.still
            ? 'tick'
            : undefined;
    if (!next) return;
    const ms =
      next === 'tick'
        ? show.interval * 1000
        : styledMs('--cinema-draw') + (next === 'opened' ? styledMs('--cinema-title') : 0);
    timer = win.setTimeout(() => {
      timer = 0;
      const img = next === 'tick' ? pending() : undefined;
      if (!img) return dispatch({ type: next } as ShowEvent);
      // the next photo is on its way: the tick comes when it has arrived, or failed, or after
      // PHOTO_WAIT_MS, whichever is first (once; a late end after any other arm() does nothing, the
      // listeners and the ceiling are gone)
      const go = () => {
        unwait();
        unwait = () => {};
        dispatch({ type: 'tick' });
      };
      const ceiling = win.setTimeout(go, PHOTO_WAIT_MS);
      unwait = () => {
        win.clearTimeout(ceiling);
        img.removeEventListener('load', go);
        img.removeEventListener('error', go);
      };
      img.addEventListener('load', go);
      img.addEventListener('error', go);
    }, ms);
  };

  /** the slow way nearer to the photo on the screen, held while the show is paused */
  const nearing = (li: HTMLElement | undefined) =>
    (li?.querySelector('img')?.getAnimations() ?? []).filter(
      (move) => (move as CSSTransition).transitionProperty === 'scale',
    );
  /** what the photo on the screen brings into the hall: its light, and the camera coming nearer */
  const light = () => {
    const li = photos[show.at];
    const running = show.phase === 'playing' || show.phase === 'paused';
    hall.style.setProperty('--cinema-stay', `${show.interval}s`);
    hall.style.setProperty('--cinema-at', String(show.count > 1 ? show.at / (show.count - 1) : 1));
    const colour = running ? li?.style.getPropertyValue('--cinema-light') : '';
    if (colour) hall.style.setProperty('--cinema-light', colour);
    else hall.style.removeProperty('--cinema-light');
    if (show.phase === 'playing' && !show.still && li) li.dataset.near = '';
    for (const move of nearing(li)) {
      if (show.phase === 'paused') move.pause();
      else move.play();
    }
  };

  /** the hall as the show is now; `before` is how it was */
  const draw = (before: Show) => {
    hall.dataset.show = show.phase;
    if (sounding() || before.phase !== 'idle') hum.set(sounding() && show.phase === 'playing');
    if (counter) counter.textContent = `${show.at + 1} / ${photos.length}`;
    if (before.phase === 'idle' || before.at !== show.at) {
      for (const [i, li] of photos.entries()) {
        if (i === show.at) li.dataset.shown = 'now';
        else if (i === before.at && before.phase !== 'idle') li.dataset.shown = 'was';
        else delete li.dataset.shown;
        if (!li.dataset.shown || i === show.at) delete li.dataset.near;
      }
      // the next photo comes before its turn, and only it
      const next = photos[show.at + 1]?.querySelector('img');
      if (next) next.loading = 'eager';
      // after a step back the one before the new place
      if (before.phase !== 'idle' && show.at === before.at - 1) {
        const prev = photos[show.at - 1]?.querySelector('img');
        if (prev) prev.loading = 'eager';
      }
    }
    light();
    const waits = show.phase === 'paused' || show.phase === 'end';
    for (const words of box.querySelectorAll<HTMLElement>('[data-when]')) {
      words.hidden = (words.dataset.when === 'paused') !== waits;
    }
    // the end offers to play it again; what had the focus of a key goes there
    if (show.phase === 'end' && before.phase !== 'end') {
      hall.querySelector<HTMLElement>('.cinema__again button')?.focus({ preventScroll: true });
    } else if (before.phase === 'end' && doc.activeElement?.closest('.cinema__card')) {
      hall.focus({ preventScroll: true });
    }
    // the show waits for the visitor anyway: nothing to pause
    if (show.still && toggle && toggle === doc.activeElement) {
      // Keep keyboard focus in the control strip before the first button disappears.
      box.querySelector<HTMLElement>('[data-action="prev"]')?.focus({ preventScroll: true });
    }
    if (toggle) {
      toggle.hidden = show.still;
      toggle.title = toggle.querySelector('[data-when]:not([hidden])')?.textContent?.trim() ?? '';
    }
  };

  /**
   * The hall back at rest, the page where it was and the focus on Přehrát: once the full screen is
   * left, so the hall at rest never shows on the whole screen, or at once when the page goes away
   * (a page frozen into the back-forward cache keeps what it left, and no promise after it).
   */
  const finish = (atOnce = false) => {
    win.clearTimeout(calm);
    calm = 0;
    if (deskOpen()) desk?.hidePopover();
    const done = () => {
      // the full screen may have been left already for a show that has started again since
      if (show.phase !== 'idle') return;
      // a show the tab started has no hall to go back to: the album it came from (the hall stays
      // dark meanwhile); a page being left anyway is simply put to rest
      if (straight && !atOnce && hall.dataset.album) {
        win.location.replace(hall.dataset.album);
        return;
      }
      shut(false);
      hall.dataset.show = 'idle';
      delete hall.dataset.controls;
      hall.removeAttribute('tabindex');
      for (const li of photos) {
        delete li.dataset.shown;
        delete li.dataset.near;
      }
      box.hidden = true;
      play.hidden = false;
      reel.tabIndex = 0;
      // the row stops at the photo the show was on
      const li = photos[show.at];
      if (li) {
        const left = li.getBoundingClientRect().left - reel.getBoundingClientRect().left;
        reel.scrollBy({ left, behavior: 'instant' });
      }
      win.scrollTo({ top: scroll, behavior: 'instant' });
      play.focus({ preventScroll: true });
    };
    const full = doc.fullscreenElement ? doc.exitFullscreen() : undefined;
    if (full && !atOnce) full.then(done, done);
    else {
      full?.catch(() => undefined);
      done();
    }
  };

  const dispatch = (event: ShowEvent, atOnce = false) => {
    const before = show;
    show = step(show, event);
    if (show === before) return;
    arm();
    if (show.phase === 'idle') finish(atOnce);
    else draw(before);
  };

  /** a show that began with the page (the tab Kino) ends in the album, not in the hall at rest */
  let straight = false;

  /** Přehrát: the whole screen, then the show; the request needs the press itself, so it is first */
  const start = () => {
    if (show.phase !== 'idle') return;
    scroll = win.scrollY;
    // a show that starts with the page has no press behind it: the browser would only refuse
    if (!straight && typeof hall.requestFullscreen === 'function') {
      hall.requestFullscreen().catch(() => undefined);
    }
    show = { ...show, still: still() };
    hall.tabIndex = -1;
    reel.removeAttribute('tabindex');
    box.hidden = false;
    shut(true);
    dispatch({ type: 'play' });
    play.hidden = true;
    hall.focus({ preventScroll: true });
    reveal('at once');
  };

  /** the controls come, and the three calm seconds start again */
  const reveal = (coming: Coming) => {
    if (show.phase === 'idle') return;
    if (!('controls' in hall.dataset) || coming === 'at once') {
      hall.dataset.controls = coming === 'fade' ? 'fade' : '';
    }
    calmDown();
  };
  const calmDown = () => {
    win.clearTimeout(calm);
    calm = 'controls' in hall.dataset && show.phase !== 'idle' ? win.setTimeout(hide, CALM_MS) : 0;
  };
  const hide = () => {
    calm = 0;
    // what holds them starts the calm again when it ends
    if (held()) return;
    delete hall.dataset.controls;
    // focus a click left in them (a ring would hold them) goes with them, back to the hall
    if (box.contains(doc.activeElement)) hall.focus({ preventScroll: true });
  };

  /** what Tab goes round while the show plays: the controls shown, and the speed in an open desk */
  const tabbable = () =>
    [
      ...(show.phase === 'end'
        ? hall.querySelectorAll<HTMLElement>('.cinema__card--end button')
        : []),
      ...box.querySelectorAll<HTMLElement>('.cinema__bar button, input:checked'),
    ].filter((el) => !el.closest('[hidden]') && (el.tagName === 'BUTTON' || deskOpen()));

  /** what the one button for it, and Space, do now */
  const toggled = () =>
    show.phase === 'end' ? 'play' : show.phase === 'paused' ? 'resume' : 'pause';

  const onKey = (event: KeyboardEvent) => {
    if (show.phase === 'idle') return;
    reveal('at once');
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target instanceof Element ? event.target : null;
    switch (event.key) {
      case ' ':
        // a control takes its own press
        if (target?.closest('button, input')) return;
        event.preventDefault();
        dispatch({ type: toggled() });
        return;
      case 'ArrowLeft':
      case 'ArrowRight':
        // in the desk the arrows choose the speed
        if (target?.closest('input')) return;
        event.preventDefault();
        dispatch({ type: event.key === 'ArrowLeft' ? 'prev' : 'next' });
        return;
      case 'Escape':
        // Esc closes the open desk first, by itself
        if (deskOpen()) return;
        event.preventDefault();
        dispatch({ type: 'leave' });
        return;
      case 'Tab': {
        // the curtains are closing and the controls gone: the focus stays where it is
        if (show.phase === 'closing') {
          event.preventDefault();
          return;
        }
        const stops = tabbable();
        if (stops.length === 0) return;
        event.preventDefault();
        const i = stops.indexOf(doc.activeElement as HTMLElement);
        const by = event.shiftKey ? -1 : 1;
        const to = i < 0 ? (by > 0 ? 0 : stops.length - 1) : (i + by + stops.length) % stops.length;
        stops[to]?.focus();
        return;
      }
    }
  };

  play.addEventListener('click', start);
  hall.addEventListener('click', (event) => {
    const action = (event.target as Element).closest<HTMLElement>('[data-action]')?.dataset.action;
    if (action === 'toggle') dispatch({ type: toggled() });
    else if (action === 'again') dispatch({ type: 'play' });
    else if (action === 'prev' || action === 'next' || action === 'leave')
      dispatch({ type: action });
    else if (action === 'sound' && speaker) {
      speaker.setAttribute('aria-pressed', String(!sounding()));
      hum.set(sounding() && show.phase === 'playing');
    }
  });
  box.addEventListener('change', (event) => {
    const input = event.target as HTMLInputElement;
    const interval = input.name === 'cinema-speed' ? speedOf(input.value) : undefined;
    if (interval) dispatch({ type: 'speed', interval });
  });
  doc.addEventListener('keydown', onKey);

  // a finger turns the photos, and drawn down it leaves
  let touch: { x: number; y: number } | undefined;
  hall.addEventListener(
    'touchstart',
    (event) => {
      const [first] = event.touches;
      const aside = event.target instanceof Element && event.target.closest('button, input, label');
      touch =
        first && event.touches.length === 1 && !aside
          ? { x: first.clientX, y: first.clientY }
          : undefined;
    },
    { passive: true },
  );
  hall.addEventListener(
    'touchend',
    (event) => {
      const [last] = event.changedTouches;
      if (!touch || !last || show.phase === 'idle') return;
      const [x, y] = [last.clientX - touch.x, last.clientY - touch.y];
      touch = undefined;
      if (Math.abs(x) >= SWIPE_PX && Math.abs(x) > 1.6 * Math.abs(y)) {
        dispatch({ type: x < 0 ? 'next' : 'prev' });
      } else if (y >= 2 * SWIPE_PX && y > 1.6 * Math.abs(x)) dispatch({ type: 'leave' });
    },
    { passive: true },
  );

  // the controls come as a player's do
  doc.addEventListener(
    'pointermove',
    (event) => {
      if (show.phase === 'idle' || (event.pointerType !== 'mouse' && event.pointerType !== 'pen')) {
        return;
      }
      pointer = event.pointerType;
      const here = { x: event.clientX, y: event.clientY };
      if (!last) last = here;
      else if (Math.hypot(here.x - last.x, here.y - last.y) >= TREMOR_PX) {
        last = here;
        reveal('fade');
      }
    },
    { passive: true },
  );
  doc.addEventListener(
    'pointerdown',
    (event) => {
      pointer = event.pointerType;
      last = { x: event.clientX, y: event.clientY };
      reveal('fade');
    },
    { passive: true },
  );
  // focus from a key or a screen reader shows them at once; what held them has ended
  box.addEventListener('focusin', () => reveal('at once'));
  box.addEventListener('focusout', calmDown);
  desk?.addEventListener('toggle', calmDown);

  // the browser's own way out of the full screen (Esc) ends the show at once; a full screen that
  // came after the visitor had left is left again
  doc.addEventListener('fullscreenchange', () => {
    if (doc.fullscreenElement === hall) {
      if (show.phase === 'idle') void doc.exitFullscreen().catch(() => undefined);
    } else if (!doc.fullscreenElement && show.phase !== 'idle') {
      dispatch({ type: 'leave' });
      dispatch({ type: 'closed' });
    }
  });
  // leaving the page ends the show at once, so Back finds the hall at rest
  win.addEventListener('pagehide', () => {
    dispatch({ type: 'leave' }, true);
    dispatch({ type: 'closed' }, true);
  });

  // reduced motion chosen while the show plays: it stops moving on by itself, or starts again
  const motion = () => {
    const now = still();
    if (now === show.still) return;
    const before = show;
    show = { ...show, still: now };
    if (show.phase !== 'idle') draw(before);
    arm();
  };
  reduced.addEventListener('change', motion);
  doc.addEventListener(SETTINGS_MOTION_EVENT, motion);

  hall.dataset.show = 'idle';
  play.hidden = false;
  // the tab Kino leads here with the hall's anchor: the show starts by itself. The whole screen
  // needs a press, so this show plays in the window
  if (win.location.hash === `#${SHOW_ANCHOR}`) {
    straight = true;
    start();
  }
}
