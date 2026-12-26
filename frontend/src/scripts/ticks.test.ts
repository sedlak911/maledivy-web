import { describe, expect, it } from 'vitest';
import { keptTicks, keepTicks } from './ticks';

const storage = (first: Record<string, string> = {}) => {
  const kept = new Map(Object.entries(first));
  return {
    getItem: (key: string) => kept.get(key) ?? null,
    setItem: (key: string, value: string) => void kept.set(key, value),
  };
};
/** a private window, or a browser told to keep nothing */
const refusing = {
  getItem: () => {
    throw new DOMException('no', 'SecurityError');
  },
  setItem: () => {
    throw new DOMException('no', 'SecurityError');
  },
};

describe('what is ticked stays in this browser', () => {
  it('comes back as it was kept', () => {
    const store = storage();
    keepTicks(() => store, 'kokosy', ['uzlu', 'sifer']);
    expect(keptTicks(() => store, 'kokosy')).toEqual(new Set(['uzlu', 'sifer']));
    expect(keptTicks(() => store, 'packing')).toEqual(new Set());
  });

  it('something else under the key is nothing ticked, not an error', () => {
    for (const value of ['{', '7', '{"a":1}', 'null'])
      expect(keptTicks(() => storage({ kokosy: value }), 'kokosy')).toEqual(new Set());
    expect(keptTicks(() => storage({ kokosy: '["uzlu",3]' }), 'kokosy')).toEqual(new Set(['uzlu']));
  });

  it('a browser that keeps nothing still lets one tick', () => {
    expect(keptTicks(() => refusing, 'kokosy')).toEqual(new Set());
    expect(() => keepTicks(() => refusing, 'kokosy', ['uzlu'])).not.toThrow();
    const none = () => {
      throw new DOMException('no', 'SecurityError');
    };
    expect(keptTicks(none, 'kokosy')).toEqual(new Set());
    expect(() => keepTicks(none, 'kokosy', ['uzlu'])).not.toThrow();
  });
});
