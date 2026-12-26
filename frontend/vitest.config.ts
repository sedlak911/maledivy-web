/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

export default getViteConfig({
  test: {
    include: ['tools/**/*.test.ts', 'src/**/*.test.ts'],
    environment: 'node',
    // the generators draw whole textures: on a busy machine the default 5 s fails a sound test
    testTimeout: 60_000,
    passWithNoTests: true,
  },
});
