/**
 * The panel of ?debug (code review K1): what a parent's phone says about the page, readable on the
 * page and copied as JSON for an e-mail. Loaded by a dynamic import on the landing page and in the
 * cinema, only while debugging (diag.ts), so a visit without ?debug pays nothing for it.
 *
 * The panel is built with DOM calls and styled by a linked file (styles/debug.css, put in the head
 * as a <link> from its ?url). Imported as a stylesheet it would be Astro's to inline into the HTML
 * of every page that can load this module, which is what a visit without ?debug must not pay. The switches of the address (faze, svetlo, sezona, pocasi,
 * cas=HH:MM, pohyb=0|1, slaby=1) are the scene of scripts/scene.ts, the one the dev toolbar and the lab hero use.
 */
import { ladeni } from '../i18n/cs.json';
import stylesheet from '../styles/debug.css?url';
import { debugging, recentErrors } from './diag';
import { browserSigns } from './perf';
import { sceneFromQuery } from './scene';
import { applyScene } from './scene-dom';

const ATTRIBUTES = [
  'data-lighting',
  'data-phase',
  'data-season',
  'data-motion',
  'data-motion-auto',
  'data-frame-ms',
] as const;
const HERO_ATTRIBUTES = ['data-weather-state', 'data-weather'] as const;
const REFRESH_MS = 2000;

type Pairs = Record<string, string>;

/** the value of each attribute on the element, an empty string for a bare one, `–` for none */
function attributes(el: Element | null, names: readonly string[]): Pairs {
  return Object.fromEntries(names.map((name) => [name, el?.getAttribute(name) ?? '–']));
}

/** how old the reading of the weather is, in minutes, from the file the hero reads */
async function weatherAge(hero: HTMLElement | null): Promise<number | null> {
  const source = hero?.dataset.weatherSource;
  if (!source) return null;
  try {
    const json: unknown = await (await fetch(source)).json();
    const at = (json as { cas?: unknown }).cas;
    return typeof at === 'number' && Number.isFinite(at)
      ? Math.round((Date.now() / 1000 - at) / 60)
      : null;
  } catch {
    return null;
  }
}

/** minutes, or a word for what has no honest number: a file from the future (a clock apart) */
function ageShown(minutes: number | null): string {
  if (minutes === null) return ladeni.neznamo;
  return minutes < 0 ? ladeni.vBudoucnu : String(minutes);
}

function text(tag: string, content: string, doc: Document): HTMLElement {
  const el = doc.createElement(tag);
  el.textContent = content;
  return el;
}

function list(pairs: Pairs, doc: Document): HTMLElement {
  const dl = doc.createElement('dl');
  for (const [key, value] of Object.entries(pairs)) {
    dl.append(text('dt', key, doc), text('dd', value, doc));
  }
  return dl;
}

/** Shows the panel; the scene of the address is played first. Importing this does nothing. */
export function initDebug(doc: Document = document): void {
  const win = doc.defaultView;
  if (!win || !debugging() || doc.querySelector('.debug-panel')) return;
  const link = doc.createElement('link');
  link.rel = 'stylesheet';
  link.href = stylesheet;
  doc.head.append(link);
  const hero = doc.querySelector<HTMLElement>('.hero');
  let restored = false;
  let age: number | null = null;

  const scene = sceneFromQuery(new URLSearchParams(win.location.search));
  const playScene = () => applyScene(scene, doc);
  playScene();

  win.addEventListener('pageshow', (event) => {
    if (event.persisted) restored = true;
  });

  const snapshot = () => {
    const signs = browserSigns();
    return {
      html: attributes(doc.documentElement, ATTRIBUTES),
      hero: attributes(hero, HERO_ATTRIBUTES),
      weatherAgeMinutes: age,
      weatherAge: ageShown(age),
      browser: {
        ...signs,
        reducedMotion: win.matchMedia('(prefers-reduced-motion: reduce)').matches,
      },
      viewport: { width: win.innerWidth, height: win.innerHeight },
      devicePixelRatio: win.devicePixelRatio,
      restoredFromBfcache: restored,
      errors: [...recentErrors()],
    };
  };

  const panel = doc.createElement('aside');
  panel.className = 'debug-panel';
  panel.setAttribute('aria-label', ladeni.nazev);
  const body = doc.createElement('div');
  const status = text('p', '', doc);
  status.setAttribute('role', 'status');

  const hand = doc.createElement('textarea');
  hand.readOnly = true;
  hand.rows = 8;
  hand.hidden = true;
  hand.setAttribute('aria-label', ladeni.rucne);

  const button = (label: string, onClick: () => void) => {
    const el = text('button', label, doc) as HTMLButtonElement;
    el.type = 'button';
    el.addEventListener('click', onClick);
    return el;
  };
  panel.append(
    body,
    (() => {
      const actions = doc.createElement('div');
      actions.className = 'debug-panel__actions';
      actions.append(
        button(ladeni.kopirovat, () => {
          const json = JSON.stringify(snapshot(), null, 2);
          // no clipboard (a page over http is no secure context) or one that refuses: by hand
          const byHand = () => {
            status.textContent = `${ladeni.nezkopirovano} ${ladeni.rucne}`;
            hand.value = json;
            hand.hidden = false;
            hand.select();
          };
          try {
            win.navigator.clipboard
              .writeText(json)
              .then(() => (status.textContent = ladeni.zkopirovano), byHand);
          } catch {
            byHand();
          }
        }),
        button(ladeni.zavrit, () => {
          clearInterval(timer);
          panel.remove();
        }),
        status,
      );
      return actions;
    })(),
    hand,
  );

  function refresh() {
    const state = snapshot();
    const section = (title: string, pairs: Pairs) => [text('h3', title, doc), list(pairs, doc)];
    const lastErrors = doc.createElement('ul');
    for (const message of state.errors) lastErrors.append(text('li', message, doc));
    if (state.errors.length === 0) lastErrors.append(text('li', ladeni.zadneChyby, doc));
    body.replaceChildren(
      text('h2', ladeni.nazev, doc),
      ...section(ladeni.stranka, {
        ...state.html,
        viewport: `${state.viewport.width}×${state.viewport.height}`,
        devicePixelRatio: String(state.devicePixelRatio),
        bfcache: String(state.restoredFromBfcache),
      }),
      ...section(ladeni.pocasi, {
        ...state.hero,
        [ladeni.stariPocasi]: ageShown(age),
      }),
      ...section(ladeni.prohlizec, {
        deviceMemory: String(state.browser.deviceMemory ?? '–'),
        hardwareConcurrency: String(state.browser.hardwareConcurrency),
        saveData: String(state.browser.saveData ?? '–'),
        reducedMotion: String(state.browser.reducedMotion),
      }),
      text('h3', ladeni.chyby, doc),
      lastErrors,
    );
  }

  // the state moves on after the load (the weather arrives, the frames are measured), and a scene's
  // sky may have been replaced by the real weather that came after it
  let weatherState = hero?.dataset.weatherState;
  const timer = win.setInterval(() => {
    if (hero?.dataset.weatherState !== weatherState) {
      weatherState = hero?.dataset.weatherState;
      playScene();
    }
    refresh();
  }, REFRESH_MS);
  void weatherAge(hero).then((minutes) => {
    age = minutes;
    refresh();
  });
  refresh();
  doc.body.append(panel);
}
