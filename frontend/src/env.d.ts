declare namespace App {
  interface Locals {
    /** per-page counter behind the default material seed (src/components/materials/types.ts) */
    seedIndex?: number;
    /** per-page counter of boards, so two boards on one page never share a radio group */
    boardIndex?: number;
  }
}
