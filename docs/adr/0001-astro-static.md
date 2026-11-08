# ADR 0001: Astro 7 se statickým výstupem, bez UI frameworku

Datum: 2026-11-08. Stav: přijato.

## Kontext

Web je převážně statický marketingový obsah (~15 sekcí, galerie, články) pro rodiče, kteří hledají na Googlu a Seznamu. Seznam nemá dokumentované vykreslování JavaScriptu. Staré demo (React + Vite SPA) posílalo prázdné HTML a `lang="en"`. Potřebujeme pipeline na obrázky (AVIF/WebP) a fonty (český subset) a minimální JS kvůli LCP na mobilu. Podrobné srovnání: `research/build-approach.md` § 3.

## Rozhodnutí

Astro 7.x, `output: 'static'`, `.astro` komponenty bez React/Vue/Svelte islands. Obrázky přes `astro:assets`, fonty přes Astro Fonts API. Vanilla CSS s `@layer` a tokeny; Tailwind se nepoužívá.

## Důsledky

- Výchozí stránka má 0 kB JS; klientský skript jen tam, kde to ADR výslovně povolí (0002).
- Interaktivita (FAQ, lightbox, menu) přes nativní HTML (`<details>`, `<dialog>`, `popover`) a malé skripty bez frameworku.
- Kdyby bylo potřeba island, Astro to umožní bez přepisu; dnes to není potřeba.
