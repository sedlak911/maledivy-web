import { afterEach, describe, expect, it, vi } from 'vitest';
import { run } from './run';

describe('run', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('a step that throws does not stop the next', () => {
    const told = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const ran: string[] = [];
    run([
      ['first', () => void ran.push('first')],
      [
        'broken',
        () => {
          throw new Error('no hero today');
        },
      ],
      ['last', () => void ran.push('last')],
    ]);
    expect(ran).toEqual(['first', 'last']);
    expect(told).toHaveBeenCalledOnce();
    expect(String(told.mock.calls[0]![0])).toContain('broken');
  });

  it('a step that rejects does not stop the next', async () => {
    const told = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const ran: string[] = [];
    run([
      ['broken', () => Promise.reject(new Error('no weather today'))],
      ['last', () => void ran.push('last')],
    ]);
    expect(ran).toEqual(['last']);
    // the rejection is told once it has come, and nothing is left unhandled
    await new Promise((settle) => setTimeout(settle));
    expect(told).toHaveBeenCalledOnce();
    expect(String(told.mock.calls[0]![0])).toContain('broken');
  });
});

/** a page as WebKit hands it to a module script: a stylesheet on its way has no sheet yet */
function page(sheets: Array<'here' | 'on its way'>, readyState = 'interactive') {
  const links = sheets.map((state) =>
    Object.assign(new EventTarget(), { sheet: state === 'here' ? {} : null }),
  );
  const view = new EventTarget();
  const doc = { readyState, defaultView: view, querySelectorAll: () => links };
  return { doc: doc as unknown as Document, links, view };
}

const settled = () => new Promise((settle) => setTimeout(settle));

describe('styles that come after the script', () => {
  it('the steps wait for the last of them (Safari, 2026-12-26: palms over the words)', async () => {
    const { doc, links } = page(['here', 'on its way', 'on its way']);
    const ran: string[] = [];
    run([['hero', () => void ran.push('hero')]], doc);
    await settled();
    expect(ran, 'before any has come').toEqual([]);
    links[1]!.dispatchEvent(new Event('load'));
    await settled();
    expect(ran, 'with one still missing').toEqual([]);
    links[2]!.dispatchEvent(new Event('load'));
    await settled();
    expect(ran).toEqual(['hero']);
  });

  it('one that fails, or that is never told of, does not hold the page back', async () => {
    for (const release of [
      ({ links }: ReturnType<typeof page>) => links[0]!.dispatchEvent(new Event('error')),
      ({ view }: ReturnType<typeof page>) => view.dispatchEvent(new Event('load')),
    ]) {
      const waiting = page(['on its way']);
      const ran: string[] = [];
      run([['hero', () => void ran.push('hero')]], waiting.doc);
      await settled();
      expect(ran).toEqual([]);
      release(waiting);
      await settled();
      expect(ran).toEqual(['hero']);
    }
  });

  it('with the styles there, or the page loaded without them, the steps start at once', () => {
    for (const { doc } of [page(['here']), page([]), page(['on its way'], 'complete')]) {
      const ran: string[] = [];
      run([['hero', () => void ran.push('hero')]], doc);
      expect(ran).toEqual(['hero']);
    }
  });
});
