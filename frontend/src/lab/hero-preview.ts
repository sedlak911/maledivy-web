/** lab/hero?pocasi=dest&faze=evening&sezona=winter: every state of the sky, for the owner's eye */
import { applyWeather, type Weather } from '../scripts/weather';

const SAMPLES: Record<string, Partial<Weather>> = {
  jasno: { kod: 0, oblacnost: 0 },
  polojasno: { kod: 2, oblacnost: 50 },
  zatazeno: { kod: 3, oblacnost: 100 },
  dest: { kod: 61, oblacnost: 100, vitr: 25 },
  snih: { kod: 73, oblacnost: 100, teplota: -3 },
  bourka: { kod: 95, oblacnost: 100, vitr: 40 },
  mlha: { kod: 45, oblacnost: 40, vitr: 2 },
};

const query = new URLSearchParams(location.search);
const hero = document.querySelector<HTMLElement>('.hero');
const sample = SAMPLES[query.get('pocasi') ?? ''];
if (hero && sample) {
  const now = new Date();
  applyWeather(hero, {
    cas: Math.floor(now.getTime() / 1000),
    teplota: 18,
    kod: 0,
    oblacnost: 0,
    vitr: 8,
    den: true,
    ...sample,
  });
}
const root = document.documentElement;
const phase = query.get('faze');
if (phase) {
  root.dataset.phase = phase;
  root.dataset.lighting = phase === 'night' ? 'night' : 'day';
}
const season = query.get('sezona');
if (season) root.dataset.season = season;
