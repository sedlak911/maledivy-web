/**
 * Boxes that stay ticked in this browser: the packing list (scripts/packing.ts) and the coconuts
 * (scripts/kokosy.ts). Only the names of the ticked ones are kept, under the page's own key, and
 * nothing leaves the browser. The storage is asked for in a function, because in a private window
 * even naming it may throw; without it a tick lasts as long as the page.
 */
type Store = () => Pick<Storage, 'getItem' | 'setItem'>;

export function keptTicks(store: Store, key: string): Set<string> {
  try {
    const kept: unknown = JSON.parse(store().getItem(key) ?? '[]');
    return new Set(Array.isArray(kept) ? kept.filter((it) => typeof it === 'string') : []);
  } catch {
    return new Set();
  }
}

export function keepTicks(store: Store, key: string, names: readonly string[]): void {
  try {
    store().setItem(key, JSON.stringify(names));
  } catch {
    /* a private window */
  }
}
