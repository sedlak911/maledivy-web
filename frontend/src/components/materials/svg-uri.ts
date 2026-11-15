/**
 * An SVG as a data URI for `url("…")` in a CSS value or a style attribute. The URL is not
 * percent-encoded as a whole: only `%`, `#`, `<` and `>` need it, and a `"` would end the url(),
 * so it becomes `'`. The 326 kB of masks on the landing page were 42 % escapes (plan 7B, task 3).
 */
export const svgUri = (svg: string): string =>
  `data:image/svg+xml,${svg
    .replace(/"/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/%/g, '%25')
    .replace(/#/g, '%23')
    .replace(/</g, '%3C')
    .replace(/>/g, '%3E')}`;
