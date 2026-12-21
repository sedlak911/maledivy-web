# ADR 0040: Scény, které přehrává scroll, jen v CSS

Datum: 2026-12-21. Stav: přijato. Přál si majitel: „klidně si hraj s animacemi při scrollování, podobně jako v příběhu 2027“. Upravuje `DESIGN.md` § Motion.

## Kontext

Film ročníku (ADR 0033) ukázal, že scroll umí vyprávět. Ostatní stránky ale skript nemají (ADR 0009) a mít ho nemají kvůli pohybu.

## Rozhodnutí

- Kresby se hýbou se scrollem přes `animation-timeline` (`scroll()`, `view()` nebo pojmenovaná `view-timeline`). Žádný skript.
- **Hýbe se kresba, ne text.** Les v záhlaví klesá za zem, vlak jede z Brna do Borače, stany se na mapě postaví, vlaječky ročníků se zhoupnou, slunce drží krok s hodinami dne.
- Smí se měnit jen `translate`, `rotate`, `scale` a `opacity`.
- Pravidla stojí za `prefers-reduced-motion: no-preference` a `@supports (animation-timeline: …)` a vypne je Nastavení → Animace (`html[data-motion='paused']`). Bez nich je stránka celá a nic nechybí.
- Vlastnosti animace se píšou jednotlivě (`animation-name`, …), ne zkratkou `animation`: zkratka při zmenšení CSS smazala `animation-timeline`.

## Důsledky

- Prohlížeč bez podpory ukáže stojící obrázky. Mapu cesty jde na telefonu posouvat prstem.
