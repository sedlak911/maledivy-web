/**
 * The real weather at Borač in the collage (ADR 0007). The server writes /weather.json every half
 * hour and the browser reads only that: no third party ever sees a visitor. Whatever is wrong with
 * the file, the collage simply stays as it was built, and the hero says why (data-weather-state).
 */
import { resolveLighting, setLighting } from './lighting';
import { note } from './diag';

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

const between = (code: number, low: number, high: number) => code >= low && code <= high;

function precipitation(kod: number): { srazky: Srazky; popis: string } | undefined {
  if (kod === 45 || kod === 48) return { srazky: 'mlha', popis: 'mlha' };
  if (between(kod, 51, 67) || between(kod, 80, 82)) return { srazky: 'dest', popis: 'déšť' };
  if (between(kod, 71, 77) || kod === 85 || kod === 86) return { srazky: 'snih', popis: 'sníh' };
  if (between(kod, 95, 99)) return { srazky: 'bourka', popis: 'bouřka' };
  return undefined;
}

function describeCover(oblacnost: number): string {
  if (oblacnost < 20) return 'jasno';
  if (oblacnost < 70) return 'polojasno';
  if (oblacnost < 90) return 'oblačno';
  return 'zataženo';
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
  return `V Borači teď: ${shown}\u00a0°C, ${scene.popis}`;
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

export function applyWeather(hero: HTMLElement, w: Weather, now = new Date()): void {
  const scene = weatherScene(w);
  if (scene.srazky) hero.dataset.weather = scene.srazky;
  else delete hero.dataset.weather;
  hero.toggleAttribute('data-overcast', scene.zatazeno);

  for (const cloud of hero.querySelectorAll<HTMLElement>('.hero-cloud')) {
    cloud.hidden = Number(cloud.dataset.cloud) >= scene.mraky;
  }
  for (const piece of hero.querySelectorAll('.hero-cloud, .hero-leaf')) {
    for (const animation of piece.getAnimations()) animation.playbackRate = scene.vitr;
  }
  hero.style.setProperty('--hero-gust', String(scene.poryv));

  const root = document.documentElement;
  const phase = phaseOf(now, w);
  root.dataset.phase = phase;
  // a choice the head honoured (or a click since) stays; otherwise the look is the mode the page
  // holds plus the real sun, and where that differs from the head's table it changes softly
  if (!('lightingChosen' in root.dataset)) {
    const held = root.dataset.lightingMode;
    setLighting(
      root,
      resolveLighting({
        mode: held === 'den' || held === 'noc' ? held : 'auto',
        clockNight: phase === 'night',
        override: null,
        now: now.getTime(),
      }),
      true,
    );
  }
  lightUp(hero);

  const label = hero.querySelector<HTMLElement>('.hero__weather');
  const text = label?.querySelector('p');
  if (label && text) {
    text.textContent = labelOf(w, scene);
    label.hidden = false;
  }
}

export async function loadWeather(hero: HTMLElement): Promise<void> {
  const source = hero.dataset.weatherSource;
  if (!source) return;
  const settle = (state: WeatherState, detail: unknown = '') => {
    hero.dataset.weatherState = state;
    note('weather', state, detail);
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
    applyWeather(hero, reading.weather);
    settle('ok', reading.weather);
  } catch (error) {
    // no weather today: the collage is complete without it
    settle('error', error);
  }
}
