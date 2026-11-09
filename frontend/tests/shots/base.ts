import { test as base } from '@playwright/test';

export * from '@playwright/test';

/**
 * The head script takes the lighting from the clock (ADR 0008), so a suite run at night would test
 * another page. Everything here runs at noon in July unless a test sets its own time.
 */
export const test = base.extend({
  context: async ({ context }, use) => {
    await context.clock.setFixedTime(new Date('2026-07-15T12:00:00+02:00'));
    await use(context);
  },
});
