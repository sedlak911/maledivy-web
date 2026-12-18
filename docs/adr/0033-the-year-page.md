# ADR 0033: Stránka ročníku: dílna a film, který přehrává scroll

Datum: 2026-12-18. Stav: přijato. Naplňuje krok 4 z `PRODUCT.md` § Pořadí prací a doplňuje ADR 0009 (JS tam, kde ho stránka potřebuje) a `DESIGN.md` § Motion o čtvrtý druh pohybu.

## Kontext

Do této chvíle byla `/tabor/<rok>/` jen karta tábora. `PRODUCT.md` § Stránka ročníku chtěl před odhalením tématu jeden animovaný hero a po odhalení hero tématu, monolog a čtyři scény se scrollem. Majitel 2026-12-18 nechal pořadí prací na Claudovi, ten stránku postavil podle zadání a majitel první podobu po odhalení odmítl jako plytkou. Řekl, co chce místo ní: při scrollování se stránka neposouvá, hero zůstane na monitoru a mění se jako film, plynule, a vypráví, co se v ročníku stane; na konci je jen kliknutí na přihlášku. Je to upoutávka na ročník, protože údaje jsou každý rok stejné. Musí běžet na telefonu a nemá odrážet roční ani denní dobu.

## Rozhodnutí

- **Tři stavy stránky**, rozhoduje `yearStage` v `frontend/src/lib/content.ts`: `workshop` (téma není venku), `story` (téma ročníku se ukazuje) a `plain` (tábor proběhl a téma se nikdy neukázalo: jen karta).
- **Dílna** (`frontend/src/components/sections/ThemeWorkshop.astro`): kartonová podložka, žlutý arch s vystřiženým otazníkem, otazník vedle, odstřižky a nůžky. Neprozradí tvar, barvu ani slovo tématu. Hýbou se jen nůžky a vystřižený otazník, ve smyčkách CSS (jen `rotate`), bez JS. Termín a tlačítko přihlášky přibudou, až je termín znám.
- **Karta tábora zůstává pod dílnou.** `PRODUCT.md` říkal „bez scrollování“ a údaje jen na hlavní stránce. Rodič, který klikne na Tábor 2027, ale pod dílnou najde termín, cenu a místo; bez karty by položka menu vedla na stránku bez jediného údaje. Majitel ji může vrátit smazáním jednoho bloku ve `frontend/src/pages/tabor/[rok].astro`.
- **Po odhalení je stránka film a nic dalšího.** Sekce je vysoká 820 svh, jeviště v ní drží `position: sticky` pod lištou a jedna časová osa GSAP na ScrollTriggeru ji přehrává podle scrollu. Stránka pod filmem nemá kartu tábora: poslední záběr drží tlačítko přihlášky a odkaz na údaje na hlavní stránce.
- **Rám je společný, film nese téma.** `frontend/src/scripts/film.ts` rozhodne, jestli film běží, přišpendlí jeviště a naváže osu o délce 100 na scroll. Téma dodá obrázky (`film-art.ts`), záběry (`film.ts`), slova (`story.ts`) a komponentu (`Film.astro`) ve své složce `frontend/src/theme/2027/`.
- **Film má vlastní denní dobu.** Kusy jsou obrázky SVG s barvami denní palety a zapečeným stínem, ne kusy `Paper`: ty by se s nočním režimem stránky přebarvily. Den, soumrak, noc a ráno ve filmu určuje příběh.
- **Telefon.** Hýbe se jen `transform` a `opacity`, vrstev je kolem třiceti, žádný filtr ani maska. Jeviště drží CSS, takže se obraz při scrollu netřese, a ScrollTrigger nepřepočítává při schování adresního řádku (`ignoreMobileResize`). Obraz na telefonu končí nad lístkem s větou.
- **Bez JS, s omezeným pohybem, s Animací vypnuto a ve slabém prohlížeči** je místo filmu první obrázek a celý příběh jako text s tlačítkem. Změna Animace v nastavení film hned zastaví nebo vrátí. „Přeskočit příběh“ vede na poslední záběr.
- **Film 2027 je prolog, ne tábor.** Vypráví, jak se z obchodní lodi stala Černá perla, podle dopisu, který majitel napsal pro děti, a končí náborem posádky. Z tábora samotného neprozradí nic. Jména postav jsou jen ve `story.ts`; žádný obraz, logo ani písmo z filmů (`PRODUCT.md`).
- **Téma zůstává `draft`.** Produkce proto ukazuje dílnu a film je vidět jen s `LAB_ENABLED` na `/tabor/2027/`; dílna má pro lab stránku `lab/dilna`. Věty filmu jsou návrh Claudea podle majitelových podkladů a majitel je potvrdí nebo přepíše.

## Důsledky

- Stránka ročníku s filmem je stránka s pohybem: rozpočet JS 60 kB gzip (ADR 0009), hlídá ho test v `frontend/tests/shots/site-pages.spec.ts`. Dílna nenese žádný skript.
- Nové téma přinese do své složky `Film.astro`, `film.ts`, `film-art.ts` a `story.ts`; rám zůstává.
- První podoba po odhalení (`YearHero`, `YearScene`, `YearPiece`, pohyby podle jména) odešla dřív, než se dostala do `main`.
- Zbývá z `PRODUCT.md` § Stránka ročníku: odkaz na předchozí ročník (zatím žádný starší ročník stránku nemá) a po táboře odkaz na album.
