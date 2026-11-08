/**
 * Scissor-cut outline for a rectangular sheet as a CSS polygon: corners pulled in 0.4–1.4 px and
 * one small facet break per side between 30 % and 70 %. Deterministic per seed. Used at build
 * time by Paper/Cardboard (clip-path) and by PaperButton; shared with tools/generate-edges.ts.
 */
import { mulberry32 } from './noise';

const fmt = (n: number) => (Math.round(n * 100) / 100).toString();

export function cutPolygon(seed: number): string {
  const rand = mulberry32(seed * 31 + 11);
  const j = () => fmt(0.4 + rand());
  const b = () => fmt(0.3 + rand() * 0.3);
  const p = () => (Math.round((30 + rand() * 40) * 10) / 10).toString();
  const tl = [j(), j()];
  const tr = [j(), j()];
  const br = [j(), j()];
  const bl = [j(), j()];
  return `polygon(${[
    `${tl[0]}px ${tl[1]}px`,
    `${p()}% ${b()}px`,
    `calc(100% - ${tr[0]}px) ${tr[1]}px`,
    `calc(100% - ${b()}px) ${p()}%`,
    `calc(100% - ${br[0]}px) calc(100% - ${br[1]}px)`,
    `${p()}% calc(100% - ${b()}px)`,
    `${bl[0]}px calc(100% - ${bl[1]}px)`,
    `${b()}px ${p()}%`,
  ].join(', ')})`;
}
