/**
 * An SVG as a data URI for `url("…")` in a CSS value or a style attribute. The URL is not
 * percent-encoded as a whole: only `%`, `#`, `<` and `>` need it, and a `"` would end the url(),
 * so it becomes `'`; a `'` in the input would be mistaken for that, so it throws. The 326 kB of masks on the landing page were 42 % escapes (plan 7B, task 3).
 */
export const svgUri = (svg: string): string => {
  const quote = svg.indexOf("'");
  if (quote !== -1) {
    // swapping " for ' would mix it up with this one
    throw new Error(
      `svgUri: a single quote in the SVG, near "${svg.slice(Math.max(0, quote - 20), quote + 20)}"`,
    );
  }
  return `data:image/svg+xml,${svg
    .replace(/"/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/%/g, '%25')
    .replace(/#/g, '%23')
    .replace(/</g, '%3C')
    .replace(/>/g, '%3E')}`;
};
