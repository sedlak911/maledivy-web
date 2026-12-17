import { expect, test } from '@playwright/test';
import { routes } from '../../src/lib/routes';
import { BUDGET, PROFILES } from '../../tools/lib/budget';

// One tap per navigation. This is a lab sample of interaction latency, not field INP.
// The first-input entry confirms the browser measured the tap even when every event
// falls below the 16 ms floor of the event observer.
for (const [name, target, result] of [
  ['menu', '.site-nav__toggle', '#site-menu:popover-open'],
  ['cookie note', '.cookie-note [data-notice-close]', 'html[data-notice-closed~="cookies"]'],
  ['question', '#faq details:first-of-type summary', '#faq details[open]'],
] as const) {
  test(`tap to next paint: ${name}`, async ({ page }) => {
    const session = await page.context().newCDPSession(page);
    await session.send('Emulation.setCPUThrottlingRate', { rate: PROFILES.fast4g.cpuRate });
    await page.goto(routes.parents);
    await page.evaluate(() => document.fonts.ready);
    const button = page.locator(target).first();
    await button.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    const sample = await page.evaluateHandle(() => {
      const durations: number[] = [];
      const record = (entries: PerformanceEntry[]) => {
        for (const entry of entries) {
          if ((entry as PerformanceEventTiming).interactionId) durations.push(entry.duration);
        }
      };
      const observer = new PerformanceObserver((list) => record(list.getEntries()));
      const options = { type: 'event', durationThreshold: 16 };
      observer.observe(options);
      return () => {
        record(observer.takeRecords());
        observer.disconnect();
        return Math.max(performance.getEntriesByType('first-input')[0]!.duration, ...durations);
      };
    });
    await button.tap();
    await expect(page.locator(result).first()).toBeVisible();
    await page.waitForFunction(() => performance.getEntriesByType('first-input').length > 0);
    const duration = await sample.evaluate(async (read) => {
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      );
      return read();
    });
    console.log(`${name}: ${duration} ms`);
    expect(duration).toBeLessThanOrEqual(BUDGET.inpMs);
  });
}
