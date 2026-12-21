import type { AstroUserConfig } from 'astro';
import { defineConfig, fontProviders } from 'astro/config';
import czechTypography from './integrations/czech-typography';
import devPanel from './integrations/dev-panel';
import preview from './integrations/preview';
import pruneImages from './integrations/prune-images';
import siteCheck from './integrations/site-check';
import sitemap from './integrations/sitemap';
import { isLabEnabled } from './src/lib/lab-flag';
import { theme, themeShown } from './src/theme/year';
import { previewOf } from './tools/preview';

const czech = ['latin', 'latin-ext'] as const;
// Astro copies every registered font into the build, used or not: a theme in draft has none.
// The word of the year's theme (theme/<year>/index.ts) is requested only while it shows (Layout).
const themeFont = themeShown(theme, isLabEnabled(process.env.LAB_ENABLED)) ? theme.font : undefined;
const themeFonts: NonNullable<AstroUserConfig['fonts']> = themeFont
  ? [
      {
        name: themeFont,
        cssVariable: '--font-face-theme',
        provider: fontProviders.google(),
        weights: [400],
        styles: ['normal'],
        subsets: [...czech],
        display: 'swap',
        fallbacks: ['cursive'],
      },
    ]
  : [];

// The preview on GitHub Pages, under a path of its own (docs/ops/preview.md): unset, nothing changes.
const previewAt = previewOf(process.env.PREVIEW_SITE);

// https://astro.build/config
export default defineConfig({
  output: 'static',
  integrations: [
    devPanel(),
    czechTypography(),
    pruneImages(),
    sitemap(),
    siteCheck(),
    preview(previewAt),
  ],
  site: 'https://dt-maledivy.cz',
  trailingSlash: 'always',
  build: {
    format: 'directory',
    inlineStylesheets: 'auto',
    // what Vite bundles (/_astro/…) it writes under the preview's path itself, its scripts included
    ...(previewAt?.base ? { assetsPrefix: previewAt.base } : {}),
  },
  vite: {
    css: { transformer: 'lightningcss' },
    // real photos live outside the frontend; the dev server listens on the LAN, so never just '..'
    server: { fs: { allow: ['.', '../media'] } },
  },
  // Self-hosted by Astro at build time; Czech glyph coverage verified in research/typography-color-motifs.md.
  fonts: [
    {
      name: 'Caveat Brush',
      cssVariable: '--font-face-display',
      provider: fontProviders.google(),
      weights: [400],
      styles: ['normal'],
      subsets: [...czech],
      display: 'swap',
      fallbacks: ['cursive'],
    },
    {
      name: 'Caveat',
      cssVariable: '--font-face-note',
      provider: fontProviders.google(),
      weights: [600],
      styles: ['normal'],
      subsets: [...czech],
      display: 'swap',
      fallbacks: ['cursive'],
    },
    ...themeFonts,
    {
      name: 'Nunito',
      cssVariable: '--font-face-body',
      provider: fontProviders.google(),
      weights: [400, 700],
      styles: ['normal'],
      subsets: [...czech],
      display: 'swap',
      // its metric fallback is written by hand for Czech (src/styles/base.css)
      optimizedFallbacks: false,
      fallbacks: ['Nunito fallback: Arial', 'system-ui', 'sans-serif'],
    },
  ],
});
