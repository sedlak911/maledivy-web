/**
 * The real weather at Borač in the collage (ADR 0007). The server writes /weather.json every half
 * hour and the browser reads only that: no third party ever sees a visitor. Whatever is wrong with
 * the file, the collage simply stays as it was built, and the hero says why (data-weather-state).
 */
import {
  baseOf,
  chosenOver,
  type LightingMode,
  OVERRIDE_KEY,
  readMode,
  readOverride,
  resolveLighting,
  setLighting,
} from './lighting';
import { weather } from '../i18n/cs.json';
import { fill } from '../lib/format';
import { note } from './diag';
import { onShownAgain, showSettingsAgain } from './shown-again';

export interface Weather {
  /** when it was measured, unix seconds */
  cas: number;
  teplota: number;
  /** WMO weather code */
  kod: number;
  /** cloud cover, % */
  oblacnost: number;
  /** wind, km/h */
  vitr: number;
  den: boolean;
  /** sunrise and sunset, unix seconds */
  vychod?: number;
  zapad?: number;
}

export type Srazky = 'dest' | 'snih' | 'bourka' | 'mlha';
export type Phase = 'morning' | 'day' | 'evening' | 'night';
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';

export interface WeatherScene {
  /** how many clouds are out, of the eight the scene has */
  mraky: number;
  zatazeno: boolean;
  srazky?: Srazky;
  /** playbackRate of the clouds and the leaves */
  vitr: number;
  /** how far the wind flaps the palm leaves past their idle sway: 0 calm, 1 a gale (review P32) */
  poryv: number;
  popis: string;
}

const CLOUDS = 8;
const MAX_AGE_S = 3 * 3600;
const MAX_AHEAD_S = 300;
const FETCH_TIMEOUT_MS = 3000;
const HALF_HOUR_S = 1800;
const TWO_HOURS_S = 7200;
/** the server writes the file every half hour; a page shown again after longer asks anew */
const ASK_AGAIN_MS = HALF_HOUR_S * 1000;
/** a timer and Date.now() may part by a millisecond or two */
const TICK_SLACK_MS = 1000;

/**
 * Sunrise and sunset at Borač by the month (decimal hours). This file keeps the table; the head
 * script (head.source.ts) holds a copy of it, and head-script.test.ts fails when the two differ.
 */
export const SUNRISE = [7.8, 7.1, 6.2, 6.1, 5.3, 4.9, 5.2, 5.9, 6.6, 7.4, 7.2, 7.8];
export const SUNSET = [16.5, 17.3, 18.1, 19.9, 20.6, 21.1, 21, 20.4, 19.3, 18.1, 16.4, 16.1];
/** the notices the visitor has closed, ids separated by a space (head.source.ts) */
export const NOTICE_KEY = 'notice-closed';

const between = (code: number, low: number, high: number) => code >= low && code <= high;

function precipitation(kod: number): { srazky: Srazky; popis: string } | undefined {
  if (kod === 45 || kod === 48) return { srazky: 'mlha', popis: weather.mlha };
  if (between(kod, 51, 67) || between(kod, 80, 82)) return { srazky: 'dest', popis: weather.dest };
  if (between(kod, 71, 77) || kod === 85 || kod === 86)
    return { srazky: 'snih', popis: weather.snih };
  if (between(kod, 95, 99)) return { srazky: 'bourka', popis: weather.bourka };
  return undefined;
}

function describeCover(oblacnost: number): string {
  if (oblacnost < 20) return weather.jasno;
  if (oblacnost < 70) return weather.polojasno;
  if (oblacnost < 90) return weather.oblacno;
  return weather.zatazeno;
}

export function weatherScene(w: Weather): WeatherScene {
  const falling = precipitation(w.kod);
  const full = falling !== undefined && falling.srazky !== 'mlha';
  // fog hides the sky as surely as a full cover does
  const zatazeno = falling !== undefined || w.oblacnost >= 90;
  return {
    mraky: full ? CLOUDS : Math.round((w.oblacnost / 100) * CLOUDS),
    zatazeno,
    ...(falling ? { srazky: falling.srazky } : {}),
    vitr: Math.min(2.5, Math.max(0.6, 0.6 + w.vitr / 20)),
    // a breeze only speeds the sway; from 10 km/h the leaves swing wider, all they can at 50
    poryv: Math.min(1, Math.max(0, (w.vitr - 10) / 40)),
    popis: falling?.popis ?? describeCover(w.oblacnost),
  };
}

export function labelOf(w: Weather, scene: WeatherScene): string {
  const degrees = Math.round(w.teplota);
  const shown = degrees < 0 ? `−${-degrees}` : `${Math.abs(degrees)}`;
  return fill(weather.stitek, { teplota: shown, popis: scene.popis });
}

/** what became of the weather on this page, kept on the hero as data-weather-state */
export type WeatherState = 'ok' | 'none' | 'stale' | 'bad' | 'error';

export type WeatherReading = { state: 'ok'; weather: Weather } | { state: 'bad' | 'stale' };

export function readWeather(json: unknown, now: Date): WeatherReading {
  if (typeof json !== 'object' || json === null) return { state: 'bad' };
  const w = json as Record<string, unknown>;
  const finite = (value: unknown) => typeof value === 'number' && Number.isFinite(value);
  if (![w.cas, w.teplota, w.kod, w.oblacnost, w.vitr].every(finite)) return { state: 'bad' };
  if (typeof w.den !== 'boolean') return { state: 'bad' };
  const age = now.getTime() / 1000 - (w.cas as number);
  if (age > MAX_AGE_S || age < -MAX_AHEAD_S) return { state: 'stale' };
  // phaseOf needs both sun times or neither: a null sunrise would make the whole day night
  if (finite(w.vychod) && finite(w.zapad)) return { state: 'ok', weather: json as Weather };
  const rest = { ...w };
  delete rest.vychod;
  delete rest.zapad;
  return { state: 'ok', weather: rest as unknown as Weather };
}

export function parseWeather(json: unknown, now: Date): Weather | undefined {
  const reading = readWeather(json, now);
  return reading.state === 'ok' ? reading.weather : undefined;
}

/** morning from half an hour before sunrise for two hours and a half, evening the same round sunset */
export function phaseOf(now: Date, w: Weather): Phase {
  if (w.vychod === undefined || w.zapad === undefined) return w.den ? 'day' : 'night';
  const t = now.getTime() / 1000;
  if (t < w.vychod - HALF_HOUR_S || t > w.zapad + HALF_HOUR_S) return 'night';
  if (t < w.vychod + TWO_HOURS_S) return 'morning';
  if (t > w.zapad - TWO_HOURS_S) return 'evening';
  return 'day';
}

/**
 * the phase by the head script's table (head.source.ts), for a page that knows no real sun of
 * today: the same rule as phaseOf, round the month's sunrise and sunset (head-script.test.ts keeps
 * the two in agreement)
 */
export function clockPhaseOf(now: Date): Phase {
  const hour = now.getHours() + now.getMinutes() / 60;
  const sunrise = SUNRISE[now.getMonth()]!;
  const sunset = SUNSET[now.getMonth()]!;
  if (hour < sunrise - 0.5 || hour > sunset + 0.5) return 'night';
  if (hour < sunrise + 2) return 'morning';
  if (hour > sunset - 2) return 'evening';
  return 'day';
}

/** spring has a lighter sky and blossom of its own (review P16), as the head script says too */
export function seasonOf(date: Date): Season {
  const month = date.getMonth();
  if (month > 10 || month < 2) return 'winter';
  if (month > 7) return 'autumn';
  if (month < 5) return 'spring';
  return 'summer';
}

let lightningTurn = 0;

/**
 * a storm rolls in before it flashes: the bolts and the sky's flash (data-lightning) wait until
 * what the new weather fades in has settled, as there is no room on a phone for three more moving
 * layers while the sky darkens (ADR 0006)
 */
function lightUp(hero: HTMLElement): void {
  const turn = ++lightningTurn;
  if (hero.dataset.weather !== 'bourka') {
    delete hero.dataset.lightning;
    return;
  }
  if (hero.hasAttribute('data-lightning')) return;
  const fading = hero.getAnimations({ subtree: true }).filter((a) => 'transitionProperty' in a);
  void Promise.allSettled(fading.map((a) => a.finished)).then(() => {
    if (turn === lightningTurn && hero.dataset.weather === 'bourka') {
      hero.toggleAttribute('data-lightning', true);
    }
  });
}

/** the pieces the wind drives, and how fast it drives them on each hero */
const WINDY = '.hero-cloud, .hero-leaf';
const winds = new WeakMap<HTMLElement, number>();

/** every loop of the clouds and the leaves at the wind's speed (getAnimations brings in new ones) */
function blow(hero: HTMLElement): void {
  const rate = winds.get(hero)!;
  for (const piece of hero.querySelectorAll(WINDY)) {
    for (const animation of piece.getAnimations()) animation.playbackRate = rate;
  }
}

/**
 * the speed of the wind for the loops running now, and for every loop the browser starts anew
 * later at its own speed of 1: a window past 48rem, the motion of the system turned on again, a
 * cloud let out (code review K6). A cloud that waits for its turn starts its loop only when the
 * turn comes, but the browser makes it in the same change as the others: the first of those that
 * starts at once brings the wind to them all, and the wait runs at the wind's speed too
 */
function keepWind(hero: HTMLElement, rate: number): void {
  if (!winds.has(hero)) {
    hero.addEventListener('animationstart', (event) => {
      if ((event.target as Element).matches(WINDY)) blow(hero);
    });
  }
  winds.set(hero, rate);
  blow(hero);
}

/** the mode the page holds: what the head script or the settings put on <html> */
function heldMode(root: HTMLElement): LightingMode {
  const held = root.dataset.lightingMode;
  return held === 'den' || held === 'noc' ? held : 'auto';
}

/**
 * a choice the head honoured (or a click since) stays; otherwise the look is the mode the page
 * holds plus the real sun, and where that differs from the head's table it changes softly
 */
function followSun(root: HTMLElement, phase: Phase, now: Date, soft = true): void {
  if ('lightingChosen' in root.dataset) return;
  const look = resolveLighting({
    mode: heldMode(root),
    clockNight: phase === 'night',
    override: null,
    now: now.getTime(),
  });
  setLighting(root, look, soft);
}

export function applyWeather(hero: HTMLElement, w: Weather, now = new Date()): void {
  const scene = weatherScene(w);
  if (scene.srazky) hero.dataset.weather = scene.srazky;
  else delete hero.dataset.weather;
  hero.toggleAttribute('data-overcast', scene.zatazeno);

  for (const cloud of hero.querySelectorAll<HTMLElement>('.hero-cloud')) {
    cloud.hidden = Number(cloud.dataset.cloud) >= scene.mraky;
  }
  keepWind(hero, scene.vitr);
  hero.style.setProperty('--hero-gust', String(scene.poryv));

  const root = document.documentElement;
  const phase = phaseOf(now, w);
  root.dataset.phase = phase;
  followSun(root, phase, now);
  lightUp(hero);

  const label = hero.querySelector<HTMLElement>('.hero__weather');
  const text = label?.querySelector('p');
  if (label && text) {
    text.textContent = labelOf(w, scene);
    label.hidden = false;
  }
}

/** when the page last asked the server for the weather, and the last good weather it had */
interface Asked {
  at: number;
  weather?: Weather;
  /** the one timer that looks at the page half an hour after `at` */
  tick?: ReturnType<typeof setTimeout>;
}
const asked = new WeakMap<HTMLElement, Asked>();
/** what followTime does when the page is shown again, or when the tick comes */
const looks = new WeakMap<HTMLElement, (fromCache: boolean) => void>();

/** the visitor's storage, or null where it cannot be read: then the page keeps what it holds */
function storage(): Storage | null {
  try {
    localStorage.getItem(OVERRIDE_KEY);
    return localStorage;
  } catch {
    return null;
  }
}

/**
 * what is stored, read anew on a page that has stayed open (a tab that has waited, a reading of the
 * weather gone stale): a look chosen in another tab, a choice of the sun that has lapsed meanwhile,
 * a notice closed elsewhere. Without storage the page keeps its own mode and its own choice of the
 * sun to its end, here and on Back as well, where the head script leaves them alone too
 */
function takeUpStored(root: HTMLElement, now: Date): void {
  const { dataset } = root;
  const store = storage();
  if (!store) return;
  const mode = readMode(store);
  if (dataset.lightingMode !== mode) dataset.lightingMode = mode;
  // a choice of the sun counts as the head script counts it: over the base by its table
  const base = baseOf(mode, clockPhaseOf(now) === 'night');
  const chosen = chosenOver(readOverride(store), base, now.getTime());
  root.toggleAttribute('data-lighting-chosen', chosen !== null);
  if (chosen) setLighting(root, chosen === 'n' ? 'night' : 'day', true);
  // the list of closed notices only grows: what this page closed stays closed too
  const closed = `${dataset.noticeClosed ?? ''} ${store.getItem(NOTICE_KEY) ?? ''}`;
  const list = [...new Set(closed.split(' ').filter(Boolean))].join(' ');
  if (list && dataset.noticeClosed !== list) dataset.noticeClosed = list;
  showSettingsAgain();
}

/**
 * the look, the phase, the season and the closed notices anew, for a page shown again after a
 * while: Back out of the browser's cache or a tab that has waited (code review K7). What is stored
 * holds, as it would on a fresh load. Out of the cache the head script has read it already, as on
 * every page of the site (head.source.ts, code review Z2), and the page shows its look at once: the
 * real sun is all that is left here. A tab that has waited reads it here, and cross-fades
 */
function catchUp(hero: HTMLElement, now: Date, fromCache: boolean): void {
  const root = document.documentElement;
  const { dataset } = root;
  const weather = asked.get(hero)?.weather;
  // the real sun while it is the sun of today, else the head script's table
  const sunToday =
    weather?.vychod !== undefined &&
    new Date(weather.vychod * 1000).toDateString() === now.toDateString();
  const phase = sunToday ? phaseOf(now, weather) : clockPhaseOf(now);
  const season = seasonOf(now);
  if (dataset.phase !== phase) dataset.phase = phase;
  if (dataset.season !== season) dataset.season = season;
  if (!fromCache) takeUpStored(root, now);
  followSun(root, phase, now, !fromCache);
}

/**
 * A reading older than a fresh load would take (ADR 0007, three hours) is no weather of now: the
 * hero goes back to the collage as it was built, without the label that says "V Borači teď", and
 * the page forgets it, so the phase comes from the head's table again. Says whether it did.
 */
function forgetOldWeather(hero: HTMLElement, now: Date): boolean {
  const last = asked.get(hero);
  if (!last?.weather || now.getTime() / 1000 - last.weather.cas <= MAX_AGE_S) return false;
  delete last.weather;
  delete hero.dataset.weather;
  hero.removeAttribute('data-overcast');
  for (const cloud of hero.querySelectorAll<HTMLElement>('.hero-cloud')) cloud.hidden = false;
  hero.style.removeProperty('--hero-gust');
  keepWind(hero, 1);
  lightUp(hero);
  const label = hero.querySelector<HTMLElement>('.hero__weather');
  if (label) label.hidden = true;
  return true;
}

/**
 * The head script stores a click on the sun over the base it worked out when the page loaded. A
 * page that has caught up since may stand on another base (a look chosen on another page, a
 * sunset in an open tab): the click is stored again over that one, or the next look would drop it.
 * The head script's own listener, on the same window and earlier, has stored it already.
 */
function rebaseSunClick(event: Event): void {
  if (!(event.target as Element).closest?.('[data-lighting-toggle]')) return;
  const store = storage();
  const stored = readOverride(store);
  if (!store || !stored) return;
  const base = baseOf(readMode(store), clockPhaseOf(new Date()) === 'night');
  if (stored[1] === base) return;
  try {
    store.setItem(OVERRIDE_KEY, stored[0] + base + stored.slice(2));
  } catch {
    // then the click holds until the page is closed
  }
}

/**
 * What the page does when it is shown again (a tab in front again, Back out of the cache) and when
 * the tick comes. The rules (plan 8C, decisions 2 to 4):
 * - The server writes the file every half hour, so a question comes at the earliest half an hour
 *   after the last one. fetchWeather starts the one timer, the tick, at every question; a hidden
 *   tab's tick does nothing, and coming back to the tab asks by itself.
 * - A reading too old (ADR 0007) is asked for anew before the page lets it go; it goes when the new
 *   one fails to come (fetchWeather), not before.
 * - Out of the cache the page is painted before this runs: a reading too old goes at once, so the
 *   first frame is the look of the head's table, and the question follows.
 */
function followTime(hero: HTMLElement): void {
  const look = (fromCache: boolean) => {
    const now = new Date();
    const weather = asked.get(hero)?.weather;
    const tooOld = weather !== undefined && now.getTime() / 1000 - weather.cas > MAX_AGE_S;
    // a tick comes exactly one interval after the last question: it asks too
    const ask = tooOld || Date.now() - (asked.get(hero)?.at ?? 0) >= ASK_AGAIN_MS - TICK_SLACK_MS;
    if (fromCache || !ask) forgetOldWeather(hero, now);
    catchUp(hero, now, fromCache);
    if (ask) void fetchWeather(hero);
  };
  looks.set(hero, look);
  onShownAgain(look);
  addEventListener('click', rebaseSunClick);
}

/** Reads the weather for the hero, and again whenever the page is shown after a while. */
export async function loadWeather(hero: HTMLElement): Promise<void> {
  if (!hero.dataset.weatherSource) return;
  const first = !asked.has(hero);
  // the question is stamped before the timer starts, so the first tick is never a hair too early
  const reading = fetchWeather(hero);
  if (first) followTime(hero);
  await reading;
}

async function fetchWeather(hero: HTMLElement): Promise<void> {
  const source = hero.dataset.weatherSource!;
  const before = asked.get(hero);
  clearTimeout(before?.tick);
  const last: Asked = { ...before, at: Date.now() };
  last.tick = setTimeout(() => {
    if (document.visibilityState === 'visible') looks.get(hero)?.(false);
  }, ASK_AGAIN_MS);
  asked.set(hero, last);
  const settle = (state: WeatherState, detail: unknown = '') => {
    hero.dataset.weatherState = state;
    note('weather', state, detail);
    const now = new Date();
    if (state !== 'ok' && forgetOldWeather(hero, now)) catchUp(hero, now, false);
  };
  try {
    // a server that hangs leaves the collage as it is, rather than changing it half a minute later
    const response = await fetch(source, { signal: AbortSignal.timeout?.(FETCH_TIMEOUT_MS) });
    if (response.status !== 200) return settle('none', response.status);
    let json: unknown;
    try {
      json = JSON.parse(await response.text());
    } catch {
      return settle('bad', 'not JSON');
    }
    const reading = readWeather(json, new Date());
    if (reading.state !== 'ok') return settle(reading.state, json);
    last.weather = reading.weather;
    applyWeather(hero, reading.weather);
    settle('ok', reading.weather);
  } catch (error) {
    // no weather today: the collage is complete without it
    settle('error', error);
  }
}
