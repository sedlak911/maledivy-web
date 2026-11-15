/**
 * The colours of tokens.generated.css: every `--name: #RRGGBB;` of the first :root block, which
 * holds the day values. The key is the name without the leading dashes. The value stays as written.
 * The build may read nothing outside frontend/ (Z103), and this file is what DESIGN.md gives:
 * generated-files.test.ts keeps the two byte for byte.
 */
export function tokenColors(css: string): Record<string, string> {
  const start = css.search(/:root\s*\{/);
  if (start < 0) return {};
  const open = css.indexOf('{', start);
  const end = css.indexOf('}', open);
  const block = css.slice(open + 1, end < 0 ? undefined : end);
  const colors: Record<string, string> = {};
  for (const m of block.matchAll(/--([\w-]+)\s*:\s*(#[0-9A-Fa-f]{6})\s*;/g)) colors[m[1]] = m[2];
  return colors;
}
