# ADR 0024: Kino

Datum: 2026-11-13. Stav: přijato. Doplňuje ADR 0022 a 0023 (třetí režim alba) a ADR 0009 (druhý skript v galerii je jen na stránce kina). Je druhou výjimkou z pravidel „přechodný pohyb nejvýš 2° a 3 px od klidu“ a „reduced motion jde přes tokeny `--dur-*`“ po ADR 0018. Mění `PRODUCT.md` § Fotogalerie (5C hotovo) a `DESIGN.md` § Motion a § Components. Rozhodl plán 5C za majitele a upravila ho rozhodnutí z provádění. Majitel chce, aby se pokračovalo bez ptaní, a každé z rozhodnutí se dá změnit. Věcí vkusu, které čekají na jeho oko, je několik a jsou označené.

## Kontext

Album má mít třetí režim: papírový sál, v něm promítání fotek přes celou obrazovku. Přitom platí:

- ADR 0009: JS jen tam, kde je potřeba, nejvýš 60 kB gzip, bez knihoven, kino bez JS je řada fotek.
- `DESIGN.md` § Materials: nejvýš tři materiály na obrazovku, text jen na papíře.
- `DESIGN.md` § Motion: nejvýš 2° a 3 px a reduced motion přes tokeny (výjimka je obálka, ADR 0018).
- Vysoké vrstvy pod `filter`, maskou nebo `clip-path` nejvýš asi 1 500 px (Safari, ADR 0021).
- Fotky jen z výběru majitele, koncepty (`draft: true`) jen v labu.

## Rozhodnutí

1. **Sál je z papíru** (`Cinema.astro`, `cinema.css`, `pages/galerie/[album]/kino.astro`).
   - Plátno je krémový `Paper`, závěsy dvě poloviny `wine` a sedačky řada siluet `deep` u spodní hrany.
   - Sedačka je nový papírový tvar `seat` (`assets/shapes/seat.svg`, obrysy `seat.cut-1..3`, `seat.torn` a `seat.torn-rim` vyrobí `make edges`, zapsaný v `SHAPE_NAMES` a `DESIGN_WIDTH_PX`). Obdélník se zaoblením vypadal jako dlaždice a `DESIGN.md` § Shapes tvary z masky chce.
   - Na stránce jsou dva materiály: papír a karton loga. Fotka na plátně je promítnutá, žádný tisk.
   - Text leží jen na papíře: nadpis alba, štítky, ovládání i pult.
2. **Stránka bez JS** a s omezeným pohybem nebo s Animací vypnutou.
   - Plátno je zaměřitelná vodorovná řada celých fotek (scroll-snap, `object-fit: contain` na tmavém plátně). Posouvá se palcem, kolečkem i klávesnicí. Tlačítko Přehrát je skryté, dokud ho neukáže skript.
   - Závěsy v klidu nic nezakrývají. **Na telefonu leží za okraji stránky a zůstanou skryté** (plátno tam jde přes celý list), ukážou se až při promítání. **Je to věc vkusu pro majitele**; cena je sál bez závěsů v klidu. Chce-li je vidět, musí se plátno zúžit asi o 24 px.
3. **Přehrát.**
   - Sál jde přes celou obrazovku (`requestFullscreen` na sál, hned při stisku). Kde to prohlížeč neumí nebo odmítne (iPhone), sál pokryje okno jako pevná vrstva (`position: fixed`) a stránka pod ním se nemá scrollovat. Ověřené je to zatím jen v Chromiu bez Fullscreen API; na skutečném iPhonu se to ověří před verzí 0.1. `scrollY` se při odchodu vrátí, i když ho prohlížeč mezitím jednou posunul.
   - Světla ztlumí **dvě vrstvy `opacity`**: tma sálu 0,82 (nad papírem, pod fotkami, protože promítané světlo se netlumí) a tma závěsů 0,6 (závěsy leží nad fotkami, a tak je sál ztlumit nemůže). Slabší je proto, že závěs u plátna chytá trochu jeho světla. Nikdy `filter`.
   - Závěsy odjedou za 1,6 s a světla se ztlumí za 1,2 s, obojí zároveň. Promítání začíná po závěsech od první fotky, každá 5 s, s prolnutím 0,8 s. Prolnutí přichází s `--ease-out` a odchází s `--ease-in`, aby plátno mezi fotkami neztmavlo.
   - **Plátno nezabere celé okno**: kolem něj zůstává sál (pruhy závěsů po stranách, proužek nahoře, sedačky dole). Jinak by ztlumená světla neměla co ztlumit. **Je to věc vkusu**; fotka je asi o 12 % menší než okno a stačí zmenšit `--cinema-side`, `--cinema-top` a `--cinema-bottom`.
4. **Ovládání.**
   - Papírové štítky (`paper-tag`, jako filtr nástěnky): Pozastavit / Pokračovat (jedno tlačítko, fokus nezmizí), Předchozí, Další, Odejít a Pult.
   - Pult je lístek `Paper` (sand), ukáže rychlost střídání 3, 5, 8 nebo 12 s (`SPEEDS` v `lib/kino.ts`, výchozí 5). **Je i na telefonu**, přestože plán říkal „na počítači“; není důvod ho tam schovávat a hlasitost přibude stejně. Na telefonu se ovládání zalomí do dvou řádků. **Věc vkusu.**
   - Klávesy: mezerník pauza, ← → listují (dokola), Esc odejde. Na tlačítku nebo rádiu nechá mezerník jeho vlastní stisk.
   - Ovládání se po 3 s klidu schová jako lišta hlavní stránky (P30); pohyb myši aspoň o 4 px, klepnutí nebo klávesa ho ukážou. Drží ho jen fokus z klávesnice, `:hover` a otevřený pult. Schované nebere kliknutí.
   - Přehrát dá fokus **na sál** (`tabindex="-1"`, bez kroužku), ne na tlačítko: klávesy fungují a ovládání se přesto může schovat.
   - Během promítání je fokus uvězněný v sále (Tab chodí dokola po ovládání) a **stránka za sálem je `inert`**, včetně lišty s Nastavením. Mezi promítáním přestane být. Odejít vrátí sál, světla, závěsy i scroll a fokus na Přehrát.
5. **Omezený pohyb a Animace vypnuto** (`prefers-reduced-motion`, `data-motion="paused"`).
   - Tokeny `--dur-*` Animace vypnuto nemění a dlouhé dráhy v nulovém čase jsou pořád skok. Sál proto **nuluje vlastní délky** `--cinema-dim`, `--cinema-draw`, `--cinema-fade`, `--cinema-come` a `--cinema-go` (`0s`). Je to druhá vědomá výjimka z „reduced motion jde přes tokeny“ po obálce (ADR 0018). Skript čte délku závěsů z `--cinema-draw`, takže je napsaná jen jednou.
   - Promítání se pak **samo neposouvá**: Přehrát jde rovnou do `playing`, závěsy jsou odhrnuté, světla ztlumená, a listuje se ← → a tlačítky. Pozastavit není co ukazovat a mezerník nic nedělá. Rozhoduje to i čistý reduktor (`step` v `lib/kino.ts`): se `still` `tick`, `pause`, `resume` nic neudělají. Vybranou rychlost si reduktor pamatuje pro chvíli, kdy pohyb zase přijde. Změna volby za chodu platí hned (`matchMedia` i `settings:motion`).
6. **Načítání.** Se stránkou se načte jen první fotka (`eager`), ostatní jsou `lazy`. Při promítání se drží v paměti aktuální a další; ostatní fotky nejsou vykreslené (`display: none`), takže se nestahují. `sizes` je podle poměru fotky a celého okna, jako u rychlého prohlížeče (`widths` 480, 800, 1200, 1600), takže sestavení nedělá žádné nové obrázky. Přeceňuje o desítky procent (bez JS plátno nezabírá celé okno, při promítání o asi 12 %), nikdy nepodceňuje.
7. **Výjimka z pravidla pohybu.** Závěsy jedou dál než 3 px (za 1,6 s o polovinu plátna), druhá výjimka po obálce.
   - Pohybuje se jen `translate` (závěsy) a `opacity` (všechno ostatní). Stín, maska ani filtr se neanimují.
   - **Hlídá ji pojmenované pravidlo v `tools/motion-audit.test.ts`** (`in the cinema only the curtains travel…`): v `cinema.css` smí `translate` přecházet jen pravidlo, jehož poslední složený selektor je `.cinema__curtain` (s variantou nebo pseudotřídou), vše ostatní jen `opacity` (a diskrétní `display` a `overlay`) a žádné `@keyframes`. Audit čte vnořené bloky se zásobníkem, takže se kontrolují i vlastní deklarace rodiče a složený selektor; `.cinema__curtain .x` ani `.cinema__curtains` neprojdou.
   - Obecný audit zůstává beze změny: hlídá vlastnosti, ne vzdálenosti, a ty se staticky hlídat nedají.
8. **Velikost.**
   - Papír plátna a závěsy leží pod `clip-path` a `filter` a na celé obrazovce jsou vysoké skoro jako okno. Jejich výška je proto **omezená asi na 1 500 px** (Safari, `--cinema-spare`); co je v okně navíc, je stěna.
   - **Šířka omezená není.** Pravidlo Safari v `Sheet.astro` a ADR 0021 se týká vysokých vrstev a vrstvy hera už přes šířku okna pod filtry jedou. **Je to rozhodnutí.** Cena: kdyby Safari omezovalo i šířku, první by se rozmazal papír plátna, a to od šířky okna asi 1 700 px, tedy už na běžném monitoru 1920 px (papír plátna má tam 1 696 px); závěsy by přes 1 500 px přešly až od asi 2 970 px.
9. **Skript.**
   - `scripts/kino.ts` je modul jen pro stránku kina, spouští ho `run` z jednoho `<script>` v `Cinema.astro`. Stav promítání je čistá funkce `step` v `lib/kino.ts` (Vitest), skript ji jen napojí na DOM.
   - Nejvýš 60 kB gzip, žádná knihovna (ADR 0009); CSP beze změny. Test v `tests/shots/site.spec.ts` počítá vše, co kino stáhne.
   - **Žádná jiná stránka galerie skript nemá.** Police, album a rychlý prohlížeč mají jen hlavový skript.
10. **Vyhledávače.** Stránka kina má `noindex` a v mapě webu není (`isModePage`, jako prohlížeč). **Produkce zatím žádné kino nemá**, dokud majitel nepotvrdí aspoň jednu fotku: stránka existuje jen pro album se zveřejněnou fotkou (ADR 0022, bod 3). Štítek Kino je mezi Rychlým prohlížečem a Stáhnout (ADR 0023, bod 7).
11. **Hudba není součástí tohoto plánu.** Přibude takto:
    - Skladba s volnou licencí z Openverse, uložená u nás i se zdrojem (adresa) a licencí.
    - Vybírá ji majitel a stažení musí schválit; nic se nestahuje bez toho.
    - Hlasitost přibude do pultu (mixpult).
    - Každý ročník tábora má vlastní skladbu, ostatní alba sdílejí jednu výchozí.
    - Dokud skladba není, pult nese jen rychlost a promítání je tiché. Seznam, co majitel vybere, je v `docs/obsah-chybi.md`.

## Důsledky

- Kinofilmové pásy jako ozdoba sálu v 5C nejsou: sál drží dva materiály a pás by byl třetí.
- `DESIGN.md` § Motion zmiňuje obě výjimky (obálka, závěsy) a vlastní délky sálu, § Components má Kino, § Shapes zná `seat`. `CLAUDE.md` nese soubory kina a stránky se skriptem.
- Na okně vyšším než asi 1 600 CSS px (4K při 100 %) je papír plátna a závěsů nižší než okno a nad plátnem i pod sedačkami zůstane stěna.
- Sedačky `deep` jsou v noci jen tlumené siluety (kontrast s nočním listem asi 1,1). Čte se jako sál, ale je to věc vkusu.
- Při Animaci vypnuto se při promítání nedostane k přepínači Animace (lišta je `inert`): systémové omezení pohybu a Odejít ovšem fungují.
- Na iPhonu sál vyjde z toku a stránka pod ním se zkrátí, takže prohlížeč může jednou posunout `scrollY`. Pod sálem to není vidět a odchod vrátí původní hodnotu.
- Dvě odložené drobnosti z kontroly: tma sálu na rychlých šipkách krátce bliká a pozadí listu je v `cinema.css` zkopírované z `.page-sheet`, takže se musí měnit na obou místech.
