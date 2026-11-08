import { mulberry32 } from '../../../tools/lib/noise';

/** Where a heading's copy of the marker tile starts, so two headings never share their strokes. */
export function markerStyle(seed: number): string {
  const rand = mulberry32(seed * 23 + 3);
  const em = () => (rand() * 7.99).toFixed(2);
  return `--marker-offset: ${em()}em ${em()}em`;
}
