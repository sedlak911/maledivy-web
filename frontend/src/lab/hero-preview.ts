/** lab/hero?pocasi=dest&faze=evening&sezona=winter: every state of the sky, for the owner's eye */
import { applyWeather } from '../scripts/weather';
import { isWeatherSample, sampleWeather } from '../scripts/weather-samples';

const query = new URLSearchParams(location.search);
const hero = document.querySelector<HTMLElement>('.hero');
const sample = query.get('pocasi');
if (hero && isWeatherSample(sample)) applyWeather(hero, sampleWeather(sample));
const root = document.documentElement;
const phase = query.get('faze');
if (phase) {
  root.dataset.phase = phase;
  root.dataset.lighting = phase === 'night' ? 'night' : 'day';
}
const season = query.get('sezona');
if (season) root.dataset.season = season;
