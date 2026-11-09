/**
 * The scene chosen in the dev panel (panel.ts): light, phase of the day, season, weather and a weak
 * browser, kept in sessionStorage so it holds across pages and reloads of one tab. Pure; what it
 * does to a page is scene-dom.ts. None of src/dev/ ever reaches a build (integrations/dev-panel.ts).
 */
import type { Phase, Season } from '../scripts/weather';
import { isWeatherSample, type WeatherSample } from '../scripts/weather-samples';

export const SCENE_KEY = 'dev-scene';

export type Lighting = 'day' | 'night';

export interface DevScene {
  lighting?: Lighting;
  phase?: Phase;
  season?: Season;
  weather?: WeatherSample;
  weak?: boolean;
}

const LIGHTINGS: readonly string[] = ['day', 'night'] satisfies Lighting[];
const PHASES: readonly string[] = ['morning', 'day', 'evening', 'night'] satisfies Phase[];
const SEASONS: readonly string[] = ['summer', 'autumn', 'winter'] satisfies Season[];

/** whatever is not a known value is dropped, so a stale or broken store changes nothing */
export function parseScene(raw: string | null): DevScene {
  let stored: unknown;
  try {
    stored = JSON.parse(raw ?? '{}');
  } catch {
    return {};
  }
  if (typeof stored !== 'object' || stored === null) return {};
  const { lighting, phase, season, weather, weak } = stored as Record<string, unknown>;
  const scene: DevScene = {};
  if (typeof lighting === 'string' && LIGHTINGS.includes(lighting)) {
    scene.lighting = lighting as Lighting;
  }
  if (typeof phase === 'string' && PHASES.includes(phase)) scene.phase = phase as Phase;
  if (typeof season === 'string' && SEASONS.includes(season)) scene.season = season as Season;
  if (isWeatherSample(weather)) scene.weather = weather;
  if (weak === true) scene.weak = true;
  return scene;
}

/** the attributes of <html> the scene sets; a phase brings its light, as the head script does */
export function sceneAttributes(scene: DevScene): {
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
