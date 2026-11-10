/**
 * The scene panel of the dev toolbar: light, phase of the day, season, weather and a weak browser,
 * switched by hand on any page (PRODUCT.md § Pořadí prací, step 1). The choice lives in
 * sessionStorage, so it holds across the pages of one tab; apply-scene.ts puts it on each page.
 * Going back to "auto" reloads the page, so that the head script and the real weather decide again.
 */
import { defineToolbarApp } from 'astro/toolbar';
import { parseScene, type Scene } from '../scripts/scene';
import { applyScene } from '../scripts/scene-dom';
import type { WeatherSample } from '../scripts/weather-samples';
import { readScene, SCENE_KEY } from './scene';

const SKY: Record<WeatherSample, string> = {
  jasno: 'jasno',
  polojasno: 'polojasno',
  zatazeno: 'zataženo',
  dest: 'déšť',
  snih: 'sníh',
  bourka: 'bouřka',
  mlha: 'mlha',
  vitr: 'vítr',
};

const FIELDS: {
  name: 'lighting' | 'phase' | 'season' | 'weather';
  label: string;
  none: string;
  options: [string, string][];
}[] = [
  {
    name: 'lighting',
    label: 'Režim',
    none: 'auto',
    options: [
      ['day', 'den'],
      ['night', 'noc'],
    ],
  },
  {
    name: 'phase',
    label: 'Fáze',
    none: 'auto',
    options: [
      ['morning', 'ráno'],
      ['day', 'den'],
      ['evening', 'večer'],
      ['night', 'noc'],
    ],
  },
  {
    name: 'season',
    label: 'Roční doba',
    none: 'auto',
    options: [
      ['spring', 'jaro'],
      ['summer', 'léto'],
      ['autumn', 'podzim'],
      ['winter', 'zima'],
    ],
  },
  { name: 'weather', label: 'Počasí', none: 'skutečné', options: Object.entries(SKY) },
];

function load(): Scene {
  try {
    return readScene(sessionStorage.getItem(SCENE_KEY));
  } catch {
    return {};
  }
}

function save(scene: Scene): void {
  try {
    if (Object.keys(scene).length > 0) sessionStorage.setItem(SCENE_KEY, JSON.stringify(scene));
    else sessionStorage.removeItem(SCENE_KEY);
  } catch {
    // a tab that keeps nothing still gets the scene, until it reloads
  }
}

const STYLE = `
  form { display: grid; gap: 10px; min-inline-size: 15rem; }
  label { display: grid; grid-template-columns: 7rem 1fr; align-items: center; gap: 8px; }
  label.check { grid-template-columns: auto 1fr; }
  select, button { font: inherit; }
  button { justify-self: start; padding: 4px 12px; }
`;

export default defineToolbarApp({
  init(canvas) {
    const scene = load();
    const frame = document.createElement('astro-dev-toolbar-window');
    const style = document.createElement('style');
    style.textContent = STYLE;
    const form = document.createElement('form');

    for (const field of FIELDS) {
      const label = document.createElement('label');
      label.append(field.label);
      const select = document.createElement('select');
      select.name = field.name;
      select.add(new Option(field.none, ''));
      for (const [value, text] of field.options) select.add(new Option(text, value));
      select.value = scene[field.name] ?? '';
      select.addEventListener('change', () => {
        const next = load();
        if (select.value === '') {
          delete next[field.name];
          save(next);
          location.reload();
          return;
        }
        save(parseScene({ ...next, [field.name]: select.value }));
        applyScene(load());
      });
      label.append(select);
      form.append(label);
    }

    const weak = document.createElement('label');
    weak.className = 'check';
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.name = 'weak';
    box.checked = scene.weak === true;
    box.addEventListener('change', () => {
      const next = load();
      if (box.checked) {
        save({ ...next, weak: true });
        applyScene(load());
      } else {
        delete next.weak;
        save(next);
        location.reload();
      }
    });
    weak.append(box, 'Slabý prohlížeč');
    form.append(weak);

    const reset = document.createElement('button');
    reset.type = 'button';
    reset.textContent = 'Vše zpět';
    reset.addEventListener('click', () => {
      save({});
      location.reload();
    });
    form.append(reset);

    frame.append(style, form);
    canvas.append(frame);
  },
});
