/**
 * Every state of the sky as a sample reading: the lab shows them side by side (lab/hero?pocasi=…)
 * and the scene panel of the dev toolbar switches between them (src/dev/).
 */
import type { Weather } from './weather';

export type WeatherSample =
  'jasno' | 'polojasno' | 'zatazeno' | 'dest' | 'snih' | 'bourka' | 'mlha' | 'vitr';

export const WEATHER_SAMPLES: Record<WeatherSample, Partial<Weather>> = {
  jasno: { kod: 0, oblacnost: 0 },
  polojasno: { kod: 2, oblacnost: 50 },
  zatazeno: { kod: 3, oblacnost: 100 },
  dest: { kod: 61, oblacnost: 100, vitr: 25 },
  snih: { kod: 73, oblacnost: 100, teplota: -3 },
  bourka: { kod: 95, oblacnost: 100, vitr: 40 },
  mlha: { kod: 45, oblacnost: 40, vitr: 2 },
  // a dry gale, for the palms to flap in (review P32)
  vitr: { kod: 1, oblacnost: 25, vitr: 50 },
};

export function isWeatherSample(name: unknown): name is WeatherSample {
  return typeof name === 'string' && Object.hasOwn(WEATHER_SAMPLES, name);
}

/** a whole reading made from a sample, as if measured just now */
export function sampleWeather(sample: WeatherSample, now = new Date()): Weather {
  return {
    cas: Math.floor(now.getTime() / 1000),
    teplota: 18,
    kod: 0,
    oblacnost: 0,
    vitr: 8,
    den: true,
    ...WEATHER_SAMPLES[sample],
  };
}
