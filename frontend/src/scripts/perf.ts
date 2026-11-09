/**
 * Whether this browser can carry the hero's loops (DESIGN.md § Motion). Two kinds of evidence: what
 * it says about itself, and how its frames really come. Neither is the visitor's choice, so nothing
 * here is remembered, and whatever the visitor chose wins (motion-toggle.ts).
 */

export interface BrowserSigns {
  deviceMemory?: number;
  hardwareConcurrency?: number;
  saveData?: boolean;
}

/** told by the hero's script that the frames came too slowly, long after it built its timeline */
export const WEAK_EVENT = 'motion:weak';

/** 25 frames a second */
const SLOW_FRAME_MS = 40;
/** fewer frames than this say nothing: the tab was hidden, or it was only a moment */
const ENOUGH_FRAMES = 20;
const SETTLE_MS = 500;
const WATCH_MS = 2500;

/**
 * Only a browser that tells its memory is believed about its cores: Safari and a Firefox guarding
 * against fingerprinting give a made-up low number, and those are left to the frames.
 */
export function weakByNature({ deviceMemory, hardwareConcurrency, saveData }: BrowserSigns) {
  if (saveData) return true;
  if (deviceMemory === undefined) return false;
  return deviceMemory <= 2 || (hardwareConcurrency ?? Infinity) <= 2;
}

/** the median, so that a few long frames while the page was loading count for nothing */
export function slowFrames(frames: number[]): boolean {
  if (frames.length < ENOUGH_FRAMES) return false;
  const sorted = [...frames].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)]! > SLOW_FRAME_MS;
}

export function browserSigns(): BrowserSigns {
  const browser = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  return {
    ...(browser.deviceMemory !== undefined && { deviceMemory: browser.deviceMemory }),
    hardwareConcurrency: browser.hardwareConcurrency,
    ...(browser.connection?.saveData !== undefined && { saveData: browser.connection.saveData }),
  };
}

/** measures a short while after the page has loaded, and only says something if it was slow */
export function watchFrames(onSlow: () => void): void {
  const measure = () => {
    const frames: number[] = [];
    const end = performance.now() + WATCH_MS;
    let last = performance.now();
    const frame = (now: number) => {
      if (document.hidden) return;
      frames.push(now - last);
      last = now;
      if (now < end) requestAnimationFrame(frame);
      else if (slowFrames(frames)) onSlow();
    };
    if (!document.hidden) requestAnimationFrame(frame);
  };
  const start = () => window.setTimeout(measure, SETTLE_MS);
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
}
