/**
 * Tries a slow start again when it hangs (code review Z12, Z33): an attempt that does not answer
 * within `ms`, or fails with Playwright's own `TimeoutError`, is tried again. Any other error is a
 * real failure and is thrown at once. An attempt that answers after its time is handed to `onLate`
 * so that it can be cleaned up (a browser context that nobody closes keeps the machine busy).
 */
export async function retryHung<T>(
  attempt: () => Promise<T>,
  options: { label: string; tries?: number; ms?: number; onLate?: (late: T) => unknown },
): Promise<T> {
  const { label, tries = 3, ms = 15_000, onLate } = options;
  const HUNG = Symbol('hung');
  for (let n = 1; n <= tries; n += 1) {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let timedOut = false;
    const pending = attempt();
    const clock = new Promise<typeof HUNG>((resolve) => {
      timer = setTimeout(() => {
        timedOut = true;
        resolve(HUNG);
      }, ms);
    });
    pending.then(
      (value) => {
        if (timedOut) void onLate?.(value);
      },
      () => {},
    );
    try {
      const outcome = await Promise.race([pending, clock]);
      if (outcome !== HUNG) return outcome as T;
    } catch (error) {
      if ((error as { name?: string } | null)?.name !== 'TimeoutError') throw error;
    } finally {
      clearTimeout(timer);
    }
    console.warn(`[${label}] attempt ${n} hung, trying again`);
  }
  throw new Error(`${label}: hung ${tries} times`);
}
