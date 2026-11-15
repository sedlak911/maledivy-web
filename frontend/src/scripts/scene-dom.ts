/** What a scene (scene.ts) does to a page. Importing it does nothing by itself. */
import { chooseMotion, pauseAsWeak } from './motion-toggle';
import { setLighting } from './lighting';
import { type Scene, sceneAttributes } from './scene';
import { applyWeather, weatherScene } from './weather';
import { sampleWeather, type WeatherSample } from './weather-samples';

/**
 * whether the sky of the hero already is what the sample makes of it: what falls, the overcast,
 * how many clouds are out (without the count, clear and partly cloudy were both the built sky) and
 * how hard the wind flaps the palms
 */
function showsSample(hero: HTMLElement, sample: WeatherSample): boolean {
  const { srazky, zatazeno, mraky, poryv } = weatherScene(sampleWeather(sample));
  const out = hero.querySelectorAll('.hero-cloud:not([hidden])').length;
  const all = hero.querySelectorAll('.hero-cloud').length;
  return (
    hero.dataset.weather === srazky &&
    hero.hasAttribute('data-overcast') === zatazeno &&
    out === Math.min(mraky, all) &&
    hero.style.getPropertyValue('--hero-gust') === String(poryv)
  );
}

export function applyScene(scene: Scene, doc: Document = document): void {
  const root = doc.documentElement;
  const hero = doc.querySelector<HTMLElement>('.hero');
  if (scene.weather && hero && !showsSample(hero, scene.weather)) {
    // a sample is a sky, not a time of day: its reading says is_day, the page keeps what it had
    const { phase, lighting } = root.dataset;
    applyWeather(hero, sampleWeather(scene.weather));
    if (phase) root.dataset.phase = phase;
    if (lighting === 'day' || lighting === 'night') setLighting(root, lighting, false);
  }
  for (const [name, value] of Object.entries(sceneAttributes(scene))) {
    if (name === 'lighting' && (value === 'day' || value === 'night')) {
      setLighting(root, value, false);
    } else if (root.dataset[name] !== value) root.dataset[name] = value;
  }
  if (scene.motion !== undefined) chooseMotion(!scene.motion);
  if (scene.weak && !root.hasAttribute('data-motion-auto')) pauseAsWeak();
}
