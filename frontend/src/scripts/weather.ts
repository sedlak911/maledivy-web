/**
 * The real weather at Borač in the collage (ADR 0007). The server writes /weather.json every half
 * hour and the browser reads only that: no third party ever sees a visitor. Whatever is wrong with
 * the file, the collage simply stays as it was built.
 */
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
export type Season = 'summer' | 'autumn' | 'winter';

export interface WeatherScene {
  /** how many clouds are out, of the eight the scene has */
  mraky: number;
  zatazeno: boolean;
  srazky?: Srazky;
  /** playbackRate of the clouds and the leaves */
  vitr: number;
  popis: string;
}

const CLOUDS = 8;
const MAX_AGE_S = 3 * 3600;
const MAX_AHEAD_S = 300;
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
    popis: falling?.popis ?? describeCover(w.oblacnost),
  };
}

export function labelOf(w: Weather, scene: WeatherScene): string {
  const degrees = Math.round(w.teplota);
  const shown = degrees < 0 ? `−${-degrees}` : `${Math.abs(degrees)}`;
  return `V Borači teď: ${shown}\u00a0°C, ${scene.popis}`;
}

export function parseWeather(json: unknown, now: Date): Weather | undefined {
  if (typeof json !== 'object' || json === null) return undefined;
  const w = json as Record<string, unknown>;
  const numbers = [w.cas, w.teplota, w.kod, w.oblacnost, w.vitr];
  if (!numbers.every((value) => typeof value === 'number' && Number.isFinite(value))) {
    return undefined;
  }
  if (typeof w.den !== 'boolean') return undefined;
  const age = now.getTime() / 1000 - (w.cas as number);
  if (age > MAX_AGE_S || age < -MAX_AHEAD_S) return undefined;
  // phaseOf needs both sun times or neither: a null sunrise would make the whole day night
  const finite = (value: unknown) => typeof value === 'number' && Number.isFinite(value);
  if (finite(w.vychod) && finite(w.zapad)) return json as Weather;
  const rest = { ...w };
  delete rest.vychod;
  delete rest.zapad;
  return rest as unknown as Weather;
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

/** spring goes as summer: a palm island has no use for a fourth set of colours */
export function seasonOf(date: Date): Season {
  const month = date.getMonth();
  if (month > 10 || month < 2) return 'winter';
  if (month > 7) return 'autumn';
  return 'summer';
}

/** a choice made by a click stays; the head script has already dropped one that has expired */
function chosen(): boolean {
  try {
    return Boolean(localStorage.getItem('lighting'));
  } catch {
    return false;
  }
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

  const root = document.documentElement;
  const phase = phaseOf(now, w);
  root.dataset.phase = phase;
  if (!chosen()) root.dataset.lighting = phase === 'night' ? 'night' : 'day';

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
  try {
    const response = await fetch(source);
    if (response.status !== 200) return;
    const weather = parseWeather(await response.json(), new Date());
    if (weather) applyWeather(hero, weather);
  } catch {
    // no weather today: the collage is complete without it
  }
}
