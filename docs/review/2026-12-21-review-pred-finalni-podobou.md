# Review před finální podobou webu, 21. 12. 2026

Review celého webu nad commitem `e24c17d`: jak vypadají stránky, co v nich rodič najde, co je rozbité a co chybí proti konkurenci. Zadání majitele: „objektivně nejlepší táborový web v Česku“, dotažený do podoby pro produkci s ukázkovým obsahem, který pak majitel přepíše.

Podklady: tři nové průzkumy (konkurence, podstránky ve světě, obsah pro rodiče), snímky všech stránek na 1440 a 390 px v laboratorním i produkčním sestavení, film, kino, noc, a měření v prohlížeči.

**Jistota:** *změřeno* (v prohlížeči nebo z kódu a ověřeno), *vidět* (na snímku), *úsudek* (můj názor na vzhled).

## Závěr

- **Silné:** hero, film ročníku, kino a papírová identita. Žádný z prošlých českých a slovenských táborových webů nic podobného nemá. Obsahově jsou ale silnější, hlavně Bílá skála.
- **Slabé:** obyčejné stránky. Produkční Přihláška má v hlavní části 26 slov, Galerie 28, Kontakty 29. Z 20 otázek, které řeší weby jiných táborů, dnešní web plně zodpoví čtyři a devět nemá vůbec.
- **Proč působí nedodělaně:** stejná scenérie moře nebo pláže se opakuje na pěti stránkách, rekvizity leží v prázdnu bez vztahu k obsahu, sekce mají podobnou velikost a stránky končí prázdnem.
- **Design sám nestačí.** Bez skutečných fotek, lidí, termínu a ceny konkurenci v důvěře nepředběhne. To musí dodat majitel; web na to musí mít hotová místa.

## Chyby

| # | Kde | Co je špatně | Jistota | Oprava |
|---|---|---|---|---|
| R1 | vývoj | Vite 8.3.6 má kritickou chybu GHSA-p4f5-76q4-ffq7 (vzdálené spuštění kódu přes vývojový server v síti) a `make dev` naslouchá na `0.0.0.0`. Produkce je statická, té se netýká. | změřeno (`npm audit`) | povýšit Vite; do té doby `make dev` nepouštět v cizí síti |
| R2 | pruh s oznámením, filtry nástěnky, štítky alba, Nastavení, kino | Text je v systémovém písmu, ne v Nunito: styly čtou `--font-face-ui`, kterou nikdo nedefinuje. | změřeno | použít `--font-face-body` a hlídat testem nedefinované proměnné písma |
| R3 | Přihláška, „Co bude dál“ | Číslice kroků jsou v patkovém záložním písmu: `var(--font-display)` místo `--font-face-display`. | změřeno | totéž |
| R4 | lišta na telefonu | Nápis „Přihláška“ sedí v tlačítku o 8 px výš (text 17–39 px, tlačítko 13–59 px). | změřeno | vycentrovat |
| R5 | scenérie moře i pláže | Mezi vlnami prosvítá pruh oblohy: spodek zadní vlny je výš než sedla přední. | změřeno | prodloužit zadní vlnu dolů, test na překryv |
| R6 | scenérie v noci | Na noční obloze svítí slunce. | vidět | v noci měsíc |
| R7 | Pro rodiče | Karta Ubytování se dotýká spodní hrany podkladu, vedle ní zůstává prázdný sloupec. | změřeno (odstup 0) | řeší nové rozložení |
| R8 | hlavní stránka | Patička má rovný horní okraj, jinde je vlna: leží pod listem (`z-index` listu s hero). | vidět, příčina z kódu | vlna nad list |
| R9 | hlavní stránka | Kolem 700 px scrollu je na počítači i telefonu vidět jen pruh oblohy bez moře a ostrova. | vidět | doladit choreografii |
| R10 | kino | Přechod z alba hlásí nezachycenou chybu „Transition was aborted… ViewTransition opt-in disabled“. | změřeno | stránka kina přechod buď povolí, nebo odkaz nevyvolá |
| R11 | kino na telefonu | Není tam sál: po závěsech zbude černá plocha s fotkou. | vidět | jedna řada sedaček a hlavy dole |
| R12 | film na telefonu, 11. věta | Tlačítko „Na začátek“ zakrývá část věty „Ráno se loď vynořila z moře…“. | změřeno na zastávce | posunout text nad tlačítka |
| R13 | film na počítači, 11. věta | Krémový text na světlé ranní obloze je špatně čitelný. | vidět | tmavý text, nebo tmavší obloha |
| R14 | Pro rodiče, Platba | Variabilní symbol je rodné číslo dítěte. Je to údaj, který není k platbě potřeba. | obsah | číslo přihlášky; rozhoduje majitel |

**Stav k 22. 12. 2026:** opravené jsou R1 až R9 a R11 až R13. R10 se nechává být: hlásí ho sám prohlížeč při odchodu na stránku bez přechodu, navigaci nevadí a oprava by znamenala přechody na celém webu. R14 čeká na majitele. Jak práce dopadla, je v `docs/review/2026-12-22-retrospektiva.md`.

## Stránky

| Stránka | Co vadí (úsudek) | Co rodič nenajde |
|---|---|---|
| Hlavní | Pod hero karty bez pointy: osamělý lísteček „Více o nás“, díra vedle galerie, na konci nůžky v prázdnu. | tváře lidí, jak vypadá den, jak se přihlásit, odpovědi, závěrečná výzva |
| O nás | Dva sloupce textu, den bez hodin, tým jsou prázdné kartičky se jménem. | kdo jsou ti lidé, co za tábor už proběhlo |
| Pro rodiče | Osm stejných karet a jedenáct stejných řádků otázek. | seznam věcí, doklady a jejich platnost, návštěvy, kapesné, pojištění, první tábor |
| Kontakty | Kartička, tři řádky, zbytek výplň. | mapa, jak se dostat na místo, na koho v čem |
| Přihláška | V produkci nadpis a tlačítko. | kroky, časová osa roku, cena a storno, doklady |
| Ke stažení | Dokumenty jsou prázdná věta, hlavní místo má logo pro média. | dokumenty, seznam věcí k tisku |
| Nástěnka | Funguje a vypadá dobře; všechno je stejně důležité, poslední akce je z roku 2025. | co je nového teď |
| Galerie | Tři obálky a scenérie. | fotky (dnes tři kreslené ukázky) |
| Ročník 2027 | Film majitel schválil, jen opravy. | — |

## Proti konkurenci

Pořadí je úsudek průzkumu ze snímků, ne test s rodiči: Bílá skála, Astronom na táboře, NeNa, Slniečko, LT Camp.

**Musíme dorovnat** (mají to aspoň dva silné weby): termín a cena hned, seznam věcí na webu, den po hodinách, lidé s fotkou, skutečné fotky, mapa a doprava, úplné časté otázky, stránka pro rodiče řazená podle času.

**Tady můžeme vyhrát** (nikdo z prošlých to nedělá dobře):
1. Bohatý design a úplný obsah zároveň.
2. Příběh ročníku pro děti. Film máme; piráty pro 2027 ohlásil i jeden slovenský tábor.
3. Režim „během tábora“: deník, fotky dne, kdo je k zastižení, pošta. Deník na webu má jen Astronom.
4. Hlavní vedoucí a zdravotnice s tváří, kvalifikací a telefonem vedle sebe.
5. Podmínky lidskou řečí na stránce, ne v PDF.
6. Bohatý vzhled, který je rychlý: výrazné weby mají 6 až 32 MB.

## Produkční připravenost

- Lint, stylelint a kontrola typů: bez chyb. Vitest: všech 1 431 testů prošlo. Dvanáct z nich při plném souběhu na zatíženém stroji překročilo limit 5 s; samostatně prošly všechny, dva až s limitem 60 s.
- Produkční sestavení a kontrola webu: prošlo, 22 stránek. Na stránkách, které jsem fotil, nebyla kromě kina (R10) žádná chyba v konzoli ani vodorovné přetékání.
- **Rozpočet HTML hlavní stránky je skoro vyčerpaný** (naposledy 55,0 z 56 kB). Každá nová sekce potřebuje úsporu jinde, nebo nový strop v ADR.
- Ochrana osobních údajů je návrh; chybí hosting a doby uchování.
- Bohaté výsledky Googlu pro události v Česku nejsou a pro časté otázky skončily v květnu 2026: strukturovaná data stačí, jak jsou.
- Od 1. 1. 2027 platí pro lidi na táboře nová pravidla o bezúhonnosti (zák. 270/2025 Sb.). Není to věc webu, ale týká se tábora 2027.

## Film na zastávkách

Film jsem prošel klávesou po jednotlivých zastávkách na 1440 a 390 px. Žádné jiné tlačítko ani logo větu nezakrývá než u R12. V laboratorním sestavení leží štítek „Návrh, čeká na potvrzení“ pod logem; produkce ho nemá.

## Výkon a přístupnost

- `make perf`: 25 z 26 měření prošlo. LCP nejvýš 1,53 s přes všechny stránky, hlavní stránka 1,08 s (limit 2 s); obrázky na první pohled nejvýš 307 kB.
- Odezva na ťuknutí do menu vyšla napoprvé 168 ms (limit 150), když na stroji běžela jiná práce. Dvě opakování v klidu daly 104 a 64 ms, takže to nepovažuji za chybu webu.
- Přístupnost (axe): 60 kontrol, 15 stránek ve dne i v noci na telefonu a počítači, bez závažných a kritických nálezů. Šířku 1024 a zbytek `make shots` jsem v tomto review nepouštěl; patří před sloučení úprav.
