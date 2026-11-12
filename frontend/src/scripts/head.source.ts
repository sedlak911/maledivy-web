/**
 * The one inline script of the site (docs/adr/0005, 0008, 0020). It runs in <head> before the
 * first paint, so it sets what the styles read from <html> and must never throw.
 *
 * This is the readable source. `make head` (tools/generate-head.ts) builds the shipped
 * `head.inline.js` from it and writes its CSP hash into ops/nginx/security-headers.conf.
 */
const root = document.documentElement;
const data = root.dataset;

const NOTICE_KEY = 'notice-closed';
const LIGHTING_KEY = 'lighting';
const MODE_KEY = 'lighting-mode';
const MOTION_KEY = 'motion-paused';
/** a chosen lighting lasts 16.7 h at most (ADR 0008) */
const LIGHTING_LIFETIME = 6e7;

/** Sunrise and sunset at Borač (decimal hours, local time), one value per month, January first. */
const SUNRISE = [7.8, 7.1, 6.2, 6.1, 5.3, 4.9, 5.2, 5.9, 6.6, 7.4, 7.2, 7.8];
const SUNSET = [16.5, 17.3, 18.1, 19.9, 20.6, 21.1, 21, 20.4, 19.3, 18.1, 16.4, 16.1];

/** Storage may be missing or blocked (private window); then nothing is remembered. */
const read = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // the choice then holds until the page is closed
  }
};

const now = new Date();
const month = now.getMonth();
const hour = now.getHours() + now.getMinutes() / 60;
const sunrise = SUNRISE[month];
const sunset = SUNSET[month];

// Notices the visitor has closed before: ids separated by a space (an old single id is a list of one)
const closedNotices = read(NOTICE_KEY);
if (closedNotices) data.noticeClosed = closedNotices;

// The stored pause of the hero loops is on before the first paint, so the loops never start
if (read(MOTION_KEY) === '1') data.motion = 'paused';

// Night is half an hour past sunset until half an hour before sunrise: 'n' or 'd'
const clock = hour < sunrise - 0.5 || hour > sunset + 0.5 ? 'n' : 'd';

// The look is the base: the visitor's mode, else the clock (lighting.ts holds the same rule)
const stored = read(MODE_KEY);
const mode = stored === 'den' || stored === 'noc' ? stored : 'auto';
data.lightingMode = mode;
const base = mode === 'den' ? 'd' : mode === 'noc' ? 'n' : clock;

// A chosen lighting is `<chosen><base then><time>`; it counts only while the base is still the same
let lighting = base;
const chosen = read(LIGHTING_KEY);
if (chosen && chosen[1] === base && +now - +chosen.slice(2) < LIGHTING_LIFETIME) {
  lighting = chosen[0];
  // weather.ts leaves a look alone while this is on <html>: the head honoured the choice, so must it
  data.lightingChosen = '';
} else if (chosen) write(LIGHTING_KEY, '');

const paintLighting = () => {
  data.lighting = lighting === 'n' ? 'night' : 'day';
};
paintLighting();

data.phase =
  clock === 'n' ? 'night' : hour < sunrise + 2 ? 'morning' : hour > sunset - 2 ? 'evening' : 'day';
data.season =
  month > 10 || month < 2 ? 'winter' : month > 7 ? 'autumn' : month < 5 ? 'spring' : 'summer';

addEventListener('click', (event) => {
  const target = event.target as Element;
  const close = target.closest?.<HTMLElement>('[data-notice-close]');
  if (close) {
    const id = close.dataset.noticeClose as string;
    const list = (data.noticeClosed ?? '').split(' ').filter(Boolean);
    if (!list.includes(id)) list.push(id);
    data.noticeClosed = list.join(' ');
    write(NOTICE_KEY, data.noticeClosed);
  } else if (target.closest?.('[data-lighting-toggle]')) {
    lighting = data.lighting === 'night' ? 'd' : 'n';
    data.lightingChosen = '';
    write(LIGHTING_KEY, lighting + base + Date.now());
    if (document.startViewTransition) document.startViewTransition(paintLighting);
    else paintLighting();
  } else {
    // a link inside a popover closes it
    target.closest?.('a')?.closest<HTMLElement>('[popover]')?.hidePopover?.();
  }
});
