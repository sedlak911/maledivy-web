/** A year's theme (DESIGN.md § Theme Layer). It lives in its slots only, so next year it swaps out. */
export interface YearTheme {
  rok: number;
  /** a draft shows only with the lab on, and a production build refuses it (tools/site-check.ts) */
  draft: boolean;
  /** the word under the logo, if the theme has one */
  slovo?: string;
  /**
   * the typeface of the theme word, a Google font; astro.config.ts registers it only while the
   * theme shows, and a production build refuses its name while the theme is a draft
   */
  font?: string;
  /**
   * the hero prop is a teaser (review P14): it shows on the landing while the rest of the theme is
   * still a draft, so it must give nothing away in words
   */
  teaser?: boolean;
}

/**
 * The words of a year's film (PRODUCT.md § Stránka ročníku), all in one file of the theme's folder,
 * so a name of the story can be swapped in one place.
 */
export interface YearStoryText {
  /** one line for each shot of the film, in the order they are told */
  zabery: readonly string[];
  /** a name on the map of the last shot */
  pristav: string;
}
