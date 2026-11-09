/** What a scene from the dev panel does to a page. Importing it does nothing by itself. */
import { pauseAsWeak } from '../scripts/motion-toggle';
import { applyWeather, weatherScene } from '../scripts/weather';
import { sampleWeather, type WeatherSample } from '../scripts/weather-samples';
import { type DevScene, sceneAttributes } from './scene';

/** whether the sky of the hero already is what the sample makes of it */
function showsSample(hero: HTMLElement, sample: WeatherSample): boolean {
  const { srazky, zatazeno } = weatherScene(sampleWeather(sample));
  return hero.dataset.weather === srazky && hero.hasAttribute('data-overcast') === zatazeno;
}

export function applyScene(scene: DevScene, doc: Document = document): void {
  const root = doc.documentElement;
  const hero = doc.querySelector<HTMLElement>('.hero');
  // the weather sets a phase of its own, so the chosen phase goes after it
  if (scene.weather && hero && !showsSample(hero, scene.weather)) {
    applyWeather(hero, sampleWeather(scene.weather));
  }
  for (const [name, value] of Object.entries(sceneAttributes(scene))) {
    if (root.dataset[name] !== value) root.dataset[name] = value;
  }
  if (scene.weak && !root.hasAttribute('data-motion-auto')) pauseAsWeak();
}
