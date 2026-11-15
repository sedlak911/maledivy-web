import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import {
  chosenOver,
  type LightingMode,
  MODE_KEY,
  OVERRIDE_KEY,
  resolveLighting,
} from '../src/scripts/lighting';
import { MOTION_KEY } from '../src/scripts/motion-toggle';
import { clockPhaseOf, NOTICE_KEY, seasonOf, SUNRISE, SUNSET } from '../src/scripts/weather';

const source = readFileSync(new URL('../src/scripts/head.inline.js', import.meta.url), 'utf8');

/** runs the head script at a given time and returns what it set on <html> and in the storage */
function run(
  time: string,
  stored: Record<string, string> = {},
  /** how the visitor came: the type of the navigation and the referrer */
  came?: { type?: string; referrer: string },
) {
  vi.useFakeTimers({ now: new Date(time) });
  const dataset: Record<string, string> = {};
  const storage = { ...stored };
  new Function('document', 'localStorage', 'addEventListener', 'performance', 'location', source)(
    { documentElement: { dataset }, referrer: came?.referrer ?? '' },
    {
      getItem: (key: string) => storage[key] ?? null,
      setItem: (key: string, value: string) => {
        storage[key] = value;
      },
      removeItem: (key: string) => {
        delete storage[key];
      },
    },
    () => undefined,
    // the type undefined is a browser that does not tell
    { getEntriesByType: () => [{ type: came?.type }] },
    { origin: 'https://maledivy.example' },
  );
  vi.useRealTimers();
  return Object.assign(dataset, { storage });
}

describe('the head script', () => {
  it('marks a visit from another page of the site, and only by a link or Back', () => {
    const noon = new Date(2026, 5, 15, 12).toISOString();
    const inside = 'https://maledivy.example/o-nas/';
    const from = (type: string | undefined, referrer: string) =>
      'arrivedInside' in run(noon, {}, { type, referrer });
    expect(from('navigate', inside)).toBe(true);
    expect(from('back_forward', inside)).toBe(true);
    // a reload keeps the referrer and plays the intro again
    expect(from('reload', inside)).toBe(false);
    // Back always counts: the entry has been seen, whatever its own referrer
    expect(from('back_forward', '')).toBe(true);
    expect(from('back_forward', 'https://example.org/')).toBe(true);
    expect(from('prerender', inside)).toBe(false);
    expect(from('navigate', 'https://example.org/o-nas/')).toBe(false);
    expect(from('navigate', 'https://maledivy.example.evil.org/')).toBe(false);
    expect(from('navigate', '')).toBe(false);
    // a browser that does not tell the type leaves the intro on
    expect(from(undefined, inside)).toBe(false);
  });

  it.each(Array.from({ length: 12 }, (_, month) => month))(
    'agrees with the page on the season of month %i',
    (month) => {
      const date = new Date(2026, month, 15, 12);
      expect(run(date.toISOString()).season).toBe(seasonOf(date));
    },
  );

  // a page that catches up later (weather.ts, code review K7) keeps a copy of the head's table
  it('has the same sunrise and sunset as the page, to the minute', () => {
    const head = readFileSync(new URL('../src/scripts/head.source.ts', import.meta.url), 'utf8');
    const table = (name: string) =>
      JSON.parse(head.match(new RegExp(`const ${name} = (\\[[^\\]]*\\])`))![1]!);
    expect(table('SUNRISE')).toEqual(SUNRISE);
    expect(table('SUNSET')).toEqual(SUNSET);
  });

  // and works the phase out by the same rule
  it.each(Array.from({ length: 12 }, (_, month) => month))(
    'agrees with the page on the phase every quarter of an hour of month %i',
    (month) => {
      for (let minutes = 0; minutes < 24 * 60; minutes += 15) {
        const date = new Date(2026, month, 15, 0, minutes);
        expect(run(date.toISOString()).phase, date.toString()).toBe(clockPhaseOf(date));
      }
    },
  );

  it('is dark in a midnight of any month and light at noon', () => {
    for (let month = 0; month < 12; month++) {
      expect(run(new Date(2026, month, 15, 0).toISOString()).lighting).toBe('night');
      expect(run(new Date(2026, month, 15, 12).toISOString()).lighting).toBe('day');
    }
  });

  it('and lighting.ts agree', () => {
    const noon = new Date(2026, 5, 15, 12);
    const midnight = new Date(2026, 5, 15, 0);
    const modes: LightingMode[] = ['auto', 'den', 'noc'];
    for (const [date, clockNight] of [
      [noon, false],
      [midnight, true],
    ] as const) {
      const now = date.getTime();
      for (const mode of modes) {
        const base = mode === 'den' ? 'd' : mode === 'noc' ? 'n' : clockNight ? 'n' : 'd';
        const overrides = [
          null,
          'd' + base + (now - 3.6e6),
          'n' + base + (now - 3.6e6),
          'd' + (base === 'd' ? 'n' : 'd') + (now - 3.6e6),
          'n' + base + (now - 6e7 - 1),
          'n' + base + (now - 6e7),
          'n' + base + (now - 6e7 + 1),
          'x' + base + (now - 3.6e6),
          'n' + base + 'abc',
          'zz',
        ];
        for (const override of overrides) {
          const stored: Record<string, string> = {};
          if (mode !== 'auto') stored['lighting-mode'] = mode;
          if (override !== null) stored.lighting = override;
          const dataset = run(date.toISOString(), stored);
          expect(dataset.lighting, `${mode} ${clockNight} ${override}`).toBe(
            resolveLighting({ mode, clockNight, override, now }),
          );
          expect(dataset.lightingMode).toBe(mode);
          expect('lightingChosen' in dataset, `${mode} ${clockNight} ${override}`).toBe(
            chosenOver(override, base, now) !== null,
          );
        }
      }
    }
  });

  it('the head and the page keep the same storage keys', () => {
    for (const key of [MODE_KEY, OVERRIDE_KEY, MOTION_KEY, NOTICE_KEY])
      expect(source, key).toMatch(new RegExp(`["']${key}["']`));
  });

  it('old and broken stored values fall back safely', () => {
    const noon = new Date(2026, 5, 15, 12).toISOString();
    const broken = run(noon, { 'lighting-mode': 'x' });
    expect(broken.lightingMode).toBe('auto');
    expect(broken.lighting).toBe('day');
    // a notice id from before the list was a list stays closed
    expect(run(noon, { 'notice-closed': 'oznameni-2027' }).noticeClosed).toBe('oznameni-2027');
    expect(run(noon, { 'notice-closed': 'a b' }).noticeClosed).toBe('a b');
    const garbage = run(noon, { lighting: 'zz' });
    expect(garbage.lighting).toBe('day');
    expect(garbage.storage.lighting).toBeFalsy();
  });

  it('a stored pause is on before the first paint', () => {
    const noon = new Date(2026, 5, 15, 12).toISOString();
    expect(run(noon, { 'motion-paused': '1' }).motion).toBe('paused');
    expect(run(noon, { 'motion-paused': '0' }).motion).toBeUndefined();
    expect(run(noon).motion).toBeUndefined();
  });
});

/**
 * the head script on a page with both copies of the settings (the bar, the phone's menu): what a
 * change in one of them does to <html>, the storage and the other copy. A storage `blocked` throws
 * on every call, as a private window or storage switched off does
 */
function page(time: string, stored: Record<string, string> = {}, { blocked = false } = {}) {
  vi.useFakeTimers({ now: new Date(time) });
  const dataset: Record<string, string> = {};
  const storage: Record<string, string> = { ...stored };
  const listeners: Record<string, ((event: object) => void)[]> = {};
  const events: { type: string; detail: unknown }[] = [];
  const copy = () => {
    const form = {
      matches: (selector: string) => selector === 'form[data-settings]',
      vzhled: { value: '' },
      animace: { value: '' },
    };
    return form;
  };
  const forms = [copy(), copy()];
  const refuse = () => {
    throw new DOMException('The operation is insecure.', 'SecurityError');
  };
  /** the page's <main>: whether it may take focus, and how it was last given it */
  const main = {
    tabIndex: 0,
    focused: undefined as FocusOptions | undefined,
    focus(options?: FocusOptions) {
      this.focused = options ?? {};
    },
  };
  new Function('document', 'localStorage', 'addEventListener', source)(
    {
      documentElement: { dataset },
      querySelector: (selector: string) => (selector === 'main' ? main : null),
      querySelectorAll: (selector: string) => (selector === 'form[data-settings]' ? forms : []),
      dispatchEvent: (event: CustomEvent) => {
        events.push({ type: event.type, detail: event.detail });
        return true;
      },
    },
    blocked
      ? { getItem: refuse, setItem: refuse, removeItem: refuse }
      : {
          getItem: (key: string) => storage[key] ?? null,
          setItem: (key: string, value: string) => {
            storage[key] = String(value);
          },
          removeItem: (key: string) => {
            delete storage[key];
          },
        },
    (type: string, listener: (event: object) => void) => {
      (listeners[type] ??= []).push(listener);
    },
  );
  const fire = (type: string, event: object) => {
    for (const listener of listeners[type] ?? []) listener(event);
  };
  /**
   * a choice in the first copy, as the browser reports it: a click on the radio, which comes on its
   * words, on its label, by the arrow keys and on a radio that is checked already
   */
  const choose = (name: 'vzhled' | 'animace', value: string) => {
    forms[0]![name].value = value;
    fire('click', { target: { name, value, form: forms[0] } });
  };
  return { dataset, storage, events, forms, main, fire, choose, done: () => vi.useRealTimers() };
}

describe('the settings in the head script', () => {
  const noon = new Date(2026, 5, 15, 12);

  it('a look chosen in the settings is the new base and forgets the sun', () => {
    // a fresh click on the sun has made this noon a night
    const p = page(noon.toISOString(), { lighting: `nd${noon.getTime() - 60_000}` });
    expect(p.dataset.lighting).toBe('night');
    expect('lightingChosen' in p.dataset).toBe(true);

    p.choose('vzhled', 'den');
    expect(p.dataset.lighting).toBe('day');
    expect(p.dataset.lightingMode).toBe('den');
    expect(p.storage['lighting-mode']).toBe('den');
    expect(p.storage.lighting, "the sun's choice is gone").toBeUndefined();
    expect('lightingChosen' in p.dataset, 'the weather may move the look again').toBe(false);

    p.choose('vzhled', 'noc');
    expect(p.dataset.lighting).toBe('night');
    expect(p.storage['lighting-mode']).toBe('noc');

    p.choose('vzhled', 'auto');
    expect(p.dataset.lighting).toBe('day');
    expect(p.dataset.lightingMode).toBe('auto');
    expect('lighting-mode' in p.storage, 'by the sun is no stored mode at all').toBe(false);
    p.done();
  });

  it('Podle slunce follows the real sun the page knows, not only the table', () => {
    const p = page(noon.toISOString(), { 'lighting-mode': 'den' });
    // the weather has found the sun already down (weather.ts sets the phase from it)
    p.dataset.phase = 'night';
    p.choose('vzhled', 'auto');
    expect(p.dataset.lighting).toBe('night');
    p.done();
  });

  it('a click on the sun after a choice keeps the new base', () => {
    const p = page(noon.toISOString());
    p.choose('vzhled', 'noc');
    p.fire('click', {
      target: { closest: (s: string) => (s === '[data-lighting-toggle]' ? {} : null) },
    });
    expect(p.dataset.lighting).toBe('day');
    expect(p.storage.lighting?.slice(0, 2), 'a day chosen over the night base').toBe('dn');
    p.done();
  });

  it('Vypnuté and Zapnuté pause the loops, remember it and tell the hero', () => {
    const p = page(noon.toISOString());
    p.choose('animace', 'off');
    expect(p.dataset.motion).toBe('paused');
    expect(p.storage['motion-paused']).toBe('1');
    p.choose('animace', 'on');
    expect(p.dataset.motion).toBeUndefined();
    expect(p.storage['motion-paused']).toBe('0');
    // the event carries nothing: the state is data-motion, set before it
    expect(p.events.map((event) => event.type)).toEqual(['settings:motion', 'settings:motion']);
    p.done();
  });

  it('both copies show what the page holds, after a change and when opened', () => {
    const p = page(noon.toISOString(), { 'lighting-mode': 'noc', 'motion-paused': '1' });
    p.fire('beforetoggle', { newState: 'open' });
    for (const form of p.forms) {
      expect(form.vzhled.value).toBe('noc');
      expect(form.animace.value).toBe('off');
    }
    p.choose('vzhled', 'den');
    p.choose('animace', 'on');
    expect(p.forms[1]!.vzhled.value, 'the other copy follows').toBe('den');
    expect(p.forms[1]!.animace.value).toBe('on');
    // a weak browser has paused the loops by itself since (motion-toggle.ts): opened, they say so
    p.dataset.motion = 'paused';
    p.fire('beforetoggle', { newState: 'open' });
    for (const form of p.forms) expect(form.animace.value).toBe('off');
    p.done();
  });

  it('the look chosen again still forgets the sun', () => {
    // by the sun, and a fresh click on the sun has made this noon a night
    const p = page(noon.toISOString(), { lighting: `nd${noon.getTime() - 60_000}` });
    expect(p.dataset.lighting).toBe('night');
    // Podle slunce shows checked, and the visitor taps it once more
    p.choose('vzhled', 'auto');
    expect(p.dataset.lighting).toBe('day');
    expect(p.storage.lighting).toBeUndefined();
    expect('lightingChosen' in p.dataset).toBe(false);
    // and so for a fixed mode: Den, a night from the sun, Den again
    p.choose('vzhled', 'den');
    p.fire('click', {
      target: { closest: (s: string) => (s === '[data-lighting-toggle]' ? {} : null) },
    });
    expect(p.dataset.lighting).toBe('night');
    p.choose('vzhled', 'den');
    expect(p.dataset.lighting).toBe('day');
    expect(p.storage.lighting).toBeUndefined();
    p.done();
  });

  it('a click outside the settings, or on a label or a legend in them, changes nothing', () => {
    const p = page(noon.toISOString());
    p.fire('click', {
      target: { name: 'vzhled', value: 'noc', form: { matches: () => false } },
    });
    p.fire('click', { target: { name: 'x', value: 'y', form: null } });
    // a label, a legend and a fieldset have the form, but no value: the radio gets its own click
    p.fire('click', { target: { form: p.forms[0] } });
    expect(p.dataset.lightingMode).toBe('auto');
    expect(p.dataset.motion).toBeUndefined();
    expect(p.storage).toEqual({});
    expect(p.events).toEqual([]);
    p.done();
  });

  // code review Z21: SiteSettings.astro gives every copy both groups, but a copy without one must
  // not throw on load, on every opening and after every choice, nor leave the copies after it
  it('a copy of the settings without one of the groups shows the one it has', () => {
    const p = page(noon.toISOString(), { 'lighting-mode': 'noc', 'motion-paused': '1' });
    // the bar's copy has lost Vzhled, the menu's has lost Animace
    delete (p.forms[0] as Partial<(typeof p.forms)[0]>).vzhled;
    delete (p.forms[1] as Partial<(typeof p.forms)[1]>).animace;
    expect(() => p.fire('beforetoggle', { newState: 'open' })).not.toThrow();
    expect(p.forms[0]!.animace.value).toBe('off');
    expect(p.forms[1]!.vzhled.value).toBe('noc');
    expect(() => p.choose('animace', 'on')).not.toThrow();
    expect(p.dataset.motion).toBeUndefined();
    expect(p.forms[0]!.animace.value).toBe('on');
    expect(() => p.fire('DOMContentLoaded', {})).not.toThrow();
    p.done();
  });
});

/** a click on the close button of a notice: the strip at the top, or Rozumím of the cookie note */
const closeNotice = (id: string) => ({
  target: {
    closest: (selector: string) =>
      selector === '[data-notice-close]' ? { dataset: { noticeClose: id } } : null,
  },
});

describe('a notice closed in the head script', () => {
  const noon = new Date(2026, 5, 15, 12);

  it('closes apart from the others and keeps them all', () => {
    const p = page(noon.toISOString(), { 'notice-closed': 'oznameni-2027' });
    p.fire('click', closeNotice('cookies'));
    expect(p.dataset.noticeClosed).toBe('oznameni-2027 cookies');
    expect(p.storage['notice-closed']).toBe('oznameni-2027 cookies');
    p.done();
  });

  // the button that had the focus is gone: focus goes on to the page, not back to <body>, and the
  // window stays where the visitor had it
  it('gives the focus to the page', () => {
    const p = page(noon.toISOString());
    expect(p.main.focused).toBeUndefined();
    p.fire('click', closeNotice('cookies'));
    expect(p.main.tabIndex, 'focusable by a script, never by Tab').toBe(-1);
    expect(p.main.focused).toEqual({ preventScroll: true });
    p.done();
  });
});

/**
 * code review Z2: a page back out of the browser's back/forward cache (pageshow, persisted) is a
 * page loaded: whatever the visitor chose on another page meanwhile holds on it too, on every page
 * of the site, before the page shows again and without a cross-fade
 */
describe('a page back out of the cache in the head script', () => {
  const noon = new Date(2026, 5, 15, 12);
  const back = { persisted: true };

  it('takes up the look, the motion and the notices chosen on another page', () => {
    const p = page(noon.toISOString());
    expect(p.dataset).toMatchObject({ lighting: 'day', lightingMode: 'auto' });
    // on another page: Noc, Vypnuté, and Rozumím of the cookie note
    Object.assign(p.storage, {
      'lighting-mode': 'noc',
      'motion-paused': '1',
      'notice-closed': 'oznameni-2027 cookies',
    });
    // an ordinary load ends with a pageshow too: the head has read it all already
    p.fire('pageshow', { persisted: false });
    expect(p.dataset.lighting).toBe('day');
    p.fire('pageshow', back);
    expect(p.dataset).toMatchObject({
      lighting: 'night',
      lightingMode: 'noc',
      motion: 'paused',
      noticeClosed: 'oznameni-2027 cookies',
    });
    // both copies of the settings say so, even where no popover opens them
    for (const form of p.forms)
      expect([form.vzhled.value, form.animace.value]).toEqual(['noc', 'off']);
    // and back again on the other page: Podle slunce, Zapnuté
    delete p.storage['lighting-mode'];
    p.storage['motion-paused'] = '0';
    p.fire('pageshow', back);
    expect(p.dataset.lighting).toBe('day');
    expect(p.dataset.lightingMode).toBe('auto');
    expect(p.dataset.motion).toBeUndefined();
    for (const form of p.forms)
      expect([form.vzhled.value, form.animace.value]).toEqual(['auto', 'on']);
    // a page shown again is a page loaded: the look is simply there, no cross-fade
    expect(p.events).toEqual([]);
    p.done();
  });

  it('counts a choice of the sun as a load does: over the same base and while it lasts', () => {
    const p = page(noon.toISOString());
    // a click on the sun on another page a minute ago: a night over the day of the clock
    p.storage.lighting = `nd${noon.getTime() - 60_000}`;
    p.fire('pageshow', back);
    expect(p.dataset.lighting).toBe('night');
    expect('lightingChosen' in p.dataset).toBe(true);
    // a choice made over another base does not count, and is forgotten
    p.storage.lighting = `dn${noon.getTime() - 60_000}`;
    p.fire('pageshow', back);
    expect(p.dataset.lighting).toBe('day');
    expect('lightingChosen' in p.dataset, 'the weather may move the look again').toBe(false);
    expect(p.storage.lighting).toBeUndefined();
    // a fresh one on this page lapses in the cache: back 17 hours later, it is the clock's look
    p.fire('click', {
      target: { closest: (s: string) => (s === '[data-lighting-toggle]' ? {} : null) },
    });
    expect(p.dataset.lighting).toBe('night');
    vi.setSystemTime(new Date(2026, 5, 16, 5));
    p.fire('pageshow', back);
    expect(p.dataset.lighting).toBe('day');
    expect('lightingChosen' in p.dataset).toBe(false);
    expect(p.storage.lighting).toBeUndefined();
    p.done();
  });

  it('works the clock out anew: a page left at noon and back at night is night', () => {
    const p = page(noon.toISOString());
    expect(p.dataset).toMatchObject({ lighting: 'day', phase: 'day', season: 'summer' });
    vi.setSystemTime(new Date(2026, 5, 15, 23));
    p.fire('pageshow', back);
    expect(p.dataset).toMatchObject({ lighting: 'night', phase: 'night', season: 'summer' });
    // and Podle slunce chosen there is the clock of now
    p.choose('vzhled', 'auto');
    expect(p.dataset.lighting).toBe('night');
    p.done();
  });

  it('keeps a pause a weak browser gave itself while the visitor has not chosen', () => {
    const p = page(noon.toISOString(), {});
    // motion-toggle.ts paused the loops by itself (data-motion-auto), nothing is stored
    p.dataset.motion = 'paused';
    p.fire('pageshow', back);
    expect(p.dataset.motion).toBe('paused');
    p.done();
  });

  it('with the storage emptied reads it as a load would, and keeps the pause and the notices', () => {
    const p = page(noon.toISOString());
    p.choose('vzhled', 'noc');
    p.choose('animace', 'off');
    p.fire('click', closeNotice('cookies'));
    // the storage is there but empty (the visitor has cleared the site's data): no mode is stored,
    // so the look is by the sun as on a load; no pause and no list stored says nothing new of them
    for (const key of Object.keys(p.storage)) delete p.storage[key];
    p.fire('pageshow', back);
    expect(p.dataset).toMatchObject({
      lightingMode: 'auto',
      lighting: 'day',
      motion: 'paused',
      noticeClosed: 'cookies',
    });
    p.done();
  });

  // storage that throws can tell nothing at all: Back keeps what was chosen on the page, as the
  // landing's weather.ts always did, and does not work the clock out anew either
  it('with the storage blocked keeps the look, the sun and the rest chosen on the page', () => {
    // at midnight, so that the clock's night would show if the sun's day were lost
    const p = page(new Date(2026, 5, 15, 0).toISOString(), {}, { blocked: true });
    p.choose('vzhled', 'noc');
    p.choose('animace', 'off');
    p.fire('click', closeNotice('cookies'));
    // a click on the sun over the night: a day of its own, held only by the page
    p.fire('click', {
      target: { closest: (s: string) => (s === '[data-lighting-toggle]' ? {} : null) },
    });
    const chosen = {
      lightingMode: 'noc',
      lighting: 'day',
      lightingChosen: '',
      motion: 'paused',
      noticeClosed: 'cookies',
    };
    expect(p.dataset).toMatchObject(chosen);
    p.fire('pageshow', back);
    expect(p.dataset).toMatchObject(chosen);
    for (const form of p.forms)
      expect([form.vzhled.value, form.animace.value]).toEqual(['noc', 'off']);
    p.done();
  });
});
