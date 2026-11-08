import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  output: 'static',
  site: 'https://dt-maledivy.cz',
  i18n: {
    defaultLocale: 'cs',
    locales: ['cs'],
    routing: { prefixDefaultLocale: false },
  },
  build: {
    inlineStylesheets: 'auto',
  },
  vite: {
    css: { transformer: 'lightningcss' },
  },
});
