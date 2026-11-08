# ADR 0002: GSAP + ScrollTrigger jen pro hero, idle smyčky v CSS

Datum: 2026-11-08. Stav: přijato.

## Kontext

Hero je jedna scrubovaná vícevrstvá choreografie (vrstvy se rozletí, list vyjede zpoza pláže). CSS scroll-driven animations jsou od října 2026 Baseline, ale ~11 % uživatelů (starší iOS/Firefox) je nemá a agenti v nich častěji chybují. Framer-motion/Motion nemá primitivum pro pin. GSAP je od 3.13 zdarma včetně pluginů, licence výslovně dovoluje AI psaný kód, má oficiální skilly. Srovnání: `research/build-approach.md` § 2.

## Rozhodnutí

- GSAP 3.15 + ScrollTrigger pouze v `frontend/src/scripts/hero.ts`, uvnitř `gsap.matchMedia("(prefers-reduced-motion: no-preference)")`.
- Idle smyčky (mraky, listy, slunce) v CSS `@keyframes` jen na `translate`/`rotate`/`scale`, pozastavitelné.
- Drobné reveal efekty pod hero jen přes CSS `animation-timeline: view()` za `@supports`.
- Žádný Lenis, žádný framer-motion, žádný WebGL, žádný Lottie.

## Důsledky

- Rozpočet JS na úvodní stránce ≤ 60 kB gzip, 0 kB na ostatních.
- Výchozí stav bez JS je kompletní statická koláž; JS přidává jen pohyb.
- Pokud by se GSAP licence změnila, hero timeline je izolovaná v jednom souboru a dá se přepsat na Motion.
