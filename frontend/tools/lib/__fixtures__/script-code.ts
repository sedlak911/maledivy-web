// a script that names tokens in comments and composes one in a string: var(--in-a-line-comment)
/* var(--in-a-block-comment) !important */
export const strip = (k: number) =>
  `--strip: var(--edge-${k}-top-1); /* still the string */ url(https://x.cz//y)`;

/** var(--in-a-doc-comment) */
export const read = (style: { getPropertyValue(name: string): string }) =>
  style.getPropertyValue('--hero-scrub'); // var(--after-the-code)
