/**
 * One rule for day and night (ADR 0008, 0020). The look is the base: the visitor's mode
 * (`lighting-mode`), or else the clock. A click on the sun is a temporary choice over that base.
 * The head script (head.source.ts) applies the same rule before the first paint; head-script.test.ts
 * keeps the two in agreement.
 */
export type LightingMode = 'auto' | 'den' | 'noc';

export const MODE_KEY = 'lighting-mode';
export const OVERRIDE_KEY = 'lighting';
/** a chosen lighting lasts 16.7 h at most */
export const LIGHTING_LIFETIME = 6e7;

type Reader = Pick<Storage, 'getItem'> | null;

function safeGet(storage: Reader, key: string): string | null {
  try {
    return storage ? storage.getItem(key) : null;
  } catch {
    return null;
  }
}

/** what the visitor set in the settings; anything missing, unknown or unreadable means the sun times */
export function readMode(storage: Reader): LightingMode {
  const value = safeGet(storage, MODE_KEY);
  return value === 'den' || value === 'noc' ? value : 'auto';
}

/**
 * the sun's temporary choice, as stored: `<chosen><base><time>`. The head script writes it on a
 * click; a page that has caught up since (weather.ts) stores the click again over its new base
 */
export function readOverride(storage: Reader): string | null {
  return safeGet(storage, OVERRIDE_KEY);
}

export function baseOf(mode: LightingMode, clockNight: boolean): 'd' | 'n' {
  if (mode === 'den') return 'd';
  if (mode === 'noc') return 'n';
  return clockNight ? 'n' : 'd';
}

/**
 * the sun's choice while it still counts: made over this very base, and not older than 16.7 h.
 * The head script shows night for the letter `n` and day for any other (ADR 0030), so a broken
 * letter over this very base is day here too, and counts as a choice as it does there
 */
export function chosenOver(
  override: string | null,
  base: 'd' | 'n',
  now: number,
): 'd' | 'n' | null {
  if (!override || override.length < 3 || override[1] !== base) return null;
  return now - +override.slice(2) < LIGHTING_LIFETIME ? (override[0] === 'n' ? 'n' : 'd') : null;
}

export function resolveLighting(input: {
  mode: LightingMode;
  clockNight: boolean;
  override: string | null;
  now: number;
}): 'day' | 'night' {
  const base = baseOf(input.mode, input.clockNight);
  return (chosenOver(input.override, base, input.now) ?? base) === 'n' ? 'night' : 'day';
}

/** the latest value asked for per page: a soft change still waiting for its transition yields to it */
const wanted = new WeakMap<HTMLElement, 'day' | 'night'>();

/**
 * the only writer of data-lighting outside the head script; a soft change cross-fades where the
 * browser can. While it waits for its transition the visitor may choose: a look in the settings or
 * a click on the sun (both in the head script) change data-lighting-mode or data-lighting-chosen,
 * and then the change that waited is no longer what the page should show
 */
export function setLighting(root: HTMLElement, value: 'day' | 'night', soft: boolean): void {
  wanted.set(root, value);
  if (root.dataset.lighting === value) return;
  const { dataset } = root;
  const choice = () => `${dataset.lightingMode} ${'lightingChosen' in dataset}`;
  const asked = choice();
  const paint = () => {
    if (wanted.get(root) === value && choice() === asked) dataset.lighting = value;
  };
  const doc = root.ownerDocument as Document & {
    startViewTransition?: (cb: () => void) => unknown;
  };
  if (soft && doc.startViewTransition) doc.startViewTransition(paint);
  else paint();
}
