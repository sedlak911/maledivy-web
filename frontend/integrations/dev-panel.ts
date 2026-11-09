/**
 * Astro integration: on `astro dev` only, a scene panel in the dev toolbar (src/dev/panel.ts) and a
 * page script that holds the chosen scene across pages (src/dev/apply-scene.ts). A build never gets
 * either; tools/site-check.ts fails one that does.
 */
import type { AstroIntegration } from 'astro';

/** a sun and a moon, in the toolbar's own colour */
const ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="9" cy="9" r="3.6"/><path d="M9 1.8v1.6M9 14.6v1.6M1.8 9h1.6M14.6 9h1.6M3.9 3.9 5 5M13 13l1.1 1.1M3.9 14.1 5 13M13 5l1.1-1.1"/><path d="M21.6 17.2a5 5 0 1 1-5.8-6.4 4 4 0 0 0 5.8 6.4Z"/></svg>`;

export default function devPanel(): AstroIntegration {
  return {
    name: 'dev-panel',
    hooks: {
      'astro:config:setup': ({ command, addDevToolbarApp, injectScript }) => {
        if (command !== 'dev') return;
        addDevToolbarApp({
          id: 'maledivy-scene',
          name: 'Scéna',
          icon: ICON,
          entrypoint: new URL('../src/dev/panel.ts', import.meta.url),
        });
        injectScript('page', "import '/src/dev/apply-scene.ts';");
      },
    },
  };
}
