/**
 * The page script of the dev panel: puts the chosen scene on every page of the tab, and keeps it
 * there when something else changes it later, such as the real weather or the motion toggle.
 * Only what the scene holds is watched; applyScene changes nothing that is already right, so the
 * watching ends as soon as the page agrees with the scene.
 */
import { applyScene } from '../scripts/scene-dom';
import { readScene, SCENE_KEY } from './scene';

function chosen() {
  try {
    return readScene(sessionStorage.getItem(SCENE_KEY));
  } catch {
    return {};
  }
}

function hold() {
  const enforce = () => {
    const scene = chosen();
    if (Object.keys(scene).length > 0) applyScene(scene);
  };
  enforce();
  const watch = new MutationObserver(enforce);
  watch.observe(document.documentElement, {
    attributeFilter: ['data-lighting', 'data-phase', 'data-season', 'data-motion'],
  });
  const hero = document.querySelector('.hero');
  if (hero) watch.observe(hero, { attributeFilter: ['data-weather', 'data-overcast'] });
}

// after every module of the page has run, so nothing of the page's own start undoes the scene
if (document.readyState === 'complete') hold();
else addEventListener('load', hold, { once: true });
