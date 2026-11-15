import { caught } from './diag';

/**
 * Starts a page's modules one by one (code review K3). A step that throws, or whose promise is
 * rejected, is told in the console by its name, and the steps after it start all the same: a
 * broken choreography must not take the weather or the camp days with it.
 */
export function run(
  steps: ReadonlyArray<readonly [name: string, step: () => void | Promise<void>]>,
): void {
  for (const [name, step] of steps) {
    const fail = (error: unknown) => {
      console.error(`[maledivy] ${name} failed`, error);
      caught(`${name} failed: ${error}`);
    };
    try {
      void Promise.resolve(step()).catch(fail);
    } catch (error) {
      fail(error);
    }
  }
}
