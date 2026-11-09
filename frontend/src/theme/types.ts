/** A year's theme (DESIGN.md § Theme Layer). It lives in its slots only, so next year it swaps out. */
export interface YearTheme {
  rok: number;
  /** a draft shows only with the lab on, and a production build refuses it (tools/site-check.ts) */
  draft: boolean;
  /** the word under the logo, if the theme has one */
  slovo?: string;
}
