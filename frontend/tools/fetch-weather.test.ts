import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { fetchWeather, writeWeather } from './fetch-weather.mjs';

const made: string[] = [];
/** a temporary folder that afterEach removes */
function tempDir(prefix: string): string {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  made.push(dir);
  return dir;
}
afterEach(() => {
  for (const dir of made.splice(0)) rmSync(dir, { recursive: true, force: true });
});

const ANSWER = {
  latitude: 49.4,
  current: {
    time: 1784109600,
    interval: 900,
    temperature_2m: 18.4,
    weather_code: 2,
    cloud_cover: 50,
    wind_speed_10m: 12.3,
    is_day: 1,
    something_else: 7,
  },
  daily: { time: [1784066400], sunrise: [1784085000], sunset: [1784142000] },
};

const answering = (body: unknown, status = 200) =>
  (async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;

describe('the weather from Borač', () => {
  it('asks for Borač and for nothing else', async () => {
    let asked = '';
    const spy = (async (url: string) => {
      asked = url;
      return new Response(JSON.stringify(ANSWER));
    }) as unknown as typeof fetch;
    await fetchWeather(spy);
    expect(asked).toContain('latitude=49.40082');
    expect(asked).toContain('longitude=16.36111');
    expect(asked).toContain(
      'current=temperature_2m,weather_code,cloud_cover,wind_speed_10m,is_day',
    );
    expect(asked).toContain('daily=sunrise,sunset');
    expect(asked).toContain('timeformat=unixtime');
    expect(asked).toContain('timezone=Europe%2FPrague');
  });

  it('a request that hangs is given up after its timeout', async () => {
    const hanging = ((_url: string, init?: { signal?: AbortSignal }) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => reject(new Error('aborted')));
      })) as unknown as typeof fetch;
    await expect(fetchWeather(hanging, 30)).rejects.toThrow();
  });

  it('keeps only what the page needs', async () => {
    expect(await fetchWeather(answering(ANSWER))).toEqual({
      cas: 1784109600,
      teplota: 18.4,
      kod: 2,
      oblacnost: 50,
      vitr: 12.3,
      den: true,
      vychod: 1784085000,
      zapad: 1784142000,
    });
  });

  it.each([
    ['an HTTP error', answering(ANSWER, 500)],
    ['a bad code', answering({ ...ANSWER, current: { ...ANSWER.current, weather_code: 'x' } })],
    ['no sunrise', answering({ ...ANSWER, daily: {} })],
  ])('%s writes nothing and the old file stays', async (_, broken) => {
    const dir = tempDir('weather-');
    const out = join(dir, 'weather.json');
    writeFileSync(out, 'old');
    await expect(writeWeather(out, broken)).rejects.toThrow();
    expect(readFileSync(out, 'utf8')).toBe('old');
  });

  it('writes the file whole', async () => {
    const dir = tempDir('weather-');
    const out = join(dir, 'weather.json');
    await writeWeather(out, answering(ANSWER));
    expect(JSON.parse(readFileSync(out, 'utf8')).teplota).toBe(18.4);
  });
});

describe('the weather script as a command', () => {
  it('run through a symlinked path, it still writes the file', () => {
    const tmp = tempDir('weather-cli-');
    symlinkSync(fileURLToPath(new URL('.', import.meta.url)), join(tmp, 'tools'));
    const stub = join(tmp, 'stub.mjs');
    writeFileSync(
      stub,
      `globalThis.fetch = async () => new Response(${JSON.stringify(JSON.stringify(ANSWER))});\n`,
    );
    const out = join(tmp, 'out.json');
    const run = spawnSync(process.execPath, [
      '--import',
      pathToFileURL(stub).href,
      join(tmp, 'tools', 'fetch-weather.mjs'),
      out,
    ]);
    expect(run.status, String(run.stderr)).toBe(0);
    expect(JSON.parse(readFileSync(out, 'utf8')).teplota).toBe(18.4);
  });
});
