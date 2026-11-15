/**
 * A scene: the light, phase of the day, season, weather and a weak browser a page is shown in,
 * chosen by hand instead of by the clock and the sky. The scene panel of the dev toolbar (src/dev/)
 * keeps one per tab and the lab hero reads one from its address (lab/hero?pocasi=…): one switch
 * for both, and for ?debug (src/scripts/debug.ts; code review K10). Pure; what it does to a page is scene-dom.ts.
 */
import type { Phase, Season } from './weather';
import { isWeatherSample, type WeatherSample } from './weather-samples';

export type Lighting = 'day' | 'night';

export interface Scene {
  lighting?: Lighting;
  phase?: Phase;
  season?: Season;
  weather?: WeatherSample;
  weak?: boolean;
}

const LIGHTINGS: readonly string[] = ['day', 'night'] satisfies Lighting[];
const PHASES: readonly string[] = ['morning', 'day', 'evening', 'night'] satisfies Phase[];
const SEASONS: readonly string[] = ['spring', 'summer', 'autumn', 'winter'] satisfies Season[];

const known = (values: readonly string[], value: unknown): value is string =>
  typeof value === 'string' && values.includes(value);

/** whatever is not a known value is dropped, so a stale store or a typo changes nothing */
export function parseScene(stored: unknown): Scene {
  if (typeof stored !== 'object' || stored === null) return {};
  const { lighting, phase, season, weather, weak } = stored as Record<string, unknown>;
  return {
    ...(known(LIGHTINGS, lighting) && { lighting: lighting as Lighting }),
    ...(known(PHASES, phase) && { phase: phase as Phase }),
    ...(known(SEASONS, season) && { season: season as Season }),
    ...(isWeatherSample(weather) && { weather }),
    ...(weak === true && { weak: true }),
  };
}

/** the Czech words of an address: faze, svetlo, sezona, pocasi and slaby=1 */
export function sceneFromQuery(query: URLSearchParams): Scene {
  return parseScene({
    phase: query.get('faze'),
    lighting: query.get('svetlo'),
    season: query.get('sezona'),
    weather: query.get('pocasi'),
    weak: query.get('slaby') === '1',
  });
}

/** the attributes of <html> the scene sets; a phase brings its light, as the head script does */
export function sceneAttributes(scene: Scene): {
  lighting?: Lighting;
  phase?: Phase;
  season?: Season;
} {
  const lighting = scene.lighting ?? (scene.phase && (scene.phase === 'night' ? 'night' : 'day'));
  return {
    ...(lighting && { lighting }),
    ...(scene.phase && { phase: scene.phase }),
    ...(scene.season && { season: scene.season }),
  };
}
