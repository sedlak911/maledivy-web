/**
 * The first error of a page goes to the site's own server (code review Z96, docs/ops/observability.md):
 * `POST /_chyba` with what failed, in which file and line, and on which page. Nothing about the
 * visitor, and of the address only its path. One is enough to know that a page is broken, and those
 * after it mostly follow from it. Listens in every page that runs its modules by scripts/run.ts,
 * in the production build only.
 */
const MESSAGE = 240;
const FILE = 80;
const PATH = 200;

/** called off by the browser itself, or told without a word of what happened */
const NOTHING = /\bAbortError\b|\bTransition was |^Script error|^ResizeObserver loop/;

/** an address in a trace and its line: the host with its port, the path, then `:12` or `:12:140` */
const PLACE = /([a-z-]+:\/\/[^\s()/?#]+\/[^\s()?#]*?)(?:[?#][^\s():]*)?:(\d+)/g;

/** where in the site's own files: `hero.Ab12.js:3`, or `inline:12` for a script in the page */
function place(trace: string, origin: string): string | undefined {
  for (const [, address = '', line] of trace.matchAll(PLACE)) {
    if (!address.startsWith(`${origin}/`)) continue;
    return `${(address.split('/').pop() || 'inline').slice(-FILE)}:${line}`;
  }
  return undefined;
}

export function failure(
  text: string,
  trace: string,
  origin: string,
): { m: string; s: string } | undefined {
  if (NOTHING.test(text)) return undefined;
  const s = place(trace, origin);
  // somebody else's file: an extension, or what an app's own browser puts into the page
  if (!s && trace.includes('://')) return undefined;
  return { m: text.replace(/(:\/\/[^\s?#]*)[?#]\S*/g, '$1').slice(0, MESSAGE), s: s ?? '' };
}

export function reporter(origin: string, path: string, send: (address: string) => void) {
  let told = false;
  return (text: string, trace = ''): void => {
    const what = told ? undefined : failure(text, trace, origin);
    if (!what) return;
    told = true;
    send(`/_chyba?${new URLSearchParams({ ...what, p: path.slice(0, PATH) })}`);
  };
}

/** neither the dev server nor the preview under a path of its own (ADR 0036) has anyone to tell */
const live = import.meta.env.PROD && import.meta.env.BASE_URL === '/';

export const report = live
  ? reporter(location.origin, location.pathname, (address) => {
      // told as the page is being left, too; when it cannot be, nobody needs to know
      const how = { method: 'POST', keepalive: true, credentials: 'omit' } as const;
      fetch(address, how).catch(() => undefined);
    })
  : () => undefined;

export const traceOf = (error: unknown): string =>
  (error instanceof Error ? error.stack : '') ?? '';

if (live) {
  addEventListener('error', (event) =>
    report(event.message, event.filename && `${event.filename}:${event.lineno}`),
  );
  addEventListener('unhandledrejection', ({ reason }) => report(String(reason), traceOf(reason)));
}
