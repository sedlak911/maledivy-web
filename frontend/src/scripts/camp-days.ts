/**
 * The days of the camp. The static page cannot know which day it is, so the block "Během tábora"
 * ships hidden and this module shows it between the camp's first and last day (inclusive).
 * Calendar dates are read in Prague, whatever the visitor's own zone is.
 */

const PRAGUE_DAY = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Prague',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** whether `now` falls on a day of the camp; dates are ISO `YYYY-MM-DD`, both ends count */
export function campIsOn(od: string | undefined, konec: string | undefined, now: Date): boolean {
  if (!od || !konec) return false;
  // en-CA writes YYYY-MM-DD, which compares as text the way dates compare
  const today = PRAGUE_DAY.format(now);
  return od <= today && today <= konec;
}

import { everyWhileVisible, onShownAgain } from './shown-again';

/** how often a page left in front looks at the day again */
export const CAMP_DAYS_LOOK_MS = 30 * 60 * 1000;

/** shows #behem-tabora on a day of the camp and hides it on any other */
export function revealDuringCamp(doc: Document, now = new Date()): void {
  const block = doc.querySelector<HTMLElement>('#behem-tabora');
  if (!block) return;
  block.hidden = !campIsOn(block.dataset.od, block.dataset.do, now);
}

/** looks at the day now, when the page is shown again and every half hour while it is in front */
export function initCampDays(
  doc: Document = document,
  win: EventTarget = window,
  clock: () => Date = () => new Date(),
): void {
  const look = () => revealDuringCamp(doc, clock());
  look();
  onShownAgain(look, win, doc);
  everyWhileVisible(look, CAMP_DAYS_LOOK_MS, doc);
}
