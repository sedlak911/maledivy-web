import { defineConfig, fontProviders } from 'astro/config';
import czechTypography from './integrations/czech-typography';
import siteCheck from './integrations/site-check';

const czech = ['latin', 'latin-ext'] as const;

// https://astro.build/config
export default defineConfig({
  output: 'static',
  integrations: [czechTypography(), siteCheck()],
  site: 'https://dt-maledivy.cz',
  trailingSlash: 'always',
  i18n: {
    defaultLocale: 'cs',
    locales: ['cs'],
    routing: { prefixDefaultLocale: false },
  },
  build: {
    format: 'directory',
    inlineStylesheets: 'auto',
  },
  vite: {
    css: { transformer: 'lightningcss' },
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
    // the year's theme word: requested only while a theme is shown (Layout.astro)
    {
      name: 'Pirata One',
      cssVariable: '--font-face-theme',
      provider: fontProviders.google(),
      weights: [400],
      styles: ['normal'],
      subsets: [...czech],
      display: 'swap',
      fallbacks: ['cursive'],
    },
    {
      name: 'Nunito',
      cssVariable: '--font-face-body',
      provider: fontProviders.google(),
      weights: [400, 700],
      styles: ['normal'],
      subsets: [...czech],
      display: 'swap',
      fallbacks: ['system-ui', 'sans-serif'],
    },
  ],
});
