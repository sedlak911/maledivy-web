import { caught } from './diag';
import { report, traceOf } from './report';

type Steps = ReadonlyArray<readonly [name: string, step: () => void | Promise<void>]>;

/**
 * Safari starts a module script before the page's stylesheets have come, Chromium and Firefox hold
 * it back. A step that measures would measure a page without styles: on a first visit the hero was
 * built like that, its palms lay over the words and the night faded out of a day (found in WebKit
 * on 2026-12-26). A stylesheet on its way has no `sheet`; one that failed never gets it, so the
 * page's own load lets the steps go as well.
 */
function untilStyled(doc: Document | undefined): Promise<unknown> | undefined {
  if (!doc || doc.readyState === 'complete') return undefined;
  const coming = [...doc.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].filter(
    ({ sheet }) => !sheet,
  );
  if (!coming.length) return undefined;
  const told = (target: EventTarget, type: string) =>
    new Promise<void>((done) => target.addEventListener(type, () => done(), { once: true }));
  const all = coming.map((link) => Promise.race([told(link, 'load'), told(link, 'error')]));
  return Promise.race([Promise.all(all), told(doc.defaultView!, 'load')]);
}

/**
 * Starts a page's modules one by one (code review K3), once the page has its styles. A step that
 * throws, or whose promise is rejected, is told in the console by its name and to the site's own
 * server (scripts/report.ts), and the steps after it start all the same: a broken choreography must
 * not take the weather or the camp days with it.
 */
export function run(steps: Steps, doc: Document | undefined = globalThis.document): void {
  const start = () => {
    for (const [name, step] of steps) {
      const fail = (error: unknown) => {
        console.error(`[maledivy] ${name} failed`, error);
        caught(`${name} failed: ${error}`);
        report(`${name} failed: ${error}`, traceOf(error));
      };
      try {
        void Promise.resolve(step()).catch(fail);
      } catch (error) {
        fail(error);
      }
    }
  };
  const styled = untilStyled(doc);
  if (styled) void styled.then(start);
  else start();
}
