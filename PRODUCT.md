# PRODUCT.md — DT Maledivy, nový web

Co web je, pro koho, co má udělat, co na něm musí být a v jakých verzích vzniká. Vizuální jazyk je v `DESIGN.md`. Podklady z průzkumu jsou v `research/`, rozhodnutí v `docs/adr/`.

## Co je DT Maledivy

Neziskový letní dětský tábor (spolek, IČO 14185946) v Borači u Doubravníku. 40–60 dětí ve věku 6–16 let, do budoucna až 100. Malý, rodinný kolektiv, mladí instruktoři, zkušený hlavní vedoucí (Marek Holčák) a zdravotnice (Vendula Poláčková). Kromě čtrnáctidenního tábora pořádá spolek i **víkendové akce** s menším počtem dětí. Každý rok má tábor celotáborový příběh (2022 Ready Player One, 2025 Shrek, 2026 Bradavice). Téma roku 2027 je ve `frontend/src/theme/2027/` a web ho ukazuje jen v labu, dokud ho majitel neodhalí.

Slogan: *„Pro zážitky na celý život nemusíte až na kraj světa.“* (majitel v review P8) Cena a délka jsou fakta na kartě tábora, ne slogan.

## Stav a verze

Stávající web `dt-maledivy.cz` běží na WordPressu (Elementor) a vyřizuje přihlášky (PDF + Google Forms). Nový web ho nahradí verzí 1.0. Vydává se jen plná verze; Vánoce 2026 jsou přání, ne termín, a do vydání přihlášky dál běží přes WordPress (ADR 0010).

| Verze | Co | Stav |
|---|---|---|
| 0.1 | Celý veřejný web bez backendu, jen lokálně. Přihláška ke stažení jako na starém webu. | probíhá |
| 0.2 | Backend: účty, přihláška online, administrace běžného obsahu, fotky a aktuality na serveru (§ Přihláška a účty). Postup: stránky účtu s mock daty v labu, backend s mock daty, skutečná data. | — |
| 1.0 | Plná verze online na VPS, přechod z WordPressu. | — |
| později | Pohyblivé tapety, podklady k potisku triček, kalendář vedoucích s Google sync, překlady. | — |

Hotovo před verzí 0.1: research, `DESIGN.md`, základ repa a laboratoř, obsah ze starého webu (plán 2A), hero a příběh (2B), fotky z `media/` a sdílení (2C, úkoly 1–2).

### Pořadí prací na 0.1

1. Testovací panel ve vývojové liště Astra (jen na vývojovém serveru): den a noc, fáze dne, roční doba, počasí, slabý prohlížeč. Hotovo.
2. Menu a přesun obsahu na nové stránky. Hotovo.
3. Hlavní stránka a stav během tábora, ve třech částech (ADR 0012):
   - 3A Dětský stůl: lampička v noci, stránka vyjede mezi mořem a pláží, předměty na stole. Hotovo. Deska z březové překližky se neosvědčila, stůl byl zase papír (ADR 0013). Nakonec stůl odešel celý: stránka je jeden velký list z tečkovaného recyklovaného papíru (ADR 0016).
   - 3B Obsah hlavní stránky podle `research/landing-konverze.md` a barevné lístečky přilepené páskou (P35). Hotovo: hlavní stránka jsou lístečky na velkém listu (ADR 0017), blok Během tábora jen ve dnech tábora a obálka s adresou pro dopisy (ADR 0018).
   - 3C Detaily hero (P7–P18), úvodní obrazovka (P30) s nastavením (P10) a čitelným zdrojem hlavového skriptu (code review G5), textura oblohy (P31). Hotovo: ozubené kolečko s Vzhledem a Animací (ADR 0020), vzhled se pamatuje a platí před vykreslením, jedno pravidlo pro den a noc, úvodní obrazovka je jen scéna a logo a lišta se chová jako ovládání přehrávače (zmizí po 3 s klidu, ukáže ji myš, ťuknutí, klávesa nebo scroll), moduly hera běží po jednom a po Zpět nebo v dlouho otevřené kartě se srovnají, hero už nesahá do `Paper` (A5), rozpočet CSS hlavní stránky 28 000 B (ADR 0019). Textura oblohy (P31) byla hotová už v `206614f`. Choreografie hero je na 1440 asi o 13 % kratší, majitel to schválil. Zvuky prostředí a cookies přijdou až s nahrávkami a bannerem. Stan s ohněm na telefonu čeká na volbu majitele (P41, nevejde se do 25 vrstev); drobnosti odložené do kroků 6 až 8 jsou v code review § Odloženo z plánu 3C.
   - 3D Nástěnka (P26) a obraz v O nás (P27). Hotovo: `/aktuality/` je táborová nástěnka (karton, lístečky na špendlících, plakátky, hromádky instaxů) s filtrem podle druhu, který funguje bez JS (ADR 0021). Obraz v O nás je hotový jako rám a čeká na fotku od majitele. Lišta hlavní stránky se navíc chová jako ovládání videopřehrávače (P30, majitel 2026-11-12).
4. Stránka ročníku. Hotovo (ADR 0033): před odhalením tématu je stránka dílna, kde se téma stříhá (kartonová podložka, arch s vystřiženým otazníkem, nůžky), s kartou tábora pod ní; po odhalení film, který přehrává scroll a končí cestou k přihlášce. Téma 2027 je `draft`, takže produkce ukazuje dílnu a film je vidět jen v labu. Zbývá odkaz na předchozí ročník a po táboře odkaz na album.
5. Fotogalerie: police, soubory alba, kino. Hotovo 5A (police a album, ADR 0022), 5B (fotka na obálce, ADR 0023) a 5C (kino, ADR 0024). 2026-12-18 majitel režimy zúžil na dva (ADR 0034): Soubory a Kino; kino dostalo hlediště a zvuk projektoru. Hudba do kina čeká na výběr majitele.
6. Ke stažení, ochrana osobních údajů, průzkum hledaných slov a texty.
   - 6A Cookies, ochrana údajů, ke stažení. Hotovo: lišta o cookies (ADR 0026), hlava smí mít 2 304 B a po Zpět srovná vzhled na každé stránce (ADR 0025), návrh stránky Ochrana osobních údajů čeká na majitele, oddíl Pro média na `/ke-stazeni/`, čeština v `cs.json` (A7).
   - 6B Titulky, popisy a strukturovaná data podle `research/hledana-slova.md`. Hotovo (ADR 0027): titulky a popisy ve slovech, která rodiče hledají, `Organization` a `Event` s adresou místa a cesta k podstránkám; co čeká na majitele, je v `docs/obsah-chybi.md` § Hledání.
   Krok 6 je tím hotový.
7. Zbytek plánu 2C: přístupnost, výkon, dokumentace, ve čtyřech částech (plány 7A–7D):
   - 7A Hlídače, které chytí, co se rozjede. Hotovo: vygenerované soubory se musí shodovat se zdrojem, `public/` má rozpočet 6 000 000 B (texturové meziprodukty jsou v `frontend/src/assets/textures/`), audity CSS čtou deklarace přes `tools/lib/css-walk.ts`, vrstvy `@layer` a mrtvé tokeny jsou pod dohledem, kontroly hlaviček stránek běží při každém sestavení (tedy v `make check`), čeština jen v `cs.json`, každá cesta v `CLAUDE.md` a `AGENTS.md` existuje a každý plán říká svůj stav. Co plán odložil, je v code review § Odloženo z plánu 7A.
   - 7B Výkon. Hotovo: `make perf` měří rozpočet na produkčním sestavení v Playwrightu (a `make merge` ho spouští), HTML má rozpočet v sestavení, tvary a textury jsou menší a slabý prohlížeč staví hero jednou. Fonty a obrázky nad ohybem zůstávají za rozpočtem jako zapsané výjimky (ADR 0028); co plán odložil, je v code review § Odloženo z plánu 7B.
   - 7C Přístupnost. Ovládání kina a přepínače světla z klávesnice a měření odezvy na dotyk jsou hotové (ADR 0031). Při každém běhu `make shots` kontroluje axe 16 stránek ve dne a v noci na třech šířkách. Závažné a kritické nálezy zastaví test.
   - 7D Opravy a dokumentace. Hotovo: ladicí režim `?debug`, popis hlavní stránky a data spolku z obsahu, nové hlídače a opravy generátorů, ADR 0029; co plán odložil, je v code review § Odloženo z plánu 7D. V kroku 7 zbývá zkouška kina na skutečném iPhonu (Z44) a rozhodnutí o rozpočtu výkonu (Z80, Z81, Z86).
8. Review všech commitů od Opusu silnějším modelem.
   - 8A Revize. Hotovo: Fable prošel kód z commitů s Opusem v osmi oblastech; nálezy jsou v code review § 18 (jedna vážná: Docker image se nesestaví).
   - 8B Opravy z revize. Hotovo: Docker image se zase sestaví, `make merge` odmítne nečistý strom, stránka roku po táboře nenabízí přihlášky, noční vlna platí, sestavení hlídá inline skripty a časovač počasí běží i přes symlink; co plán odložil, je v code review § 18 (Plán 8C).
   - 8C Zbytek kroku 8. Hotovo: testy čekají na hero a čtou čerstvé sestavení, `?debug` umí `cas` a `pohyb`, počasí se ptá včas a staré údaje ze Zpět mizí, kino čeká na fotku nejvýš 10 s, stíny pásky a hran kartonu následují světlo, popisy Aktualit a Galerie a titulek Ke stažení říkají, co stránky ukazují, a nové hlídače čtou víc (zdvojená `id`, všechny uvozovky, CSS v Dockeru, krátké cesty v dokumentaci); co plán odložil, je v code review § 18 a v plánu 8D.
   - 8D Textury, tokeny a rozdělení `site.spec.ts`. Hotovo: dlaždice textur hlídá test pixelů, tokeny mají jeden zdroj v `DESIGN.md` a `site.spec.ts` je rozdělený po oblastech se stejnými testy.
9. Finální podoba stránek s ukázkovým obsahem (majitel 2026-12-21, ADR 0037 až 0047). Hotovo na `feat/foundation`, do `main` nesloučeno: každá stránka má vlastní scénu a konec, hlavní stránka den na táboře, web bordó jako táborovou barvu, příběh ročníku a kino jsou přepracované. Zbývá skutečný obsah od majitele a zkouška v Safari a ve Firefoxu; jak práce dopadla, je v `docs/review/2026-12-22-retrospektiva.md`.
10. Produkční verze (majitel 2026-12-26, plán `docs/superpowers/plans/2026-12-26-produkcni-verze.md`, ADR 0048 až 0051). Obsah z vlastních dokumentů tábora bez návrhů, stránky bez prázdných míst, stránka Kokosy a provoz připravený na nasazení. Do 1.0 zbývá, co může dodat jen majitel (`docs/obsah-chybi.md`), a rozhodnutí o serveru.

Před každým krokem projdi `docs/review/`: `2026-11-09-code-review.md` § Podle kroků roadmapy a připomínky majitele v `2026-11-09-uzivatelske-review.md`. Co ke kroku patří, se opravuje v rámci něj. Položky označené „hned“ nečekají na žádný krok.

## Pro koho web je

1. **Rodič, který rozhoduje** (primární). Hledá na Googlu a Seznamu „letní tábor“, obvykle **na podzim a v zimě** (konkurence má další rok vyprodaný už v listopadu). Potřebuje důvěru: kdo tábor vede, zdravotník, cena, termín, co bude dál po přihlášení, storno. Čte na mobilu.
2. **Dítě 6–16 let** (sekundární). Chce vidět příběh, kamarády, co se bude dít.
3. **Rodič stávajícího táborníka**. Vrací se pro termín, platbu, dokumenty, pokyny k odjezdu, fotky.
4. **Budoucí instruktor**. Hledá „chci do týmu“.

## Hlavní úkol webu

Přivést rodiče k přihlášení s pocitem, že tábor zná a věří mu. Vše ostatní tomu slouží.

Měřitelné cíle:
- Rodič najde termín, cenu a hlavního vedoucího nejvýše jedním scrollem pod hero.
- Core Web Vitals v zelené na mobilu (rozpočet v `DESIGN.md`).
- Web jde dobře najít ve vyhledávačích; hledaná slova se zjistí průzkumem před finálními texty.
- Od verze 0.2: přihláška odeslaná na webu, ne přes Google Forms.

## Čím se lišíme od českých táborových webů

Z `research/inspiration-czech-camps.md`: typický český web tábora je fotky + tabulka turnusů + Google Forms. Hlavní vedoucí se jménem a fotkou skoro nikde, storno v PDF, loňské roky na webu.

Maledivy vynikne:
1. **Ručně dělaná identita** (papírová koláž, karton, instax), nikdo takovou nemá.
2. **Lidé vidět**: hlavní vedoucí s fotkou a dopisem rodičům, zdravotnice jménem, instruktoři křestními jmény.
3. **Karta tábora nahoře**: termín, cena, věk, volná místa, co je v ceně, nástupní místo.
4. **Pro rodiče**: storno, telefony, zdravotník, IČO, dokumenty, vše viditelně, ne v PDF.
5. **Aktuálnost**: stav akce (připravujeme / přihlášky otevřeny / plno / proběhlo) řídí web, dokumenty jsou vázané na ročník. Minulé ročníky zůstávají jen jako galerie témat, nikdy jako aktuální informace.
6. **Vlastní fotoalbum** z vybraných fotek místo odkazu na Rajče.
7. Od verze 0.2: **přihláška v jednom toku** s podpisem na papír a obrazovkou „co bude dál“.

## Struktura webu

Rozhodnutí majitele z 2026-11-09. Člověk se musí všude intuitivně proklikat a snadno najít, co hledá. Menu ani stránky nejsou přehlcené a obsahují jen to, co na ně patří. Každá informace má jedno místo a ostatní stránky na ni odkazují: cena a termín jsou jen na kartě tábora a na stránce ročníku, ne v Info pro rodiče.

### Menu

Logo vede na hlavní stránku. Položky **Tábor 2027**, **Nástěnka**, **Fotogalerie**, **O nás**, **Informace** a vpravo žluté **Přihláška**, vždy viditelné.

- **Informace** nejsou odkaz: spustí kartony na provázcích s odkazy **Kontakty**, **Ke stažení**, **Pro rodiče** a **Kokosy** (ADR 0050; starý web měl Kokosy v menu taky).
- **Tábor 2027** vede na aktuální ročník. Rok v názvu i cíl `/tabor/` se přepnou na další ročník po posledním dni tábora.
- Na telefonu je vidět logo, Přihláška a tlačítko menu. Menu se otevře jako papírový list s Info rovnou rozbaleným. Kartony na provázku jsou jen na větších obrazovkách.
- Den a noc se dál přepíná kliknutím na slunce (ADR 0008).
- Patička navíc vede na **Ke stažení** a **Ochranu osobních údajů**.

### Stránky verze 0.1

| Stránka | Adresa | Co obsahuje |
|---|---|---|
| Hlavní stránka | `/` | Výtah z ostatních stránek, každý blok vede na svou stránku (§ Hlavní stránka). |
| Ročník | `/tabor/2027/`; `/tabor/` vede vždy na aktuální | § Stránka ročníku. |
| Nástěnka | `/aktuality/`, `/aktuality/[slug]/` | Táborová nástěnka (ADR 0021): kartonová deska, články jako přišpendlené lístečky, akce jako plakátky, fotogalerie jako hromádky instaxů. Každý kus nese své datum a štítek Fotky, Akce nebo Článek. Nadcházející akce visí nahoře s razítkem Chystáme, dokud neproběhne, ostatní od nejnovější. Nad deskou je filtr podle druhu ze štítků Vše, Akce, Fotky a Články, funguje i bez JS. Na telefonu jeden sloupec. Víkendovky jsou běžné aktuality, samostatná sekce akcí není. Nahrazuje Články. |
| Fotogalerie | `/galerie/` | § Fotogalerie. |
| O nás | `/o-nas/` | O táboře, jeden den na táboře, vedoucí s fotkami a popisky, celotáborová fotka, reference. Nábor do týmu ne, na příští rok je vedoucích dost. |
| Kontakty | `/kontakty/` | Dvě karty: mám otázku před přihlášením a potřebuji sehnat dítě na táboře (vždycky, s číslem tábora, dokud nejede jiné, ADR 0048). Kudy na tábor: vlakem a autem, s kreslenou mapou. Kam psát dopisy, pořadatel a IČO, sociální sítě. |
| Ke stažení | `/ke-stazeni/` | Dokumenty ročníku (přihláška, posudek, bezinfekčnost, souhlas s léky, propozice, GDPR), jen když pro něj platí. Pro děti: omalovánka, papírový stan, trénink na kokosy a seznam věcí. Tapety na počítač a telefon. Pro média: logo (SVG, PNG), barvy z palety, profilový a úvodní obrázek (6A). |
| Pro rodiče | `/pro-rodice/` | Co sbalit, jak dítě připravit, pošta a balíčky, telefony a návštěvy, zdravotník a léky, doprava, ubytování, strava, storno a platba, časté otázky. Co se opakuje každý rok. |
| Přihláška | `/prihlaska/` | Jestli jsou přihlášky otevřené, co si připravit, přihláška ke stažení, co bude dál. Od 0.2 rozcestí: přihlásit se do účtu, nebo přihlásit dítě bez účtu. |
| Kokosy | `/kokosy/` | Pro děti (ADR 0050): deset tábornických zkoušek k odškrtnutí a trénink doma podle karet ze starého webu. Uzly krok za krokem, morseovka a velký polský kříž s překladačem vlastní zprávy, buzola a sever v přírodě, ohně, rostliny, stopy a první pomoc. Bez JS celá, jen bez překladače. |
| Ochrana osobních údajů | `/ochrana-osobnich-udaju/` | Návrh v `src/content/privacy.md` (`draft: true`); produkce ho nesestaví a patička ani lišta o cookies na něj neodkazují, dokud ho majitel nepotvrdí a nezveřejní. Zástupné texty a potvrzení v `docs/obsah-chybi.md`. |
| 404 | — | Papírová „Tady ostrov není“. |

### Hlavní stránka

Pod navigací notifikační pruh se zprávou ze `site.notice`, zavíratelný.

Pod hero leží bloky na velkém listu (ADR 0016, 0017, P35).

| # | Blok | Co obsahuje | Vede na |
|---|---|---|---|
| 1 | **Hero** | Papírová koláž se skutečným počasím v Borači, logo, slogan, termín (ADR 0006–0008). | — |
| — | **Během tábora** | Jen ve dnech tábora, hned pod hero: kontakty na lidi, kteří jsou právě na táboře, adresa pro dopisy a balíčky, odkaz na Instagram. Feed z Instagramu až ve 0.2 přes náš server: přímé vložení by znamenalo cizí cookies. | Kontakty |
| 2 | **Dětský tábor Maledivy** | Bílý lísteček s textem ze starého webu (P22). | — |
| 3 | **Karta tábora** | Termín, délka, místo, věk, kapacita, cena a co zahrnuje, nástupní místo, stav, hlavní vedoucí. | Ročník |
| 4 | **Den na táboře** | Scéna, kterou přehrává scroll: ráno, dopoledne, odpoledne, večer a noc (ADR 0040, 0042). | O nás |
| 5 | **Krátce o táboře** | Čtyři body na lístečcích čtyř barev, pod nimi řádek Více o nás. Citace rodiče, až budou reference. | O nás |
| 6 | **Lidé** | Kreslené postavičky vedoucích a kdo jede jako zdravotnice. | O nás |
| 7 | **Upoutávka na ročník** | Moře a loď v dálce, z příběhu nic (ADR 0042). | Ročník |
| 8 | **Galerie a novinka** | Fotky z posledního alba; bez nich tři kreslené instaxy s názvy alb (ADR 0048). Vedle nejnovější novinka s datem a štítkem. | Fotogalerie, Nástěnka |
| 9 | **Jak se přihlásit** | Čtyři kroky. | Přihláška |
| 10 | **Časté otázky** | Čtyři, na které se rodiče ptají nejčastěji. | Pro rodiče |
| 11 | **Kam dál** | Přihláška, Pro rodiče, Kontakty. | — |
| 12 | **Patička** | Pořadatel, IČO, adresa, kontakt s dobou, sociální sítě, Ke stažení, ochrana osobních údajů, datum aktualizace, zdroj počasí, autor webu. | — |

Pořadí určil schválený návrh z 2026-12-21 (ADR 0042). Příběh ročníku je na stránce ročníku (z hlavní stránky odešel, do té doby ho ukazuje `lab/pribeh`).

### Stránka ročníku

Spolu s hlavní stránkou nejnavštěvovanější stránka, proto si na ní nejvíc vyhrajeme s obsahem a animacemi. Inspirace: stránky Applu, které představují nový produkt.

- **Před odhalením tématu** jeden animovaný hero v duchu stránky 404, každý rok stejný: téma se připravuje. Až je známý termín, přibude řádek s termínem a tlačítko přihlášky. Pod ním leží karta tábora, stejná jako na hlavní stránce (ADR 0033; původně měly být údaje jen tam). Dole odkaz na předchozí ročník.
- **Po odhalení** je stránka film (majitel 2026-12-18): jeviště zůstane v okně a scroll přehrává příběh ročníku záběr po záběru, plynule, bez střihu; pod obrazem běží jedna věta ke každému záběru. Poslední záběr drží tlačítko přihlášky a odkaz na termín, cenu a místo na hlavní stránce. Stránka je upoutávka: údaje tábora nenese, ty jsou každý rok stejné a patří jinam. Musí běžet na telefonu. Film má vlastní denní dobu, kterou určuje příběh, a denní ani roční dobu webu nečte (to dělá jen hlavní stránka). Od večera 2026-12-18 má film třináct záběrů s postavami, slova leží přímo v obraze, lišta během přehrávání zmizí a stránka končí posledním záběrem s tlačítkem Přihlásit se na tábor, bez patičky (doplněk ADR 0033).
- **Změna 2026-12-22** (ADR 0045): scroll jde plynule za prstem a kolečkem a u každé věty se zastaví, ovládání jsou jen znaky a příběh jde pustit, aby běžel sám.
- Rám filmu je společný pro všechny ročníky (jeviště, scroll, co se stane bez pohybu), obrázky, záběry a slova nese složka tématu, takže starší ročníky fungují dál.
- **Po táboře** stránka zůstane celá, místo přihlášky ukáže „Tento tábor už proběhl.“ a tlačítko „Fotky z tábora“ do galerie; film končí stejným tlačítkem. Než se do obsahu zapíše další tábor, má hlavní stránka místo karty turnusu kartu proběhlého: tábor je za námi, fotky jsou nebo budou ve fotogalerii, termín dalšího ještě neznáme a dá se na něj zeptat (`sections/AfterCamp.astro`). Upoutávka na příběh patří jen k roku, který přijde.
- Archiv začíná rokem 2027. Starší ročníky přibudou, jen když k nim majitel dodá téma a podklady.
- Tvary jsou vlastní papírové. Název filmu a jména postav smí být v textu, všechna v jednom souboru, aby šla rychle vyměnit; obraz, logo, písmo ani hudba z filmů ne. Texty napíše Claude jako návrh a majitel je přepíše na hotovém webu.

### Fotogalerie

- Police s jedním albem na akci (tábor 2026, víkendovka 2025), ne na rok. Akce má navázané album i aktualitu.
- Album je majitelův výběr nejvýš asi 50 upravených fotek z akce. Vypadá jako skutečné fotoalbum: dvoustrana na počítači, jedna strana na telefonu, nalepené instaxy a klasické fotky 10 × 15 s filtry jako ve skutečném albu (kinofilm patří do kina). Rozložení i filtry vzniknou automaticky při sestavení, u konkrétní fotky jde volba přepsat. Videa později.
- Dva režimy a víc ne (majitel 2026-12-18, ADR 0034), přepínají je papírové štítky: **Soubory** (výchozí, stránka alba) a **Kino**. Soubory jsou prohlížeč, jaký má síťový disk: náhledy všech fotek alba se jménem souboru, rozměrem a šipkou ke stažení; klepnutí fotku otevře na její stránce, kde je velká, má sousedy a tlačítko Stáhnout fotku. Stahuje se JPEG, který vyrobí sestavení (nejvýš 2 400 px na šířku); originály na server nejdou. Celé album v plné kvalitě zůstává na Rajčeti a soubory na něj odkazují.
- **Kino:** papírový sál se sedačkami, plátnem a závěsy. Po stisknutí Přehrát se otevře celá obrazovka, ztlumí se světla, otevřou se závěsy, potichu začne hrát hudba a promítají se fotky. Jde pozastavit a odejít. Malá ikonka dole vysune pult zvukaře: na mixpultu hlasitost, na počítači rychlost střídání fotek. Každý ročník má vlastní skladby, ostatní alba jednu výchozí. Skladby s volnou licencí (hledají se přes Openverse) jsou uložené u nás i se zdrojem a licencí, majitel vybírá a může přidat vlastní.
- **Hotovo v 5A** (ADR 0022): `/galerie/` je police s albem na akci, `/galerie/<album>/` je album s dvoustranami (na telefonu jednou stránkou), fotka má stabilní adresu `/galerie/<album>/<id>/` podle jména souboru. Štítky režimů ukazují Album a Stáhnout (jen když album má odkaz na Rajče). Stránka alba existuje jen se zveřejněnou fotkou; album jen s Rajčetem stojí na polici a vede ven. Obálky v 5A nesly jen název a počet fotek.
- **Hotovo v 5B** (ADR 0023): na obálce alba je první fotka jako instax bez popisku, u alba jen s Rajčetem kresba; pravidlo tří materiálů to dovoluje (papír, karton, tisk). Rychlý prohlížeč na `/galerie/<album>/prohlizec/` je svislý pás všech fotek alba pod sebou, každá ve svém poměru, bez JS, s popiskem; stránka má `noindex` a v mapě webu není. Štítek se ukáže jen u alba se stránkou. Produkce nemá stránku alba ani prohlížeč, dokud majitel nepotvrdí fotku. Na telefonu mohou být obálky vyšší než 4 : 3; vkus majitele.
- **Hotovo v 5C** (ADR 0024): kino na `/galerie/<album>/kino/`, papírový sál s plátnem, závěsy a sedačkami; bez JS je plátno řada fotek. Přehrát otevře celou obrazovku, ztlumí světla, rozjede závěsy a promítá po 5 s (3, 5, 8 nebo 12 s na pultu); Pozastavit, Předchozí, Další, Odejít. S omezeným pohybem se promítání samo neposouvá. Stránka má `noindex`, v mapě webu není a produkce ji nemá, dokud majitel nepotvrdí fotku. Kinofilmové pásy v 5C nejsou. **Hudba čeká na majitele** (viz `docs/obsah-chybi.md`).
- **Momentky** (majitel 2026-12-18: fotky v telefonu, na filmu, vytištěné): na O nás leží mezi táborem a týmem hrst fotek, každá v rámečku podle toho, čím byla pořízená. Obsah je `landing.momentky`; dnes jsou tam jen ukázky s `draft: true`, takže je produkce neukáže.
- **Doplněk 2026-12-18 večer** (ADR 0034): štítek Kino vede rovnou do promítání, stránka fotky se listuje šipkami a album jde stáhnout celé jako ZIP.
- **Změna 2026-12-22** (ADR 0046): promítání má titulek a konec, fotka barví sál svým světlem a pomalu se blíží, na telefonu se listuje prstem a ovládání jsou jen znaky. Album 2026 má deset ukázkových fotek přírody pod CC0 (`draft: true`), dokud majitel nedodá skutečné.
- **Změna 2026-12-18** (ADR 0034): album jako kniha a rychlý prohlížeč z webu odešly; kniha zůstala jako prototyp v labu. Kino má při promítání na širokém okně hlediště (tři řady sedaček, diváci, kužel projektoru) a volitelný zvuk projektoru.
- Ve 0.1 pracují soubory i kino jen s veřejným výběrem. Kompletní sada je mimo server (dnes Rajče), soubory alba na ni odkazují. Od 0.2 je kompletní sada za účtem rodiče. Originály na server nejdou, úložiště VPS na ně nestačí.

## Co rodič musí na webu najít (checklist)

- [ ] Pořadatel: název spolku, IČO, od kterého roku.
- [ ] Hlavní vedoucí jménem, s fotkou a dopisem.
- [ ] Zdravotník jménem; léky a nemoc.
- [ ] Termín, délka, místo, věk, kapacita, cena a co zahrnuje. Nahoře.
- [ ] Pravidla telefonů a kontakt s dítětem.
- [ ] Jeden den na táboře včetně jídla, spaní a deště.
- [ ] Skutečné fotky a reference se jmény.
- [ ] Záloha, splatnost, storno, platba.
- [ ] Co se stane po odeslání přihlášky.
- [ ] Kontakt na člověka s tváří a telefonem.
- [ ] Příběh a co dítě zažije.
- [ ] Dokumenty: posudek o zdravotní způsobilosti, bezinfekčnost, souhlas s léky, propozice, přihláška.

## Obsah a data

Obsah je v Astro content collections ve `frontend/src/content/`, próza česky, upravuje se primárně přes AI nebo ručně v Markdownu/JSON; články píšou lidé. Ve 0.1 znamená každá změna nové sestavení, což při tom, jak málo se web mění, stačí. Ve 0.2 přijdou fotky, aktuality, akce a účty na server; veřejné stránky zůstanou statické a po změně v administraci se znovu sestaví (ADR 0010).

| Kolekce | Pole | Zdroj |
|---|---|---|
| `events` | typ `tabor` / `vikendovka`, název, termín od–do, místo, věk, kapacita, cena, co zahrnuje, nástupní místo, stav `pripravujeme` / `prihlasky-otevreny` / `plno` / `probehlo`, URL přihlášky, téma ročníku, navázané album a aktualita | starý web, majitel |
| `team` | jméno, role, fotka, popisek, dopis (hlavní vedoucí) | starý web, doplnit |
| `references` | text, jméno, rok | starý web, doplnit |
| `faq` | otázka, odpověď, skupina | napsat |
| `articles` (aktuality) | Markdown, datum, štítek, náhled | 11 článků z WP (RSS/REST), 38–132 slov |
| `gallery` | album na akci: výběr fotek z `media/` s rámečkem a popiskem, odkaz na kompletní sadu | výběr majitele, dnes Rajče |
| `documents` | název, soubor, ročník, platnost | PDF ze starého webu (2022, 2026) |
| `site` | slogan, notice, kontakty, IČO, sociální sítě | — |
| `landing` | texty sekcí: o táboře, jeden den, bloky pro rodiče; nepotvrzené s `draft: true` | starý web, návrhy ke kontrole v `docs/obsah-chybi.md` |

Fotky: originály **mimo git** v `media/` u majitele, na server nejdou. Na web jde výběr zmenšený při sestavení, bez EXIF a GPS. Souhlasy s fotkami dětí rodiče podepisují (GDPR), přesto se na web dávají jen fotky, které majitel vybere.

## Přihláška a účty (0.2)

1. Kroky přihlášky: dítě → zákonný zástupce → souhlasy → **podpis prstem/myší na papír** → ověření e‑mailu → potvrzení s časovou osou (platba do X dní, pokyny Y týdnů předem, seznam věcí).
2. Backend generuje PDF přihlášky s předvyplněnými údaji a podpisem.
3. Přihlásit dítě jde i bez účtu. Účet rodiče šetří vyplňování údajů o sobě a dětech každý rok a dává přehled přihlášek a kompletní fotky.
4. Účty mají tři úrovně:
   - **Admin:** přihlášky, aktuality, akce, fotky, zpráva v pruhu, kdo z vedoucích odevzdal jaké dokumenty a do kdy platí.
   - **Vedoucí:** přihlášené děti, kalendář akcí i porad (s Google sync), informace pro vedoucí, fotky z akce (soubory nebo odkaz, admin je roztřídí, upraví a zmenší), vlastní dokumenty s platností (účtenky, bezinfekčnost, potvrzení od lékaře).
   - **Rodič:** údaje o sobě a dětech, přihlášky, kompletní fotky.
5. Přihlášení e‑mailem s ověřením a přes účet Google. SMS ne, je placená; ztracený přístup obnoví admin ručně.
6. Info zůstává veřejné, i pro rodiče bez účtu. Za přihlášením je jen to osobní.
7. Sbíráme minimum. Zdravotní údaje dětí se na webu nesbírají (ADR 0003). Zdravotní potvrzení vedoucích jsou taky zvláštní kategorie údajů; rozhodne se o nich s návrhem 0.2.
8. Při naplnění pořadník. Pravdivé „zbývá 7 míst“ je v pořádku, falešná urgence ne.
9. Kontrakt API je v `docs/api/registration.yaml`; UI se navrhuje s mock API dřív, než backend vznikne. Vývoj e‑mailů přes Mailpit.
10. Účet a administrace jsou hlavně funkční, ne hezké. Drží designový jazyk webu, ale jednoduše, bez animací kromě reakce na kliknutí, aby se snadno upravovaly (`DESIGN.md` § Stránky za přihlášením).
11. Než se přihláška navrhne, přečti `research/pravo-prihlasky-a-tabory.md` § 4. Smlouvu jde uzavřít online kliknutím bez podpisu, ale se zákonnými náležitostmi (tlačítko „Objednávka zavazující k platbě“, potvrzení s podmínkami e-mailem). Posudek a prohlášení o bezinfekčnosti se předávají na papíře při odjezdu. RČ se nesbírá. Návrh procesu (rezervace s QR platbou a splatností, platby z Fio API, přednost loňských rodičů, náhradníci, storno z profilu) je v `docs/superpowers/specs/2026-11-09-prihlaska-0.2-design.md`, zatím neschválený; body 1–2 se po schválení přepíšou.

## Hlas a tón

- **Pro rodiče:** klidně, věcně. Čísla, jména, termíny. Sentence case. Rodičům vykáme.
- **Pro děti:** hravě, v příběhu, krátké věty.
- Přepínáme podle sekce, nikdy v jednom odstavci.
- Tlačítka říkají, co se stane: „Přihlásit dítě“, „Odeslat přihlášku“, „Zobrazit všechny fotky z roku 2026“. Žluté tlačítko v menu se jmenuje „Přihláška“. Přístup k účtu přijde ve verzi 0.2.
- Chyby říkají, co a jak opravit. Neomlouvají se.
- Česky s plnou diakritikou, `lang="cs"`. Struktura pro další jazyky připravená, překlad se zatím nedělá.

## Provoz

- **Hosting:** VPS ON od Wedosu, Docker, statický web servíruje nginx s bezpečnostními hlavičkami. Co dalšího na server patří, se rozhodne s nasazením (1.0): původní návrh s ClickStack a Umami se na plánovaný server (1 GB RAM) nevejde.
- **Prostředí** (nápad majitele, řeší se s 1.0): `dev.dt-maledivy.cz` pro vývoj, `test.dt-maledivy.cz` pro ukázku vedoucím před vydáním, produkce; vydání ze soukromého repa na GitHubu podle větve a tagů. Oba náhledy s heslem a bez indexování.
- **Bezpečnost:** CSP s hashi, HSTS, frame-ancestors, referrer a permissions policy; specifika v `docs/ops/security.md`. Údaje rodičů a dětí se nesmí ztratit ani uniknout: před 0.2 ověřit, jak je zabezpečený VPS ON.
- **Zálohy:** databázové dumpy denně šifrovaně přes rclone do S3‑kompatibilního úložiště (Cloudflare R2). Originály fotek jsou mimo server u majitele (ADR 0010). Obnova v `docs/ops/backup.md`.
- **Měření:** bez cookies; návštěvnost a cesty po webu ze serveru, hledané výrazy z Google Search Console, kampaně přes parametry v odkazech (ADR 0011).
- **Cookies:** web žádné nesbírá. Při první návštěvě to jednou řekne kartonový pruh dole s lampičkou a tlačítkem Rozumím (ADR 0011, postaveno v 6A, ADR 0026); po zavření se neukáže znovu a bez JS se neukáže vůbec. Odkaz na ochranu osobních údajů má, až bude zveřejněná. Scéna se souhlasem přes celou obrazovku je připravená jen v labu pro případ, že by cookies někdy byly potřeba.
- **Vyhledávače:** titulky, popisy a strukturovaná data jsou hotové (ADR 0027), `noindex` drží lab a skryté stránky. Přesměrování 301 ze starých adres WordPressu je připravené v `ops/redirects.map`.
- **Přesměrování:** hlavní adresy starého webu (`/prihlaska/`, `/o-nas/`, `/kontakty/`, `/aktuality/`, `/pro-rodice/`, `/kokosy/`) má nový web stejné. Články, galerie, dokumenty a kanály RSS vedou na svou novou stránku, ostatní na papírovou 404.

## Ne-cíle (teď)

- Žádný CMS do verze 0.2; obsah v souborech.
- Žádný WebGL, Lottie ani zvuk či video spuštěné samo. Kino pouští hudbu až po kliknutí na Přehrát.
- Žádné účty ani přihláška na webu do verze 0.2.
- Žádná reklama na webu.

## Zdroje

- `research/build-approach.md` — technické rozhodnutí (Astro 7, GSAP, papírové renderování, tokeny, rozpočet).
- `research/typography-color-motifs.md` — fonty s ověřenou diakritikou, paleta, kontrasty, motivy.
- `research/inspiration-paper-collage.md` — 14 živých webů s papírovou estetikou.
- `research/inspiration-czech-camps.md`, `research/inspiration-kids-camps.md` — tábory u nás a venku.
- `research/stary-web-audit.md` — co je na dt-maledivy.cz dnes.
- `research/github-design-skills.md` — skilly pro build.
- Staré demo: `../dt-maledivy-demo-frontend/` (React, `PaperElement.jsx`, SVG tvary v `images/landing-page/`). Starý backend: `../dt-maledivy-demo-backend/` (FastAPI základ, `backend-specs.md`).
