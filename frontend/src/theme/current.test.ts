import { describe, expect, it } from 'vitest';
import { theme, themeShown } from './current';

describe('the theme of the year', () => {
  it('a draft shows only with the lab on', () => {
    expect(themeShown({ rok: 2027, draft: true }, false)).toBe(false);
    expect(themeShown({ rok: 2027, draft: true }, true)).toBe(true);
  });

  it('a confirmed theme shows everywhere', () => {
    expect(themeShown({ rok: 2027, draft: false }, false)).toBe(true);
  });

  // a tripwire on purpose: the sample must not reach the public by accident. It changes the day the
  // owner brings the real theme (docs/obsah-chybi.md)
  it('the sample theme stays a draft until the owner brings a real one', () => {
    expect(theme.draft).toBe(true);
  });
});
