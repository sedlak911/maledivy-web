import { afterEach, describe, expect, it, vi } from 'vitest';
import { onShownAgain } from './shown-again';

/** a window and a document that only dispatch what a test sends, as a browser would on Back */
function page() {
  const win = new EventTarget();
  const doc = Object.assign(new EventTarget(), { visibilityState: 'visible' });
  const transition = (type: string, persisted: boolean) =>
    win.dispatchEvent(Object.assign(new Event(type), { persisted }));
  const visible = (state: 'visible' | 'hidden') => {
    doc.visibilityState = state;
    doc.dispatchEvent(new Event('visibilitychange'));
  };
  return { win, doc, transition, visible };
}

describe('onShownAgain', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('Back out of the cache runs it once, and says so', () => {
    vi.useFakeTimers();
    const { win, doc, transition, visible } = page();
    const runs: boolean[] = [];
    onShownAgain((fromCache) => runs.push(fromCache), win, doc);
    transition('pagehide', true);
    visible('hidden');
    // Chrome: the page is visible again first, and then shown
    visible('visible');
    transition('pageshow', true);
    expect(runs).toEqual([true]);
    // another browser may tell it the other way round
    vi.runAllTimers();
    transition('pagehide', true);
    visible('hidden');
    transition('pageshow', true);
    visible('visible');
    expect(runs).toEqual([true, true]);
  });

  it('a tab shown again runs it, not out of the cache', () => {
    vi.useFakeTimers();
    const { win, doc, visible } = page();
    const runs: boolean[] = [];
    onShownAgain((fromCache) => runs.push(fromCache), win, doc);
    visible('hidden');
    expect(runs).toEqual([]);
    visible('visible');
    vi.runAllTimers();
    visible('hidden');
    visible('visible');
    expect(runs).toEqual([false, false]);
  });

  it('the first showing of a page does not run it', () => {
    const { win, doc, transition } = page();
    const runs: boolean[] = [];
    onShownAgain((fromCache) => runs.push(fromCache), win, doc);
    transition('pageshow', false);
    expect(runs).toEqual([]);
  });
});
