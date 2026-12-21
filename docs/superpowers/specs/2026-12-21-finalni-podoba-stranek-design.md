# Finální podoba obyčejných stránek: návrh

Datum: 2026-12-21. Stav: směr schválil majitel 21. 12. 2026 (varianta B). Nálezy, ze kterých návrh vychází: `docs/review/2026-12-21-review-pred-finalni-podobou.md`. Obsah: `research/obsah-pro-rodice-2026-12.md`. Vzory: `research/podstranky-inspirace-2026-12.md`, `research/konkurence-2026-12.md`.

## Záměr

Majitel chce „objektivně nejlepší táborový web v Česku“, dotažený do podoby pro produkci. Hero, film ročníku a kino tu laťku mají. Obyčejné stránky ne: jsou krátké, vypadají stejně a rodič v nich nenajde, co hledá. Do produkce web teď nejde; majitel pak přepíše ukázkový obsah skutečným.

## Cíle

1. Každá obyčejná stránka má vlastní papírovou scénu, jeden velký prvek a záměrný konec.
2. Rodič najde odpověď na všech 20 otázek z průzkumu.
3. Kresby ukazují skutečný tábor, ne obecnou pláž.
4. Cíl 1 platí pro sestavení s ukázkovým obsahem. V produkci sekce bez potvrzeného obsahu zmizí celá a stránka se zavře k sobě; kroky přihlášení se ukážou všechny, nebo žádný.
5. Ukázkový obsah je úplný a majitel ho vymění úpravou souborů v `frontend/src/content/`, bez zásahu do komponent.
6. Opravené jsou chyby R2 až R13 z review kromě R10. R1 (Vite) je hotové. R10 hlásí sám prohlížeč při odchodu z alba na stránku bez přechodu; navigace proběhne a oprava by znamenala přechody na celém webu, takže se nechává být. U R14 se text změní, rozhodnutí o variabilním symbolu je na majiteli.

## Ne-cíle

- Nová podoba hera, filmu a kina. Jen opravy chyb.
- Online přihláška a účty (0.2), hudba v kině, překlady, nasazení.
- Vymyšlené citace rodičů. Místo pro ně existuje (`Quote`, `References`) a zůstane prázdné.

## Čemu se vyhnout

- Delší stránka díky odstavcům. Přibývá obraz, vzduch a krátké odpovědi.
- Fakta schovaná za kliknutím navíc, za obrázkem nebo pod ohybem kvůli scéně.
- Stejná výplň na více stránkách. To je dnešní chyba.
- Dojem, že si náhled vymýšlí skutečnost: termín, cena a volná místa jsou vždy označené.

## Omezení

Platí všechna pravidla z `CLAUDE.md` a `DESIGN.md`. Pro tuhle práci hlavně:

- Bez UI frameworků. Obyčejné stránky zůstávají bez klientského JS; jediná výjimka je níže u Co sbalit.
- Čeština komponent jen v `cs.json`, obsah v kolekcích, adresy v `routes.ts`.
- Text jen na papíře nebo na listu, nejvýš tři materiály na obrazovku, stíny a barvy z tokenů, noční hodnota pro každou novou barvu.
- HTML podstránky nejvýš 40 kB, hlavní stránky dnes 55,0 z 56 kB.
- Kresby jsou vektorové výstřižky `Paper`, `aria-hidden`, bez pohybu.
- Repozitář i náhled jsou veřejné. Žádné fotky dětí ani podobizny vedoucích.

## Přístupy

| | Co | Proč ano / ne |
|---|---|---|
| A | Opravit chyby a doplnit texty do dnešních komponent | Nejlevnější, ale stránky by dál působily nedodělaně; to majitel řekl dvakrát |
| **B** | Vlastní scéna, velký prvek a konec každé stránky, úplný obsah | **Vybral majitel** |
| C | Celý web jako mapa ostrova, po které se chodí | Nejefektnější, ale rodič by informace hledal; zahodila by hotovou práci |

## Co rozhodl majitel (21. 12. 2026)

- Varianta B.
- Smí se stáhnout asi 15 fotek pod CC0: les, stany, oheň, řeka, bez lidí.
- Vymyšlený termín a cena se ukážou s označením „ukázka“. Ostatní ukázkové texty nemají červené štítky, místo nich je jedna věta v patičce.
- O souhlasu vedoucích se zveřejněním malovaných portrétů nic neřekl. V týmu jsou proto kreslené postavičky.

Všechno ostatní v dokumentu je můj návrh.

## Jak tábor vypadá

Z veřejného alba 2025, na které majitel odkázal. Z fotek se nic nekopíruje, jen podle nich kreslíme:

- bílá plátěná áčka na cihlově červených dřevěných podsadách, v řadách do oblouku kolem louky;
- kolem vysoký smíšený les, za stromy řeka;
- ohniště z kamenů s lavicemi z klád do kruhu;
- velká plátěná jídelna s dřevěnými sloupy a dlouhými stoly;
- lukostřelba, vaření v kotlíku nad ohněm, buzola a mapa, spaní pod širákem, šátky oddílů;
- cesta vlakem z Brna.

## Společné prvky

### Slovník kreseb

Jeden soubor motivů v `frontend/src/lib/` podle vzoru `props.ts`: áčko s podsadou, jehličnatý a listnatý strom, ohniště s lavicemi, jídelna, kotlík na trojnožce, luk s terčem, buzola, vlak, kufr, spacák, holínky, čelovka, schránka, desky s papíry, cedule. Scéna stránky je seznam motivů s umístěním. Motivy používají i mapy a balicí seznam, takže celý web kreslí tábor stejně.

### Hlavička stránky

Nadpis, jedna věta a scéna. Na počítači scéna vedle nadpisu, na telefonu nízký pruh pod ním (nejvýš 9 rem), aby první informace zůstala na první obrazovce.

| Stránka | Scéna |
|---|---|
| O nás | tábořiště: řada áček, les, ohniště |
| Pro rodiče | sbalený kufr, spacák, holínky a čelovka před stanem |
| Co sbalit | otevřený kufr a věci kolem něj |
| Přihláška | přihláška s tužkou a obálkou |
| Kontakty | vlak mezi kopci a cedule Borač |
| Ke stažení | otevřené desky, ze kterých koukají papíry |
| Galerie | fotky na šňůře mezi dvěma stromy |
| Nástěnka | žádná: scénou je nástěnka sama |

### Konec stránky

Dva nebo tři lístky „Kam dál“ s malou kresbou, pro každou stránku jiné podle toho, co rodič potřebuje potom (Pro rodiče → Co sbalit, Přihláška; O nás → Fotogalerie, Kontakty). Patička dostane nad vlnu siluetu lesa a stanů, takže stránka nekončí prázdnem. Hlavní stránka má stejnou patičku (R8).

### Co zmizí

Scenérie moře a pláže (`Scene.astro`, `scenes.ts`) a hrsti rekvizit (`PropRow`) ze stránek. Jednotlivá rekvizita smí ležet jen u obsahu, ke kterému patří: tužka u přihlášky, nůžky u vystřihovánky.

### Ukázkový obsah

- Koncepty dál nesou `draft: true` a produkce je neukáže. Kontrola sestavení (`data-draft`) zůstává.
- Laboratoř a náhled neukazují červený štítek u každé sekce. V patičce je jedna věta, že část textů a obrázků je ukázka.
- Termín, cena a kapacita mají v akci samostatný blok `ukazka`. `load.ts` ho mimo laboratoř zahodí. U každé takové hodnoty stojí malý textový štítek „ukázka“ (ne razítko, ta smí být nejvýš dvě na obrazovku). Do strukturovaných dat, popisů pro vyhledávače, RSS ani obrázku pro sdílení nejde. Volná místa se neukazují, dokud nejsou přihlášky otevřené.
- Hlídač konceptů zůstává: každý kus konceptu nese `data-draft` bez textu, ukázková hodnota `data-ukazka`, a kontrola sestavení odmítne obojí v produkci. Viditelnou poznámku si nechá jen návrh ochrany osobních údajů, protože má nevyplněná místa.
- Stav akce zůstává `pripravujeme`: náhled nesmí vypadat, že se jde přihlásit.
- Telefon a účet jsou skutečné, nevymýšlejí se.

## Stránky

### Hlavní stránka

Pořadí pod herem: karta tábora a úvod (beze změny) → čtyři důvody → **den na táboře** → lidé → upoutávka na film ročníku → fotky a nejnovější zpráva → jak se přihlásit → časté otázky → závěrečná výzva.

- **Velký prvek:** pruh přes celou šířku okna, kde obloha jde zleva doprava od rána do noci a pod ní stojí pět zastávek dne s kresbou. Na telefonu se skládá pod sebe a obloha jde shora dolů.
- Lidé: hlavní vedoucí, zdravotnice a věta o týmu s odkazem.
- Upoutávka: loď a jedna věta; ukáže se jen s tématem ročníku, jinak dílna.
- Přihlášení: čtyři kroky v jedné řadě, odkaz na Přihlášku.
- Otázky: čtyři nejčastější, odkaz na všechny.
- Lísteček „Více o nás“ přestane stát sám, odkaz patří k důvodům.
- Velikost: nejdřív se zjednoduší vrstvy opakovaných kusů. Když to nestačí, zvedne se strop HTML nejvýš na 72 kB v novém ADR. LCP zůstává do 2 s.
- Totéž ADR smí zvednout strop CSS hlavní stránky z 28 na nejvýš 32 kB, bude-li potřeba.
- R9: při scrollu nesmí zůstat jen prázdná obloha.
- Pořadí mění dřívější rozhodnutí majitele v `PRODUCT.md` (den a tým jen na O nás, bez „Kam dál“). Schválením varianty B je nahrazené; zapíše se do ADR a do `PRODUCT.md`. Obě stránky čtou stejná data.
- Obloha dne jsou pruhy papíru, ne barevný přechod (`DESIGN.md` zakazuje ozdobné přechody).

### O nás

1. Krátce o táboře (texty ze starého webu).
2. **Velký prvek: papírová mapa tábořiště** shora: louka, oblouk stanů, ohniště, jídelna, zdravotnice, les, řeka. Popisky jsou skutečný text. Pod mapou věta, že je to kresba, ne plán.
3. Den po hodinách jako cestička se zastávkami, k tomu lístky Když prší, Výlet, Noční hra.
4. Tým: hlavní vedoucí velký, pak zdravotnice a ostatní s rolí, pak oddíloví vedoucí. Každý v rámečku s kreslenou postavičkou podle role, dokud není fotka. Věta o člověku jen jako koncept s obecným popisem role, ne vymyšlený životopis.
5. Ročníky na provázku: 2022 Ready Player One, 2025 Shrek, 2026 Bradavice. Roky 2023 a 2024 bez tématu, dokud ho majitel nedoplní.
6. Momentky, s CC0 fotkami.

### Pro rodiče

Pět částí podle času: Než se přihlásíte, Před odjezdem, V den odjezdu, Na táboře, Po návratu. Nahoře rozcestník z pěti dlaždic s kresbou, kotvy na stejné stránce; na telefonu dvě vedle sebe.

- **Velký prvek:** stezka, na které části leží za sebou, každá se svou kresbou a krátkými odpověďmi.
- Dnešní bloky (platba, storno, doprava, ubytování, strava, zdravotnice, telefony, pošta) se přesunou pod část, kam patří. Kotvy `#pro-rodice-platba` a `#pro-rodice-storno` zůstanou funkční.
- Přibude: první tábor a stýskání, doklady a jejich platnost, léky, klíšťata, kapesné, návštěvy, pojištění, ztráty a škody, nemoc na táboře, co po návratu.
- Časté otázky: 20 otázek ve čtyřech skupinách, na konci velký lístek s telefonem.
- Platba neříká, že variabilní symbol je rodné číslo. Koncept mluví o čísle přihlášky; dokud ho majitel nepotvrdí, produkce o variabilním symbolu mlčí.

### Co sbalit (nová stránka `/pro-rodice/co-sbalit/`)

„Co sbalit na tábor“ je nejsilnější praktická fráze z průzkumu hledání, proto vlastní adresa.

- **Velký prvek:** osm hromádek s kresbou a zaškrtávacími řádky, zvlášť lístek „Tohle nech doma“, zvlášť „Do ruky při odjezdu“.
- Zaškrtnutí se pamatuje v prohlížeči. Malý vlastní skript stránky, bez něj seznam funguje a jen si nepamatuje. Nový ADR, protože je to další stránka s JS.
- Tisk na jednu nebo dvě A4 přes styly pro tisk.
- Celý seznam je koncept: produkce stránku nesestaví a nic na ni neodkazuje, dokud ho majitel nepotvrdí (stejně jako ochrana osobních údajů).

### Přihláška

1. Stav a hlavní tlačítko.
2. **Velký prvek: čtyři velké očíslované kroky** (vyplnit, potvrzení místa, platba, pokyny a balení). Nahradí dnešní „Co bude dál“.
3. Co si připravit.
4. Časová osa roku po měsících.
5. Co stojí a co je v ceně (čte se z akce), storno jen odkazem na Pro rodiče.
6. Doklady, které se odevzdávají, a kdy.

### Kontakty

1. Volby podle důvodu: „Chci přihlásit dítě nebo se zeptat“, „Dítě je na táboře a potřebuju ho sehnat“. Obě s viditelným číslem. Jen skutečné kontakty. Druhá volba je koncept s číslem hlavního vedoucího: produkce ji ukáže, až bude vyplněný `behemTabora.telefon`.
2. **Velký prvek: kreslená mapa cesty** Brno → Tišnov → Borač → tábořiště, s vlakem a řekou. Pod ní adresa textem a odkaz do Mapy.com na obec Borač (jen odkaz, nic se nevkládá). Přesné místo tábořiště na veřejný web nedáváme, rozhodne o něm majitel (`docs/obsah-chybi.md`).
3. Obálka s adresou pro dopisy, pokud ji máme; dnes adresa z bloku Pošta pro děti.
4. Pořadatel a sítě.

### Ke stažení

1. **Velký prvek: otevřené desky** s náhledy listů. Dokumenty ročníku, a když nejsou, záměrně prázdná kapsa s větou, kdy přibudou.
2. Pro děti: omalovánka tábořiště a vystřihovánka áčka, vyrobené z našich motivů do PDF nebo SVG na A4 generátorem. Balicí seznam k tisku.
3. Tapety.
4. Pro média až dole.

### Nástěnka

- Jedna hlavní zpráva přes celou šířku desky, ostatní kolem jako dnes. Hlavní je nadcházející akce, jinak nejnovější.
- Dělítka podle roku, jen v pohledu bez filtru. Nadcházející akce a hlavní zpráva visí nad prvním z nich. Mění ADR 0021 (bod 4), proto nové ADR.
- Tři ukázkové zprávy jako koncepty: víkendovka bez konkrétního data, co chystáme, ukázka táborového deníku.
- Deník: nový štítek `denik` s číslem dne. Během tábora ho blok Během tábora ukáže na hlavní stránce.

### Galerie

- Police zůstává, obálky větší. Pod ní u každého ročníku pás tří velkých fotek, když je album má.
- Album 2026 dostane CC0 fotky místo tří kreseb, jako koncepty.
- U každé CC0 fotky je zdroj, autor a licence v repozitáři.

## Chyby

R2 až R13 podle review, každá s testem, který bez opravy spadne, kde to jde. R2 a R3 hlídá nový test: žádný styl nečte proměnnou písma, kterou nikdo nedefinuje.

## Hotovo znamená

- `make check`, celé `make shots` a `make perf` projdou.
- Každá stránka prohlédnutá na 390, 1024 a 1440 px, ve dne i v noci, s prázdným obsahem (produkční sestavení) i s ukázkovým.
- Produkční sestavení bez konceptů vypadá záměrně, ne rozbitě: sekce bez obsahu zmizí celé.
- Stránka je použitelná klávesnicí, čtečkou, bez JS a s omezeným pohybem.
- `docs/obsah-chybi.md` říká u každé ukázky, kde ji majitel přepíše.
- Nové ADR: scény stránek a konec stránky, ukázkový obsah v laboratoři, stránka Co sbalit se skriptem, případně strop HTML.

## Co je na staviteli

Tvary motivů, přesné rozměry a mezery, jména komponent, rozdělení do kroků a pořadí stránek. Texty konceptů podle `research/obsah-pro-rodice-2026-12.md`, vykání rodičům, krátké věty.
