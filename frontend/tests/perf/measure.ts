import type { Browser } from '@playwright/test';
import type { Profile } from '../../tools/lib/budget';
import { sampleWeather, type WeatherSample } from '../../src/scripts/weather-samples';

export type ByteKind = 'document' | 'stylesheet' | 'script' | 'font' | 'image' | 'other';

export type PageMeasure = {
  lcpMs: number;
  /** what Chrome reports as the largest paint: `tag.class`, and the file when it is an image */
  lcpElement: string;
  /** the largest session window, as Chrome counts it */
  cls: number;
  /** bytes on the wire (encodedDataLength) of the first view, by the type Chrome gives a response */
  bytes: Record<ByteKind, number>;
  /** the families of the faces that loaded, a metric fallback (`… fallback: Arial`) is its family */
  fontFamilies: string[];
  /** the families `link[rel=preload][as=font]` load: Astro preloads one file per subset */
  fontPreloads: string[];
  /** what the hero says of its weather: `data-weather-state`, and `data-weather` once a scene plays */
  hero: { state: string; weather: string | null } | null;
};

export type Shift = { startTime: number; value: number; hadRecentInput: boolean };

/**
 * CLS as Chrome counts it (web.dev/articles/evolving-cls): shifts without recent input fall in
 * session windows, a gap under 1 s keeps a window open, a window lasts 5 s at most; the score is
 * the largest window.
 */
export function sessionCls(shifts: Shift[]): number {
  let largest = 0;
  let window = 0;
  let first = 0;
  let last = 0;
  for (const shift of shifts) {
    if (shift.hadRecentInput) continue;
    if (window > 0 && shift.startTime - last < 1000 && shift.startTime - first < 5000) {
      window += shift.value;
    } else {
      window = shift.value;
      first = shift.startTime;
    }
    last = shift.startTime;
    largest = Math.max(largest, window);
  }
  return largest;
}

const KINDS: Record<string, ByteKind> = {
  Document: 'document',
  Stylesheet: 'stylesheet',
  Script: 'script',
  Font: 'font',
  Image: 'image',
};

/**
 * The first view: everything the page loads without scrolling until the network has been quiet for
 * 1 s after `load`, 8 s at most (plan 7B, decision 2).
 */
const QUIET_MS = 1000;
const LONGEST_MS = 8000;

/**
 * One cold visit of `url` on the phone of the project (Playwright hands `use` to every new context)
 * with the network and CPU of `profile`, the clock fixed at `at` while timers keep running. The
 * served weather.json is always stale against that clock, so the hero drops the weather; with
 * `weather` the test serves a reading of that sample made at `at`, and the scene plays.
 */
export async function measurePage(
  browser: Browser,
  url: string,
  profile: Profile,
  at: Date,
  weather?: WeatherSample,
): Promise<PageMeasure> {
  const context = await browser.newContext();
  try {
    await context.clock.setFixedTime(at);
    if (weather) {
      await context.route('**/weather.json', (route) =>
        route.fulfill({
          contentType: 'application/json',
          headers: { 'cache-control': 'no-store' },
          body: JSON.stringify(sampleWeather(weather, at)),
        }),
      );
    }
    await context.addInitScript(() => {
      const seen = { lcp: [] as unknown[], shifts: [] as unknown[] };
      Object.assign(window, { __perf: seen });
      const describe = (element: Element | null) => {
        if (!element) return '';
        const classes = [...element.classList].slice(0, 2).map((name) => `.${name}`);
        return `${element.tagName.toLowerCase()}${classes.join('')}`;
      };
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as (PerformanceEntry & {
          element: Element | null;
          url: string;
        })[]) {
          seen.lcp.push({
            startTime: entry.startTime,
            element: describe(entry.element),
            url: entry.url,
          });
        }
      }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as (PerformanceEntry & {
          value: number;
          hadRecentInput: boolean;
        })[]) {
          seen.shifts.push({
            startTime: entry.startTime,
            value: entry.value,
            hadRecentInput: entry.hadRecentInput,
          });
        }
      }).observe({ type: 'layout-shift', buffered: true });
    });
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: profile.latencyMs,
      downloadThroughput: profile.downloadBps,
      uploadThroughput: profile.uploadBps,
    });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: profile.cpuRate });

    const kinds = new Map<string, ByteKind>();
    const bytes: Record<ByteKind, number> = {
      document: 0,
      stylesheet: 0,
      script: 0,
      font: 0,
      image: 0,
      other: 0,
    };
    const inFlight = new Set<string>();
    let lastActivity = Date.now();
    let counting = true;
    cdp.on('Network.requestWillBeSent', ({ requestId }) => {
      inFlight.add(requestId);
      lastActivity = Date.now();
    });
    cdp.on('Network.responseReceived', ({ requestId, type }) => {
      kinds.set(requestId, KINDS[type] ?? 'other');
    });
    cdp.on('Network.loadingFinished', ({ requestId, encodedDataLength }) => {
      inFlight.delete(requestId);
      lastActivity = Date.now();
      if (counting) bytes[kinds.get(requestId) ?? 'other'] += encodedDataLength;
    });
    cdp.on('Network.loadingFailed', ({ requestId }) => {
      inFlight.delete(requestId);
      lastActivity = Date.now();
    });

    await page.goto(url, { waitUntil: 'load' });
    const loaded = Date.now();
    while (Date.now() - loaded < LONGEST_MS) {
      if (inFlight.size === 0 && Date.now() - lastActivity >= QUIET_MS) break;
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    counting = false;

    const seen = await page.evaluate(() => {
      const { lcp, shifts } = (
        window as unknown as { __perf: { lcp: unknown[]; shifts: unknown[] } }
      ).__perf;
      const family = (name: string) =>
        name
          .replace(/^"|"$/g, '')
          .replace(/ fallback: .*$/, '')
          .replace(/-[0-9a-f]{16}$/, '');
      const loadedFamilies = [...document.fonts]
        .filter((face) => face.status === 'loaded')
        .map((face) => family(face.family));
      // which family a font file belongs to, from the @font-face rules of the page
      const fileFamily = new Map<string, string>();
      const walk = (rules: CSSRuleList, base: string) => {
        for (const rule of rules) {
          if (rule instanceof CSSFontFaceRule) {
            const name = family(rule.style.getPropertyValue('font-family'));
            for (const [, src] of rule.style
              .getPropertyValue('src')
              .matchAll(/url\("?([^")]+)"?\)/g)) {
              fileFamily.set(new URL(src!, base).href, name);
            }
          } else if ('cssRules' in rule) {
            walk((rule as CSSGroupingRule).cssRules, base);
          }
        }
      };
      for (const sheet of document.styleSheets) {
        try {
          walk(sheet.cssRules, sheet.href ?? location.href);
        } catch {
          // a stylesheet of another origin keeps its rules
        }
      }
      const preloaded = [
        ...document.querySelectorAll<HTMLLinkElement>('link[rel="preload"][as="font"]'),
      ].map((link) => fileFamily.get(link.href) ?? link.href);
      const hero = document.querySelector<HTMLElement>('.hero');
      return {
        hero: hero
          ? {
              state: hero.dataset.weatherState ?? '',
              weather: hero.dataset.weather ?? null,
            }
          : null,
        lcp: lcp as { startTime: number; element: string; url: string }[],
        shifts: shifts as Shift[],
        fontFamilies: [...new Set(loadedFamilies)].sort(),
        fontPreloads: [...new Set(preloaded)].sort(),
      };
    });
    const largest = seen.lcp.at(-1);
    const file = largest?.url ? new URL(largest.url).pathname.split('/').pop() : '';
    return {
      lcpMs: largest?.startTime ?? Number.NaN,
      lcpElement: largest ? `${largest.element}${file ? ` (${file})` : ''}` : '',
      cls: sessionCls(seen.shifts),
      bytes,
      fontFamilies: seen.fontFamilies,
      fontPreloads: seen.fontPreloads,
      hero: seen.hero,
    };
  } finally {
    await context.close();
  }
}
