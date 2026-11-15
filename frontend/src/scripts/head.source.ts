/**
 * The one inline script of the site (docs/adr/0005, 0008, 0020). It runs in <head> before the
 * first paint, so it sets what the styles read from <html> and must never throw.
 *
 * This is the readable source. `make head` (tools/generate-head.ts) builds the shipped
 * `head.inline.js` from it and writes its CSP hash into ops/nginx/security-headers.conf.
 */
export {};
const doc = document;
const on = addEventListener;
const data = doc.documentElement.dataset;

const NOTICE_KEY = 'notice-closed';
const LIGHTING_KEY = 'lighting';
const MODE_KEY = 'lighting-mode';
const MOTION_KEY = 'motion-paused';
/** both copies of the settings (SiteSettings.astro): the bar's and the one in a phone's menu */
const SETTINGS = 'form[data-settings]';
/** a chosen lighting lasts 16.7 h at most (ADR 0008) */
const LIGHTING_LIFETIME = 6e7;
const NIGHT = 'night';

/**
 * Sunrise and sunset at Borač (decimal hours, local time), one value per month, January first. A
 * copy of the tables in weather.ts, which head-script.test.ts compares with these.
 */
const SUNRISE = [7.8, 7.1, 6.2, 6.1, 5.3, 4.9, 5.2, 5.9, 6.6, 7.4, 7.2, 7.8];
const SUNSET = [16.5, 17.3, 18.1, 19.9, 20.6, 21.1, 21, 20.4, 19.3, 18.1, 16.4, 16.1];

/** Storage may be missing or blocked (private window); then nothing is remembered. */
const read = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    // nothing, as if it had never been stored
  }
};
/** writes a value, or with none removes the key */
const write = (key: string, value?: string) => {
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch {
    // the choice then holds until the page is closed
  }
};

/** the letter of the base of a fixed mode; by the sun it is the clock's */
const BASE: Record<string, string> = { den: 'd', noc: 'n' };
// 'n' or 'd': the clock, the base and the look, as `apply` worked them out last; the settings and
// the sun change the last two while the page is open
let clock: string;
let base: string;
let lighting: string;

const look = () => (lighting === 'n' ? NIGHT : 'day');
const paintLighting = () => {
  data.lighting = look();
};

/**
 * What the stored choices and the clock make of <html>. It runs before the first paint, and again
 * on a page that comes back out of the back/forward cache (code review Z2): the visitor may have
 * chosen on another page meanwhile, or the sun may have set. Either way it is a page loaded, so the
 * look is simply there, never a cross-fade.
 */
const apply = () => {
  const now = new Date();
  const month = now.getMonth();
  const hour = now.getHours() + now.getMinutes() / 60;
  const sunrise = SUNRISE[month];
  const sunset = SUNSET[month];

  // Notices the visitor has closed before: ids separated by a space (an old single id is a list of
  // one). Without storage the page keeps what it has closed itself
  const closedNotices = read(NOTICE_KEY);
  if (closedNotices) data.noticeClosed = closedNotices;

  // The stored pause of the hero loops is on before the first paint, so the loops never start.
  // Nothing stored leaves the loops as they are: a weak browser may have paused them by itself
  // (motion-toggle.ts)
  const motion = read(MOTION_KEY);
  if (motion === '1') data.motion = 'paused';
  else if (motion) delete data.motion;

  // Night is half an hour past sunset until half an hour before sunrise
  clock = hour < sunrise - 0.5 || hour > sunset + 0.5 ? 'n' : 'd';

  // The look is the base: the visitor's mode, else the clock (lighting.ts holds the same rule)
  const stored = read(MODE_KEY);
  data.lightingMode = stored === 'den' || stored === 'noc' ? stored : 'auto';
  base = BASE[data.lightingMode] ?? clock;

  // A chosen lighting is `<chosen><base then><time>`; it counts only while the base is still the
  // same
  lighting = base;
  const chosen = read(LIGHTING_KEY);
  if (chosen && chosen[1] === base && +now - +chosen.slice(2) < LIGHTING_LIFETIME) {
    lighting = chosen[0];
    // weather.ts leaves a look alone while this is on <html>: the head honoured the choice, so
    // must it
    data.lightingChosen = '';
  } else {
    delete data.lightingChosen;
    if (chosen) write(LIGHTING_KEY);
  }
  paintLighting();

  data.phase =
    clock === 'n' ? NIGHT : hour < sunrise + 2 ? 'morning' : hour > sunset - 2 ? 'evening' : 'day';
  // data-season is also the sign that this script ran: SiteSettings.astro, NoticeBar.astro and
  // hero/HeroSun.astro read it under `html:not([data-season])`. Keep it set on every path
  data.season =
    month > 10 || month < 2 ? 'winter' : month > 7 ? 'autumn' : month < 5 ? 'spring' : 'summer';
};
apply();

// Coming from another page of the site, the landing page keeps its bar and notice in view: the
// styles do not hide them (the bar is a video player's controls there, bar-arrived.ts). Back
// ('back_forward') always counts: the visitor has been on this page in this history entry, whatever
// its referrer. A link ('navigate') needs a referrer of this site; a reload keeps its referrer but
// starts with the bar away, and 'prerender' too. Where the type is unknown the bar starts away
// (`undefined` matches nothing).
const type = (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming)?.type;
// ('back_forward' sorts before 'c', 'navigate' after it; getEntriesByType is in every browser that
// runs this script at all)
if (/^[nb]/.test(type) && (type < 'c' || doc.referrer.startsWith(location.origin + '/'))) {
  data.arrivedInside = '';
}

/** a change of the look while the page is open cross-fades where the browser can */
const repaint = () => {
  if (data.lighting === look()) return;
  if (doc.startViewTransition) doc.startViewTransition(paintLighting);
  else paintLighting();
};

// The settings: each copy is a form of its own, and both show what the page holds. A copy without
// one of the groups shows the other (code review Z21), and the copies after it still do
const showSettings = () => {
  for (const form of doc.querySelectorAll<HTMLFormElement>(SETTINGS)) {
    if (form.vzhled) form.vzhled.value = data.lightingMode;
    if (form.animace) form.animace.value = data.motion ? 'off' : 'on';
  }
};

on('click', (event) => {
  const target = event.target as Element;
  const { name, value, form } = target as HTMLInputElement;
  const close = target.closest?.<HTMLElement>('[data-notice-close]');
  if (close) {
    const id = close.dataset.noticeClose as string;
    const list = (data.noticeClosed ?? '').split(' ').filter(Boolean);
    if (!list.includes(id)) list.push(id);
    data.noticeClosed = list.join(' ');
    write(NOTICE_KEY, data.noticeClosed);
    // the button goes with its notice, and the focus it had goes on to the page instead of dropping
    // to <body>: the next Tab goes on in the page, and the window stays where it is. From now on a
    // script or a click gives <main> the focus, Tab never stops on it (ADR 0025)
    const main = doc.querySelector('main');
    if (main) {
      main.tabIndex = -1;
      main.focus({ preventScroll: true });
    }
  } else if (target.closest?.('[data-lighting-toggle]')) {
    lighting = data.lighting === NIGHT ? 'd' : 'n';
    data.lightingChosen = '';
    write(LIGHTING_KEY, lighting + base + Date.now());
    repaint();
  } else if (value && form?.matches(SETTINGS)) {
    // A radio of the settings. A click, not a change: it comes on a radio that is checked already
    // too (Podle slunce chosen again must still undo the sun), and on its words, on its label and
    // by the arrow keys. A label, a legend or a fieldset has the form but no value: the radio in it
    // gets a click of its own
    if (name === 'vzhled') {
      // the new base: a fixed mode is stored, by the sun is no stored mode at all. A choice of the
      // sun made over the old base is gone, and the weather may move the look again (weather.ts
      // leaves it alone while data-lighting-chosen is there)
      write(MODE_KEY, BASE[value] && value);
      write(LIGHTING_KEY);
      delete data.lightingChosen;
      data.lightingMode = value;
      base = BASE[value] ?? clock;
      // by the sun is the real sun where the weather has told the page of it (data-phase)
      lighting = BASE[value] ?? (data.phase === NIGHT ? 'n' : 'd');
      repaint();
    } else {
      // the other group, Animace: the hero's loops. motion-toggle.ts hears of it and stops
      // guessing about a weak browser
      // the state is on <html> before the event, for whoever listens (data-motion)
      const paused = value === 'off';
      write(MOTION_KEY, +paused + '');
      if (paused) data.motion = 'paused';
      else delete data.motion;
      doc.dispatchEvent(new Event('settings:motion'));
    }
    showSettings();
  } else {
    // a link inside a popover closes it
    target.closest?.('a')?.closest<HTMLElement>('[popover]')?.hidePopover?.();
  }
});
// a copy that opens shows what holds now (a weak browser may have paused the loops since); without
// popover nothing opens, so they show it from the start too
on('beforetoggle', showSettings, true);
on('DOMContentLoaded', showSettings);
// Back out of the back/forward cache: the page as it was left, under what was chosen since. A load
// ends with a pageshow too, but the head has read it all already. Storage that cannot be read
// (read gives undefined, never null) tells nothing new: the page keeps what was chosen on it, and
// the clock it loaded with
on('pageshow', (event) => {
  if (!(event as PageTransitionEvent).persisted || read(NOTICE_KEY) === undefined) return;
  apply();
  showSettings();
});
