import { describe, expect, it } from 'vitest';
import { labPages, labStaticPaths } from './index';

describe('lab router', () => {
  it('emits no lab routes unless LAB_ENABLED is set', () => {
    expect(labStaticPaths(undefined)).toEqual([]);
    expect(labStaticPaths('')).toEqual([]);
    expect(labStaticPaths('0')).toEqual([]);
  });

  it('emits one route per registered lab page when enabled', () => {
    const paths = labStaticPaths('1');
    expect(paths.map((p) => p.params.page)).toEqual(Object.keys(labPages));
    expect(paths.map((p) => p.params.page)).toContain('paper');
    expect(paths.map((p) => p.params.page)).toContain('brand');
    expect(paths.map((p) => p.params.page)).toContain('hardware');
  });
});
