import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { initBar } from './bar-arrived';

/** an element of the fake page: it is in the bar, or in nothing */
class FakeElement extends EventTarget {
  constructor(private readonly inBar: boolean) {
    super();
  }
  closest(_selector: string) {
    return this.inBar ? this : null;
  }
  getBoundingClientRect() {
    return { bottom: 50 };
  }
}
const BAR = new FakeElement(true);
const OUTSIDE = new FakeElement(false);

/**
 * The landing page as a fake document: the bar's events go to it as to the real one (EventTarget
 * does not bubble, so the target is set on the event) and what the browser would answer about
 * :hover, a focus ring and an open popover is set by the test.
 */
function barPage({ scrollY = 0, arrivedInside = false } = {}) {
  vi.stubGlobal('Element', FakeElement);
  const state = { hover: false, ring: false, popover: false, opacity: '1' };
  const win = Object.assign(new EventTarget(), {
    scrollY,
    getComputedStyle: () => ({ opacity: state.opacity }),
    setTimeout: (...args: Parameters<typeof setTimeout>) => setTimeout(...args),
    clearTimeout: (id?: Parameters<typeof clearTimeout>[0]) => clearTimeout(id),
  });
  const data: Record<string, string> = {};
  if (arrivedInside) data.arrivedInside = '';
  const doc = Object.assign(new EventTarget(), {
    defaultView: win,
    visibilityState: 'visible',
    documentElement: { dataset: data },
    querySelector(selector: string) {
      if (selector.includes(':popover-open')) return state.popover ? BAR : null;
      if (selector.includes(':focus-visible')) return state.ring ? BAR : null;
      if (selector.includes(':hover')) return state.hover ? BAR : null;
      return BAR;
    },
  });
  initBar(doc as unknown as Document);

  const send = (to: EventTarget, type: string, target: unknown, init: object = {}) => {
    const event = new Event(type, { cancelable: true });
    let stopped = false;
    event.stopPropagation = () => (stopped = true);
    Object.defineProperty(event, 'target', { value: target });
    Object.assign(event, init);
    to.dispatchEvent(event);
    return { prevented: event.defaultPrevented, stopped };
  };
  return {
    data,
    move: (x: number, y: number, pointerType = 'mouse') =>
      send(doc, 'pointermove', OUTSIDE, { clientX: x, clientY: y, pointerType }),
    down: (target: FakeElement, init: object = {}) =>
      send(doc, 'pointerdown', target, { pointerType: 'mouse', clientX: 0, clientY: 0, ...init }),
    click: (target: FakeElement) => send(doc, 'click', target),
    key: () => send(doc, 'keydown', OUTSIDE),
    blur: (target: FakeElement) => send(doc, 'focusout', target),
    toggle: (target: FakeElement) => send(doc, 'toggle', target),
    scroll: (y: number) => {
      win.scrollY = y;
      send(win, 'scroll', win);
    },
    hover: (on: boolean) => (state.hover = on),
    ring: (on: boolean) => (state.ring = on),
    popover: (on: boolean) => (state.popover = on),
    seen: (on: boolean) => (state.opacity = on ? '1' : '0'),
    back: (fromCache: boolean) => {
      if (fromCache) {
        send(win, 'pagehide', win, { persisted: true });
        send(win, 'pageshow', win, { persisted: true });
      } else send(doc, 'visibilitychange', doc);
    },
  };
}

describe('the bar of the landing page', () => {
  let p: ReturnType<typeof barPage>;
  beforeEach(() => {
    vi.useFakeTimers();
    p = barPage();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('a move of the mouse brings the bar, three calm seconds take it away', () => {
    p.move(10, 10);
    p.move(20, 10);
    expect(p.data.barShown).toBe('fade');
    expect('barArrived' in p.data).toBe(true);
    vi.advanceTimersByTime(2999);
    expect('barShown' in p.data).toBe(true);
    vi.advanceTimersByTime(1);
    expect('barShown' in p.data).toBe(false);
    expect('barCame' in p.data).toBe(false);
  });
  it('a mouse that only trembles brings nothing', () => {
    p.move(10, 10);
    p.move(13, 10);
    expect('barShown' in p.data).toBe(false);
  });
  it('a key brings it at once', () => {
    p.key();
    expect(p.data.barShown).toBe('');
  });
  it('focus with a ring holds it, and its end starts the three seconds again', () => {
    p.key();
    p.ring(true);
    vi.advanceTimersByTime(10_000);
    expect('barShown' in p.data).toBe(true);
    p.ring(false);
    p.blur(BAR);
    vi.advanceTimersByTime(3000);
    expect('barShown' in p.data).toBe(false);
  });
  it('an open popover of the bar holds it until it closes', () => {
    p.key();
    p.popover(true);
    vi.advanceTimersByTime(10_000);
    expect('barShown' in p.data).toBe(true);
    p.popover(false);
    p.toggle(BAR);
    vi.advanceTimersByTime(3000);
    expect('barShown' in p.data).toBe(false);
  });
  it('a tap where the bar cannot be seen brings it and presses nothing, once', () => {
    p.seen(false);
    p.down(OUTSIDE, { pointerType: 'touch', isPrimary: true, button: 0 });
    expect(p.data.barShown).toBe('fade');
    expect(p.click(BAR)).toEqual({ prevented: true, stopped: true });
    expect(p.click(BAR)).toEqual({ prevented: false, stopped: false });
  });
  it('a right button arms nothing', () => {
    p.seen(false);
    p.down(OUTSIDE, { button: 2, isPrimary: true });
    expect(p.click(BAR).prevented).toBe(false);
  });
  it('below the top the bar stays and leaves no timer behind', () => {
    // Z11
    p.move(10, 10);
    p.move(20, 10);
    p.scroll(120);
    vi.advanceTimersByTime(10_000);
    expect('barShown' in p.data).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
    p.scroll(0);
    vi.advanceTimersByTime(3000);
    expect('barShown' in p.data).toBe(false);
  });
  it('a page from another page of the site has it at once, a reload below the top as a scroll', () => {
    expect(barPage({ arrivedInside: true }).data.barShown).toBe('');
    expect(barPage({ scrollY: 200 }).data.barShown).toBe('fade');
  });
  it('Back out of the cache brings it at once, a tab shown again does not', () => {
    p.back(false);
    expect('barShown' in p.data).toBe(false);
    vi.runAllTimers();
    p.back(true);
    expect(p.data.barShown).toBe('');
  });
});
