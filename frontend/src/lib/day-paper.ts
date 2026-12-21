import tokens from '../styles/tokens.generated.css?raw';
import type { PaperColor } from '../components/materials/types';

/**
 * The day's colour of a paper, for a picture that keeps its own time of day whatever the page's
 * light is (the day at camp, sections/DayStage.astro): its style sets the tokens back to the day's
 * value for itself, as the swatches of the media kit do. Read from the generated tokens, so
 * DESIGN.md stays the only source.
 */
const DAY = new Map(
  [...tokens.matchAll(/^\s*--paper-([\w-]+): (#[0-9A-Fa-f]{6});/gm)].map((m) => [m[1]!, m[2]!]),
);

export function dayPapers(colors: Iterable<PaperColor>): string {
  return [...new Set(colors)]
    .map((color) => {
      const hex = DAY.get(color);
      if (!hex) throw new Error(`tokens.generated.css has no --paper-${color}`);
      return `--paper-${color}:${hex}`;
    })
    .join(';');
}
