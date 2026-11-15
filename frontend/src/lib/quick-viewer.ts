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
