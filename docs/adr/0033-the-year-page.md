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

## Doplněk 2026-12-18 večer

Majitel si film prohlédl a chtěl ho bohatší:

- **Slova bez rámečku.** Věty leží přímo v obraze, každá tam, kde jí záběr nechá místo, a přicházejí a odcházejí prolnutím. Inkoust je tmavý na světlé obloze a na mapě, světlý v noci a pod vodou. Obě barvy jsou tokeny, které noční režim webu nemění.
- **Papír.** Každý kus filmu nese zrno papíru jako koláž hlavní stránky (maska podle vlastní kresby kusu, míchání jen uvnitř kusu).
- **Třináct záběrů místo osmi**, podle Dopisu od Jacka: přibyl lord Beckett v přístavu, náklad, ostrov, kde Jack lidi nechal, Davy Jones se smlouvou a kompas. Postavy jsou papírové figurky bez podoby z filmů.
- **Detaily:** racci, hvězdy, kopce na obzoru, ryby, vrak s truhlou a kotvou, mořský had na mapě. Oheň je větší a svítí do noci.
- **Přechod na mapu.** Kamera vystoupá od moře do mraků; když se rozestoupí, je loď vidět shora na mapě a kamera stoupá dál, dokud není vidět celá mapa.
- **Lišta během filmu zmizí** (`html[data-film='playing']`) a vrátí se na posledním záběru; klávesnicový fokus ji vrátí kdykoli. Jeviště zabírá celé okno.
- **Stránka končí filmem.** Nemá patičku ani lištu o cookies; poslední záběr má jediné tlačítko, Přihlásit se na tábor, které vede na `/prihlaska/`.

## Doplněk 2026-12-19

- **Jedno scrollnutí, jeden text.** Film má zastávky (`STOPS_2027` v `frontend/src/theme/2027/film.ts`): začátek, každý záběr těsně před odchodem jeho věty a konec. Jedno popostrčení kolečka nebo touchpadu, jedno přejetí prstem nebo šipka dolů přehraje film plynule k další zastávce a tam počká; dojezd touchpadu se zahodí (`stepByStep` ve `frontend/src/scripts/film.ts`). Posuvník a skript posouvají stránku dál volně. Je to převzetí scrollu, které jinde na webu není; majitel ho chtěl, protože rychlé švihnutí přeskakovalo dvě věty.
- **Film začíná úplně nahoře.** Lišta a oznámení leží na této stránce přes horní kraj obrazu, takže první scroll jen odnese lištu a obraz se neposune. Nadpis a první věta začínají pod nimi.
- **Přeskočit příběh** je vidět jen s fokusem z klávesnice.
- **Po recenzi:** racci a razítko P už neleží přes text, věta o vynoření je nad lodí, břehy sedí hlouběji ve vodě (na telefonu se pod nimi v prohlubni vlny ukazoval vzduch).

