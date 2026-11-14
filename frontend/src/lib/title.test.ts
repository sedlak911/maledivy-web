import { describe, expect, it } from 'vitest';
import { pageTitle } from './title';

describe('pageTitle', () => {
  it('names the page, then the site', () => {
    expect(pageTitle('Ke stažení')).toBe('Ke stažení — DT Maledivy');
  });

  it('without a name it is the site alone', () => {
    expect(pageTitle()).toBe('DT Maledivy');
    expect(pageTitle('')).toBe('DT Maledivy');
  });
});
