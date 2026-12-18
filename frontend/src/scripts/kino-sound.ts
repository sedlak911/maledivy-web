/**
 * The hum of the projector (owner, 2026-12-18: the cinema may have sound). No file: a loop of
 * soft noise with the tick of the film eighteen times a second, made once by the Web Audio API
 * and only after the visitor asks for it, so a page that never plays it builds nothing. Quiet on
 * purpose, and silent whenever the show is not running.
 */
const FRAMES = 18;
const LEVEL = 0.06;

export interface Projector {
  /** the hum on or off; the first on builds it, and needs a click behind it */
  set(on: boolean): void;
}

export function projector(win: Window & typeof globalThis): Projector {
  let made: { audio: AudioContext; level: GainNode } | undefined;

  const build = () => {
    if (!win.AudioContext) return undefined;
    const audio = new win.AudioContext();
    const rate = audio.sampleRate;
    const loop = audio.createBuffer(1, rate * 2, rate);
    const data = loop.getChannelData(0);
    const frame = Math.floor(rate / FRAMES);
    let low = 0;
    // noise by a seed, as every piece of the site is (no runtime randomness)
    let seed = 20261218;
    for (let i = 0; i < data.length; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
      const white = seed / 2147483648;
      // the motor: noise with its top taken off; the claw: a short click on every frame
      low = (low + 0.03 * white) / 1.03;
      data[i] = low * 4 + (i % frame < 36 ? white * 0.18 : 0);
    }
    const source = audio.createBufferSource();
    source.buffer = loop;
    source.loop = true;
    const soft = audio.createBiquadFilter();
    soft.type = 'lowpass';
    soft.frequency.value = 2200;
    const level = audio.createGain();
    level.gain.value = 0;
    source.connect(soft).connect(level).connect(audio.destination);
    source.start();
    return { audio, level };
  };

  return {
    set(on) {
      if (on) made ??= build();
      if (!made) return;
      if (on) void made.audio.resume();
      made.level.gain.setTargetAtTime(on ? LEVEL : 0, made.audio.currentTime, 0.2);
    },
  };
}
