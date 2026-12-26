import { fileURLToPath } from 'node:url';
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
const themeOut = themeShown(theme, isLabEnabled(process.env.LAB_ENABLED));
// Astro copies every registered font into the build, used or not: a theme in draft has none.
// The word of the year's theme (theme/<year>/index.ts) is requested only while it shows (Layout).
const themeFont = themeOut ? theme.font : undefined;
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

// The same with styles: Vite sends those of whatever a page imports, rendered or not. Those of the
// film name its pieces, and the theme is a secret until it is out, so the year's page gets an empty
// piece instead (theme/current-film.ts; tools/site-check.ts refuses whatever of it would be left).
const HIDDEN = fileURLToPath(new URL('./src/theme/Hidden.astro', import.meta.url));
const hiddenPieces = themeOut ? [] : [{ find: /^\.\/\d{4}\/Film\.astro$/, replacement: HIDDEN }];

// The preview on GitHub Pages, under a path of its own (docs/ops/preview.md): unset, nothing changes.
const previewAt = previewOf(process.env.PREVIEW_SITE);

// The originals of the photos lie outside the frontend, in ../media (so never just '..'), and the dev
// server shows them to this computer only. On the network (`make dev-lan`) it refuses whatever lies
// outside the frontend. Not listing media/ in `allow` would not do: Vite hands out every file a
// module asked for, and src/lib/photos.ts asks for all of them (tools/dev-server.test.ts).
const THIS_COMPUTER = [undefined, false, 'localhost', '127.0.0.1', '::1'];
const OUTSIDE = `!${fileURLToPath(new URL('.', import.meta.url))}**`;
// a list of our own replaces Vite's, so its refusals are repeated
const VITE_DENIES = [
  '.env',
  '.env.*',
  '*.{crt,pem,key,p12,pfx,cer,der}',
  '.npmrc',
  '.yarnrc.yml',
  '**/.git/**',
];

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
    resolve: { alias: hiddenPieces },
    plugins: [
      {
        name: 'photo-originals',
        config: ({ server }) => ({
          server: {
            fs: THIS_COMPUTER.includes(server?.host)
              ? { allow: ['.', '../media'], deny: VITE_DENIES }
              : { allow: ['.'], deny: [...VITE_DENIES, OUTSIDE] },
          },
        }),
      },
    ],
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
