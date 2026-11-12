# ADR 0021: Aktuality jsou táborová nástěnka

Datum: 2026-11-12. Stav: přijato. Mění řádek Nástěnka v `PRODUCT.md` § Stránky (dosud „bez filtrů“) a pravidlo `DESIGN.md` § Materials „Fotky nikdy přímo na kartonu“, které teď má výjimku pro nástěnku. Rozhodl plán 3D za majitele (P26). Majitel chce, aby se pokračovalo bez ptaní, a každé z rozhodnutí se dá změnit.

## Kontext

V uživatelském review majitel o aktualitách napsal (P26): „Světlý papír v pozadí nic moc, chybí grafika.“ Rozhodnutí z review zní: táborová nástěnka, tedy kartonová nebo korková deska, články jako přišpendlené lístky, fotogalerie jako hromádka instaxů a akce jako plakátek. Kusy mají mít různé velikosti, nejnovější visí nahoře, filtr podle druhu je ze štítků a na mobilu je jeden sloupec.

Dosud byla `/aktuality/` seznam nadpisů ve sloupcích po letech, bez jediného upevnění. Nástěnka s jedenácti články by ale měla jedenáct kusů a každý chce něco, co ho drží. Přitom platí:

- `DESIGN.md` § Hardware: nejvýš 2 druhy, 6 kusů a 4 špendlíky na obrazovku.
- ADR 0009: klientský JS jen tam, kde ho stránka potřebuje.
- Safari rozmaže nebo zahodí vysoký prvek pod `filter`, maskou nebo `clip-path` (`Sheet.astro`). Deska bude vysoká tisíce pixelů.
- Interaktivní kus leží nejvýš na liftu 2 a lift 4–5 je vždy statický.
- `gallery.json` dnes nemá jedinou zveřejněnou fotku. V roce 2026 jsou jen ukázky s `draft: true`.

## Rozhodnutí

1. **Deska je z kartonu**, ne z korku. `Cardboard` má texturu se známým původem (CC0). Korek by potřeboval novou texturu, a s ní stejnou otázku po původu jako P39.
   - **Deska je koupená:** `Cardboard edge="straight"` má rovný tovární řez a stín jako dvojče `--sheet-lift-3` v `box-shadow`, bez `filter`, masky i `clip-path`. Nůžkami vystřižená deska se stínem ve `filter` by byla přesně ten vysoký kus, který Safari rozmaže nebo zahodí. Hlídá to test `no tall piece of the board sits in a filter, mask or clip-path`.
   - **Sloupce se řídí šířkou desky**, ne okna (container query, jako u karty turnusu). Do 48 rem šířky desky je jeden sloupec, od 48 rem dva. Okna široká zhruba 768–830 px proto mají sloupec jeden.
2. **Kusy na desce se nehýbou.** Deska leží na liftu 3 (`static`). Kusy leží na liftu 4 (`static`, `onLift={3}`) a vrhají stín jen o jeden lift. Interaktivní kus smí ležet nejvýš na liftu 2, proto se kusy na desce na hover nezvedají. Odkazem je nadpis (`tap-link`), stejně jako u lístečku Nástěnka na hlavní stránce.
   - Štítek přes patu hromádky leží na liftu 5 s `onLift={3}`. Víc než čtvrtina štítku leží na desce, ne na fotkách, a pak podle `DESIGN.md` § Elevation & Depth platí rozdíl k nižšímu podkladu.
3. **Filtr je bez JS.** Tvoří ho `input type="radio"` a `.board:has(…:checked)`. Tab dojde na zvolený štítek, šipky volí další a fokus štítkem pohne jako hover a nakreslí kolem něj obrys. Prohlížeč bez `:has()` filtr nezobrazí a ukáže všechno. Volba se nepamatuje a nepíše do adresy.
4. **Roky jako nadpisy odchází.** Každý kus nese své datum. Nadcházející akce (`isComing`) visí první a má razítko „Chystáme“, ostatní kusy jdou od nejnovějšího.
5. **Hromádka ukazuje nejvýš 3 zveřejněné fotky svého roku** z `gallery.json`, s rokem podle `datum` článku. Bez fotek ukáže kresby (pláž, stan, oheň), stejně jako obálka s adresou (P40: „instax s vektorovou kresbou, nikdy skutečná fotka“). Koncept fotky se do produkce nikdy nedostane, protože ho `loadGallery` odfiltruje.
   - **Fotky hromádky leží přímo na kartonu.** Je to výjimka z pravidla „Fotky nikdy přímo na kartonu“: nástěnka je právě to místo, kam se fotky připichují a lepí. Jinde pravidlo platí dál.
6. **Upevnění podle druhu:** lísteček má špendlík (P26: „přišpendlené lístky“), plakátek také špendlík a hromádka pásku na horní fotce. Kde by špendlík přetekl rozpočet, dostane kus papírovou pásku. Kde by přetekla i ta, je kus jen nalepený (precedens z hlavní stránky, `DESIGN.md` § Lístečky).
7. **Pravidlo okna osmi sousedů.** Co na desce visí a čím je to připevněné, rozhoduje čistá funkce `boardItems` v `frontend/src/lib/board.ts`; komponenty v `components/board/` jen kreslí, co vrátí.
   - V každém okně `SCREEN_ITEMS` = 8 sousedních kusů je nejvýš `MAX_PIECES` = 6 upevnění a `MAX_PINS` = 4 špendlíky.
   - Platí to v plném výpisu i ve výpisu každého druhu, protože filtr staví vedle sebe kusy, které v plném výpisu sousedy nejsou.
   - Kusy se procházejí v pořadí nástěnky. Každý zkusí své přirozené upevnění, pak pásku a pak nic, dokud každé okno, ve kterém leží, zůstává v rozpočtu.
   - Osm je nejvíc kusů nástěnky, které dnes ukáže jedna obrazovka. Tolik jich na skutečném obsahu ukáže tablet 1024 × 1366.

## Důsledky

- Rozpočet hardwaru se hlídá už v datech. Víc článků znamená víc nalepených kusů, ne víc hardwaru. Vitest (`lib/board.test.ts`) hlídá okna i na třiceti kusech jednoho druhu. Playwright (`tests/shots/hardware.spec.ts`) měří `/aktuality/` bez filtru i se třemi filtry: na každé obrazovce nejvýš 2 druhy, 6 kusů a 4 špendlíky.
- Na dnešním obsahu (11 článků) je rozpočet plný, ale nepřetéká. Tablet ukáže na jedné obrazovce 6 upevnění a filtr Akce 4 špendlíky. Kdyby kusy zkrátily, nebo přibyl třetí sloupec, vešlo by se na obrazovku víc než osm kusů. Pak musí `SCREEN_ITEMS` růst s nimi, jinak test na `/aktuality/` zčervená.
- Až majitel zveřejní fotky nějakého roku, hromádka jeho fotogalerie je ukáže sama, bez změny kódu. Test `a pile shows no photo until its year has one published` čte `gallery.json` a produkční sestavení.
- `/aktuality/` nemá žádný JS. Volbu filtru nejde poslat odkazem; kdyby to bylo potřeba, je to nový ADR (ADR 0009).
- Koupená deska (`edge="straight"`) je varianta jen pro list. Tvar nebo výřez s ní `Cardboard` odmítne.
- Kdyby majitel fotky přímo na kartonu nechtěl, dostane každá hromádka papír pod sebe (obálku na fotky). Kdyby chtěl korek, je potřeba korková textura pod CC0 se zapsaným původem.
