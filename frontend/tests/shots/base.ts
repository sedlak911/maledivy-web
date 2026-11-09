import { test as base } from '@playwright/test';

export * from '@playwright/test';

/**
 * The head script takes the lighting from the clock (ADR 0008), so a suite run at night would test
 * another page. Everything here runs at noon in July unless a test sets its own time. And a machine
 * busy with six browsers is not a weak browser: the visitor here has chosen the motion to run, so
 * the frames are not measured (perf.ts). tests/shots/perf.spec.ts takes that choice away.
 */
export const test = base.extend({
  context: async ({ context }, use) => {
    await context.clock.setFixedTime(new Date('2026-07-15T12:00:00+02:00'));
    await context.addInitScript(() => {
      try {
        if (localStorage.getItem('motion-paused') === null) {
          localStorage.setItem('motion-paused', '0');
        }
      } catch {
        // about:blank, or a test that has switched the storage off
      }
    });
    await use(context);
  },
});
