/**
 * The scene chosen in the dev panel (panel.ts), kept in sessionStorage so it holds across pages and
 * reloads of one tab. The scene itself and what it does to a page are shared with the lab
 * (scripts/scene.ts, scripts/scene-dom.ts); only the store is the panel's. None of src/dev/ ever
 * reaches a build (integrations/dev-panel.ts).
 */
import { parseScene, type Scene } from '../scripts/scene';

export const SCENE_KEY = 'dev-scene';

/** an empty or broken store means no override */
export function readScene(raw: string | null): Scene {
  try {
    return parseScene(JSON.parse(raw ?? '{}'));
  } catch {
    return {};
  }
}
