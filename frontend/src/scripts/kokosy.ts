import { kokosy as words } from '../i18n/cs.json';
import { crossDrawing, encode, signals, UNIT_MS, type Encoded, type Letter } from '../lib/morse';
import { fill } from '../lib/format';
import { keepTicks, keptTicks } from './ticks';

/**
 * /kokosy/ (ADR 0050): the ticks of the ten coconuts stay in this browser (initNuts), and a child
 * writes a message of its own into the two ciphers and plays it, by sound and by the light of a
 * torch (initCipher). The page is whole without any of it, so what only the script can do shows
 * itself first here. Importing this module does nothing by itself.
 */
const KEY = 'kokosy';

/** the coconuts one can do: kept, counted and cleared */
export function initNuts(doc: Document): void {
  const boxes = [...doc.querySelectorAll<HTMLInputElement>('.nut input')];
  const score = doc.querySelector<HTMLElement>('[data-nuts-state]');

  function count() {
    if (!score) return;
    const { nutsState = '', nutsAll = '' } = score.dataset;
    const known = boxes.filter((box) => box.checked).length;
    score.textContent =
      known === boxes.length ? nutsAll : fill(nutsState, { n: known, celkem: boxes.length });
  }
  function keep() {
    count();
    const names = boxes.filter((box) => box.checked).map(({ name }) => name);
    keepTicks(() => localStorage, KEY, names);
  }
  const known = keptTicks(() => localStorage, KEY);
  for (const box of boxes) {
    box.checked = known.has(box.name);
    box.addEventListener('change', keep);
  }
  doc.querySelector('.nuts__clear')?.addEventListener('click', () => {
    for (const box of boxes) box.checked = false;
    keep();
  });
  count();
  doc.querySelector('[data-nuts-bar]')?.removeAttribute('hidden');
}

/** one letter as the page wrote its example (`model`): the same row, other signs */
function row(model: HTMLElement, { letter, code }: Encoded): HTMLElement {
  if (!code) {
    const gap = document.createElement('li');
    gap.className = 'cipher__gap';
    return gap;
  }
  const li = model.cloneNode(true) as HTMLElement;
  const signs = li.querySelector('.signs')!;
  const said = signs.querySelector('.visually-hidden')!;
  said.textContent = [...code].map((it) => (it === '-' ? words.carka : words.tecka)).join(' ');
  signs.replaceChildren(
    ...[...code].map((it) => {
      const sign = document.createElement('i');
      sign.classList.toggle('dash', it === '-');
      return sign;
    }),
    said,
  );
  const { walls, dot } = crossDrawing(letter as Letter);
  li.querySelector('path')!.setAttribute('d', walls);
  li.querySelector('circle')!.setAttribute('cx', String(dot.x));
  li.querySelector('b')!.textContent = letter;
  return li;
}

const TONE = 620;
const LOUD = 0.12;

/** a soft tone that goes on and off; a browser without Web Audio plays the light alone */
function whistle() {
  let audio: AudioContext | undefined;
  let level: GainNode | undefined;
  return {
    /** only after a press: a browser lets no page sound by itself */
    ready() {
      if (!audio && window.AudioContext) {
        audio = new AudioContext();
        level = audio.createGain();
        level.gain.value = 0;
        const tone = audio.createOscillator();
        tone.frequency.value = TONE;
        tone.connect(level).connect(audio.destination);
        tone.start();
      }
      audio?.resume().catch(() => undefined);
    },
    sound(on: boolean) {
      if (audio && level) level.gain.setTargetAtTime(on ? LOUD : 0, audio.currentTime, 0.004);
    },
  };
}

/** a page with motion turned off gets the sound and the signs, never a blinking light */
const still = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches ||
  document.documentElement.dataset.motion === 'paused';

/** the message in both ciphers, and playing it */
export function initCipher(doc: Document): void {
  const input = doc.querySelector<HTMLInputElement>('.cipher__input');
  const rows = doc.querySelector<HTMLElement>('[data-cipher-out]');
  const button = doc.querySelector<HTMLButtonElement>('.cipher__button');
  const model = rows?.querySelector('li')?.cloneNode(true) as HTMLElement | undefined;
  if (!input || !rows || !button || !model) return;

  const label = button.querySelector<HTMLElement>('[data-play]');
  const lamp = doc.querySelector('.lamp');
  const tone = whistle();
  let timer = 0;

  const say = (playing: boolean) => {
    if (label) label.textContent = (playing ? label.dataset.stop : label.dataset.play) ?? '';
  };
  const dark = () => {
    tone.sound(false);
    lamp?.removeAttribute('data-lit');
    for (const lit of rows.querySelectorAll('i[data-on]')) lit.removeAttribute('data-on');
  };
  const stop = () => {
    clearTimeout(timer);
    timer = 0;
    dark();
    say(false);
  };
  const play = () => {
    const list = signals(input.value);
    if (!list.length) return;
    tone.ready();
    say(true);
    const step = (i: number) => {
      dark();
      const now = list[i];
      if (!now) return stop();
      if (now.on) {
        tone.sound(true);
        if (!still()) lamp?.setAttribute('data-lit', '');
        rows.children[now.letter]?.querySelectorAll('i')[now.sign]?.setAttribute('data-on', '');
      }
      timer = window.setTimeout(() => step(i + 1), now.units * UNIT_MS);
    };
    step(0);
  };
  const write = () => {
    stop();
    rows.replaceChildren(...encode(input.value).map((it) => row(model, it)));
    button.disabled = !signals(input.value).length;
  };

  input.addEventListener('input', write);
  button.addEventListener('click', () => (timer ? stop() : play()));
  // nobody hears a message to its end from a page they have left
  addEventListener('pagehide', stop);
  doc.addEventListener('visibilitychange', () => doc.hidden && stop());
  // a browser that kept what was written over a reload shows it in cipher too
  if (input.value !== input.defaultValue) write();
  doc.querySelector('[data-cipher-example]')?.setAttribute('hidden', '');
  for (const part of ['[data-cipher-field]', '[data-cipher-play]'])
    doc.querySelector(part)?.removeAttribute('hidden');
}
