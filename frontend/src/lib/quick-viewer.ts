/**
 * What the quick viewer's CSS and its `sizes` both have to know (quick-viewer.css,
 * QuickViewer.astro). The CSS says them in its own units; lib/quick-viewer.test.ts reads the CSS
 * and holds these to it, so one cannot move without the other.
 */

/** the print's widest, the column's on a phone, 48 rem from about a tablet */
export const MAX_REM = 48;

/**
 * What the window keeps above a print, in rem: a jump to it stops under the sticky bar, 72 px
 * and --space-m under it (--sheet-stop in base.css), as quick-viewer.css counts it.
 */
export const STOP_REM = 72 / 16 + 1.5;

/**
 * The width a print shows at, for the browser to pick a picture by: the column of the sheet
 * (100vw less its padding of max(24px, 4vw)) up to 48 rem, which it reaches at 52.1875 rem, and
 * on a wider screen the height of the window, when that is what holds a print back. A standing
 * photo is held back by the height on a tablet too, so the column's width and the height's are
 * the lesser of the two there (and on a phone, which a tall window leaves to the column).
 *
 * A browser whose `sizes` parser does not take min() skips that entry and reads the next one with
 * the same condition: the column alone, as before min() came (final review of plan 7B).
 */
export function viewerSizes(ratio: number, roomRem: number): string {
  const tall = (MAX_REM / ratio + roomRem).toFixed(2);
  const high = `calc((100vh - ${roomRem.toFixed(2)}rem) * ${ratio.toFixed(4)})`;
  return [
    `(max-width: 37.5rem) min(calc(100vw - 48px), ${high})`,
    '(max-width: 37.5rem) calc(100vw - 48px)',
    `(max-width: 52.1875rem) min(92vw, ${high})`,
    '(max-width: 52.1875rem) 92vw',
    `(min-height: ${tall}rem) ${MAX_REM}rem`,
    high,
  ].join(', ');
}
