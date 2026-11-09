/** What a scene (scene.ts) does to a page. Importing it does nothing by itself. */
import { pauseAsWeak } from './motion-toggle';
import { type Scene, sceneAttributes } from './scene';
import { applyWeather, weatherScene } from './weather';
import { sampleWeather, type WeatherSample } from './weather-samples';

/** whether the sky of the hero already is what the sample makes of it */
function showsSample(hero: HTMLElement, sample: WeatherSample): boolean {
  const { srazky, zatazeno } = weatherScene(sampleWeather(sample));
  return hero.dataset.weather === srazky && hero.hasAttribute('data-overcast') === zatazeno;
}

export function applyScene(scene: Scene, doc: Document = document): void {
  const root = doc.documentElement;
  const hero = doc.querySelector<HTMLElement>('.hero');
  if (scene.weather && hero && !showsSample(hero, scene.weather)) {
    // a sample is a sky, not a time of day: its reading says is_day, the page keeps what it had
    const { phase, lighting } = root.dataset;
    applyWeather(hero, sampleWeather(scene.weather));
    if (phase) root.dataset.phase = phase;
    if (lighting) root.dataset.lighting = lighting;
  }
  for (const [name, value] of Object.entries(sceneAttributes(scene))) {
    if (root.dataset[name] !== value) root.dataset[name] = value;
  }
  if (scene.weak && !root.hasAttribute('data-motion-auto')) pauseAsWeak();
}
