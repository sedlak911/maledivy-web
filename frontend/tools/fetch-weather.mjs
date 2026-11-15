/**
 * Asks Open-Meteo for the weather at Borač and writes the few fields the page reads, for nginx to
 * serve from the same origin (ADR 0007). No dependencies: a timer on the VPS runs it every 30
 * minutes. A failure leaves the old file alone, and the page ignores what has grown too old.
 *
 * Usage: node tools/fetch-weather.mjs <out.json>
 */
import { renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const URL_BORAC =
  'https://api.open-meteo.com/v1/forecast?latitude=49.40082&longitude=16.36111' +
  '&current=temperature_2m,weather_code,cloud_cover,wind_speed_10m,is_day' +
  '&daily=sunrise,sunset&forecast_days=1&timeformat=unixtime&timezone=Europe%2FPrague';

function number(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`open-meteo: ${name} is not a number`);
  }
  return value;
}

/** a request that hangs would hold the timer's run open, so it is given up after this long */
const TIMEOUT_MS = 15_000;

export async function fetchWeather(fetchFn = fetch, timeoutMs = TIMEOUT_MS) {
  const response = await fetchFn(URL_BORAC, { signal: AbortSignal.timeout(timeoutMs) });
  if (!response.ok) throw new Error(`open-meteo: HTTP ${response.status}`);
  const { current, daily } = await response.json();
  return {
    cas: number(current?.time, 'time'),
    teplota: number(current?.temperature_2m, 'temperature_2m'),
    kod: number(current?.weather_code, 'weather_code'),
    oblacnost: number(current?.cloud_cover, 'cloud_cover'),
    vitr: number(current?.wind_speed_10m, 'wind_speed_10m'),
    den: number(current?.is_day, 'is_day') === 1,
    vychod: number(daily?.sunrise?.[0], 'sunrise'),
    zapad: number(daily?.sunset?.[0], 'sunset'),
  };
}

/** temp file + rename: a reader never sees half a file, and a failure leaves the old one */
export async function writeWeather(out, fetchFn = fetch) {
  const weather = await fetchWeather(fetchFn);
  const temp = `${out}.tmp`;
  writeFileSync(temp, `${JSON.stringify(weather)}\n`);
  renameSync(temp, out);
  return weather;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = process.argv[2];
  if (!out) throw new Error('usage: node tools/fetch-weather.mjs <out.json>');
  await writeWeather(out);
}
