/**
 * A scene: the light, phase of the day, season, weather and a weak browser, a time of day and the motion a page is shown in,
 * chosen by hand instead of by the clock and the sky. The scene panel of the dev toolbar (src/dev/)
 * keeps one per tab and the lab hero reads one from its address (lab/hero?pocasi=…): one switch
 * for both, and for ?debug (src/scripts/debug.ts; code review K10). Pure; what it does to a page is scene-dom.ts.
 */
import { clockPhaseOf, type Phase, type Season } from './weather';
import { isWeatherSample, type WeatherSample } from './weather-samples';

export type Lighting = 'day' | 'night';

export interface Scene {
  lighting?: Lighting;
  phase?: Phase;
  season?: Season;
  weather?: WeatherSample;
  weak?: boolean;
  /** HH:MM: the phase and light the head script's table gives at that time, today (local time) */
  time?: string;
  /** true runs the loops, false stops them; nothing is stored */
  motion?: boolean;
}

const LIGHTINGS: readonly string[] = ['day', 'night'] satisfies Lighting[];
const PHASES: readonly string[] = ['morning', 'day', 'evening', 'night'] satisfies Phase[];
const SEASONS: readonly string[] = ['spring', 'summer', 'autumn', 'winter'] satisfies Season[];

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

const known = (values: readonly string[], value: unknown): value is string =>
  typeof value === 'string' && values.includes(value);

/** whatever is not a known value is dropped, so a stale store or a typo changes nothing */
export function parseScene(stored: unknown): Scene {
  if (typeof stored !== 'object' || stored === null) return {};
  const { lighting, phase, season, weather, weak, time, motion } = stored as Record<
    string,
    unknown
  >;
  return {
    ...(known(LIGHTINGS, lighting) && { lighting: lighting as Lighting }),
    ...(known(PHASES, phase) && { phase: phase as Phase }),
    ...(known(SEASONS, season) && { season: season as Season }),
    ...(isWeatherSample(weather) && { weather }),
    ...(weak === true && { weak: true }),
    ...(typeof time === 'string' && TIME.test(time) && { time }),
    ...(typeof motion === 'boolean' && { motion }),
  };
}

/** the Czech words of an address: faze, svetlo, sezona, pocasi, cas=HH:MM, pohyb=0|1 and slaby=1 */
export function sceneFromQuery(query: URLSearchParams): Scene {
  return parseScene({
    phase: query.get('faze'),
    lighting: query.get('svetlo'),
    season: query.get('sezona'),
    weather: query.get('pocasi'),
    weak: query.get('slaby') === '1',
    time: query.get('cas'),
    motion: query.get('pohyb') === '1' ? true : query.get('pohyb') === '0' ? false : undefined,
  });
}

/** the attributes of <html> the scene sets; a phase brings its light, as the head script does */
export function sceneAttributes(
  scene: Scene,
  today: Date = new Date(),
): {
  lighting?: Lighting;
  phase?: Phase;
  season?: Season;
} {
  let phase = scene.phase;
  if (!phase && scene.time) {
    const [hours, minutes] = scene.time.split(':').map(Number) as [number, number];
    phase = clockPhaseOf(
      new Date(today.getFullYear(), today.getMonth(), today.getDate(), hours, minutes),
    );
  }
  const lighting = scene.lighting ?? (phase && (phase === 'night' ? 'night' : 'day'));
  return {
    ...(lighting && { lighting }),
    ...(phase && { phase }),
    ...(scene.season && { season: scene.season }),
  };
}
