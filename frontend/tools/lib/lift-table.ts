/**
 * The ambient shadow ramp of DESIGN.md § Elevation & Depth, read from its table: the one place
 * that states lift 1 to 5. A test that needs the numbers reads them here instead of copying them.
 */
export interface Lift {
  n: number;
  /** the ambient offset in px, times the light direction */
  D: number;
  blur: number;
  alpha: number;
}

const NUMBER = String.raw`(\d+(?:[.,]\d+)?)`;
const AMBIENT = new RegExp(`D ${NUMBER} px, blur ${NUMBER} px, α\\.(\\d+)`);

export function liftRamp(markdown: string): Lift[] {
  const start = markdown.indexOf('## Elevation & Depth');
  const section = start < 0 ? '' : markdown.slice(start).split(/\n## /)[0];
  const rows = section.split('\n').filter((line) => line.startsWith('|'));
  const num = (s: string) => Number(s.replace(',', '.'));
  return [1, 2, 3, 4, 5].map((n) => {
    const row = rows.find((line) => line.split('|')[1]?.trim() === String(n));
    const m = row ? AMBIENT.exec(row.split('|')[3] ?? '') : null;
    if (!m) throw new Error(`DESIGN.md § Elevation & Depth: no lift ${n} in the table`);
    return { n, D: num(m[1]), blur: num(m[2]), alpha: Number(`0.${m[3]}`) };
  });
}
