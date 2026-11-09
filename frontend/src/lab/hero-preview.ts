/**
 * lab/hero?pocasi=dest&faze=evening&sezona=winter (and svetlo, slaby=1): every state of the sky,
 * for the owner's eye. The same switch as the scene panel of the dev toolbar (scripts/scene.ts).
 */
import { sceneFromQuery } from '../scripts/scene';
import { applyScene } from '../scripts/scene-dom';

applyScene(sceneFromQuery(new URLSearchParams(location.search)));
