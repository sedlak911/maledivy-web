/**
 * Notes for whoever debugs a page, silent for everyone else: they go to the console only after the
 * address had ?debug, and then for the rest of the tab; ?debug=0 ends it (code review K1). The
 * page's state itself stays readable without them: `.hero[data-weather-state]`,
 * `html[data-frame-ms]`, `html[data-motion-auto]`. The landing page and the cinema load the panel
 * with the switches and the copy button (scripts/debug.ts) by a dynamic import, only on ?debug.
 */
const KEY = 'maledivy-debug';

/** whether the address had ?debug, or an earlier one in this tab did and ?debug=0 has not ended it */
export function debugging(): boolean {
  try {
    const flag = new URLSearchParams(location.search).get('debug');
    if (flag === '0') sessionStorage.removeItem(KEY);
    else if (flag !== null) sessionStorage.setItem(KEY, '1');
    return sessionStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

const on = typeof location !== 'undefined' && debugging();

const KEPT = 5;
const errors: string[] = [];

/**
 * the last five errors since this module was evaluated, which is as early as a module of the page
 * can listen: the panel (debug.ts) reads them. Silent, and empty, without ?debug
 */
export const recentErrors = (): readonly string[] => errors;

export function caught(message: string): void {
  if (!on) return;
  errors.push(message);
  if (errors.length > KEPT) errors.shift();
}

if (on) {
  addEventListener('error', (event) => caught(event.message || String(event.error)));
  addEventListener('unhandledrejection', (event) => caught(`unhandledrejection: ${event.reason}`));
}

/** `note('weather', 'stale', reading)` → `[maledivy:weather] stale {…}` while debugging */
export function note(space: string, ...details: unknown[]): void {
  if (on) console.info(`[maledivy:${space}]`, ...details);
}
