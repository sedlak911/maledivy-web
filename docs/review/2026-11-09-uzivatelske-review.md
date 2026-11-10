# Uživatelské review majitele, 9. 11. 2026

Připomínky majitele po prvním proklikání webu s novým menu (`bafbde3`). Každá je navázaná na krok v `PRODUCT.md` § Pořadí prací, stejně jako `2026-11-09-code-review.md`; hotové se odškrtnou s commitem. **Otázka** znamená, že rozhodnutí zatím chybí; **Rozhodnuto** zapisuje odpověď majitele z téhož dne. Pořadí: nejdřív P1–P6, pak krok 3 (až bude hotový výzkum konverze), pak nástěnka a obraz.

## Hned: dodělávka kroku 2 (menu)

- [x] **P1 · chyba: lišta při scrollu.** V určité fázi scrollu je pod lištou vidět rovný spodek i utržený okraj zvlášť, mezi nimi předěl. Hotovo v `65f8866`.
- [x] **P2 · kartony Informací.** Visí nepřirozeně, gravitace by je srovnala. Vycentrovat pod tlačítko, každý karton na dvou provázcích, po otevření spadnou dolů jeden po druhém, rychle. Hotovo v `a8e4c0d`.
- [x] **P3 · názvy.** „Info“ → „Informace“. „Info pro rodiče“ → „Pro rodiče“, nebo „Informace pro rodiče“. **Rozhodnuto:** v liště „Informace“, pod ní „Kontakty“, „Ke stažení“, „Pro rodiče“. „Aktuality“ se jmenují „Nástěnka“ (adresa `/aktuality/` zůstává, je to hlavní adresa starého webu). Hotovo v `81c639c`.
- [ ] **P4 · Ke stažení.** Do Informací přidat „Ke stažení“: loga, bannery, podklady na trička, tapety, pamětní listy (kreslí je Čiči), dokumenty, všechno na jedné stránce, dokumenty nahoře. Stránka sama je krok 6. **Rozhodnuto:** nahradí Dokumenty, jedna stránka `/ke-stazeni/` s dokumenty nahoře, `/dokumenty/` na ni přesměruje, kartony zůstanou tři. Menu a stránka s dokumenty hotové v `81c639c` (`/dokumenty/` nebyla na starém webu ani venku, takže bez přesměrování); loga, bannery a tapety jsou krok 6.
- [x] **P5 · O nás bez náboru.** Sekci „Chceš k nám do týmu?“ zrušit, na příští rok je vedoucích dost. Hotovo v `66b7a3e`.
- [x] **P6 · logo v patičce.** Hotovo v `c0cc97b`.

## Krok 3: hlavní stránka a hero

- [x] **P7 · prostor.** Listí, déšť a sníh v různých vrstvách, něco padá v popředí, něco v pozadí, ať to působí prostorově. Slunce a měsíc vždy v pozadí. Hotovo v `034b0f1`: každé padání má vzdálenou vrstvu za logem a blízkou před ním, telefon jen tu blízkou.
- [x] **P8 · titulek.** Logo v popředí, rok vynechat. Jen název tábora a titulek „Pro zážitky na celý život nemusíte až na kraj světa.“ (dnes „…nemusíte na konec světa.“). Kolem loga může létat, co zrovna padá. Rok pod logem pryč a nový titulek v `871c25e`; logo před všemi mraky a padání kolem něj v `034b0f1`.
- [ ] **P9 · štítek počasí** („V Borači teď: x °C, déšť“) se líbí a má být i mimo ladicí režim. Poznámka: v produkci je, ukáže se, jakmile server zapisuje `weather.json` (časovač na VPS).
- [ ] **P10 · nastavení webu.** Místo sluníčka vedle Přihlášení ozubené kolečko, vyjede nastavení: cookies (až budou), tmavý a světlý režim, zvuk, animace zapnout a vypnout. „Zastavit animace“ se přesune sem. **Rozhodnuto:** zvuk jsou zvuky prostředí podle počasí (moře, déšť, vítr, bouřka), vždy vypnuté, dokud je návštěvník nezapne; přijdou až po nastavení, potřebují nahrávky CC0.
- [x] **P11 · mraky.** Víc tvarů, dnešní tvar se nelíbí. Stačí jedna vrstva, dnes jsou zdvojené. Hotovo: jedna vrstva v `3e6eb2a`, čtyři střihy v `f18e8a5`.
- [x] **P12 · bouřka.** Blesky svítí podobně jako oheň, ale víc, ať opravdu bouří (světlo přes celé pozadí), a jdou z mraků. Hotovo v `22734a6`: dva blesky visí zpod mraků a plují s nimi, kolem každého kulatá záře barvy slunce, široká jako jeho mrak. Majitel 2026-11-10: blesky mají poblikávat jako blesky, dvakrát rychle za sebou, potom o malinko déle, a zmizet; po nějaké době blesk z jiného mraku a záře přes celé pozadí. Hotovo v `713c23b`: tři záblesky pod vteřinu, o 4,5 s později blesk druhého mraku, s každým zábleskem se rozsvítí celé pozadí za blízkými mraky. Blýskat se začne, až se obloha zatáhne. Nejvýš tři záblesky za vteřinu (WCAG 2.3.1); pozastavené animace, konec trasy a omezený pohyb nechají blesky viset bez blikání.
- [ ] **P13 · zamrzlé moře v zimě:** ne.
- [x] **P14 · náznak tématu.** Na hlavní stránce vždy malý náznak tématu ročníku. Loď s potrhanými plachtami: černý trup, hnědý stožár, černé potrhané plachty, děla. Druhá loďka obchodní. **Rozhodnuto:** pirátská loď jde do produkce už teď jako upoutávka, bez slova o tématu; smí vypadat jako loď z filmu. Druhá loďka je obchodní plachetnice se světlými plachtami, bez děl. Hotovo v `7b8e863` (ADR 0015): černá loď se třemi stěžni, potrhanými plachtami a pěti děly pluje na hlavní stránce i v produkci, bez slova; obchodní plachetnice má dvě světlé plachty a náklad. V `a3dc5f4` loď leží jako zrcadlo obchodní lodi, aby ji na notebooku (1280 px) nezakrývala palma. Na telefonu žádná loď není (místo a rozpočet vrstev). Majitel 2026-11-10: na telefonu náznak tématu být nemusí a palmy, které na 1024 px napůl zakrývají lodě, nevadí.
- [x] **P15 · loďky na vlnách.** Pohupují se s mořem nahoru a dolů, ale nikdy nelevitují. Hotovo v `a928a22`: každá loď se houpe ve vlastním rytmu (6 s a 7,4 s), jen stoupá z místa, kde leží, a naklání se kolem čáry ponoru; trup leží hlouběji, než ho houpání zvedne.
- [x] **P16 · jaro.** Dnes má jaro barvy léta (`weather.ts`). **Rozhodnuto:** vlastní jaro, světlejší obloha a místo listí padají okvětní lístky. Hotovo v `ebd4f55` (ADR 0014, testy dorovnané v `f90df61`): jaro je březen až květen, ve dne světlejší obloha `season-spring-sky` a bledě růžové okvětní lístky `season-blossom` ve dvou vrstvách.
- [x] **P17 · slunce a měsíc.** Přepnutí je málo plynulé: kus má trochu poskočit nahoru a jít po oblouku (sinusoida). Hotovo v `e6d7321`: odcházející kus poskočí a zapadne stranou po oblouku jako hozený míč, druhý vyjde stejnou cestou zpět a lehce přestřelí.
- [x] **P18 · jasno a mlha.** Jasno bez mraků (dnes vypadá jako polojasno). Mlha má jednu vrstvu navíc v popředí, přes palmy a stan. Jasno, polojasno a zataženo ukazují 0, 4 a 8 mraků v `1be3ab1` (majitel 2026-11-10); řidší pás mlhy přes palmy a stan v `ff98b5f` (telefon ho nemá: stan tam není a rozpočet vrstev by přetekl).
- [ ] **P19 · počasí pod hero.** Po scrollu dolů některé prvky přetrvají (déšť, sníh, mraky). ~~Rozhodnuto: pokračují za listem s obsahem, po stole kolem něj, nikdy přes text.~~ Padá s P36: pod hero je dětský stůl a počasí zůstává v hero.
- [ ] **P20 · pomalé načítání.** Načítací stránka? **Rozhodnuto:** ne; scéna se ukáže hned, pohyb a počasí se přidají, až budou připravené.
- [ ] **P21 · list blíž k hero.** Obsah pod hero může začínat výš.
- [ ] **P22 · text pod hero** ze starého webu: „Dětský tábor Maledivy. Jsme 14 denní dětský tématický tábor pro děti ve věku 6-16 let. Našim cílem je zábavnou formou předat dětem znalosti spojené s tábořením, ať už se jedná o zálesáctví, zdravovědu, chování v přírodě a samostatnost.“ **Rozhodnuto:** opravit na „14denní“, „tematický“, „Naším cílem“, „6–16 let“.
- [ ] **P23 · obsah hlavní stránky** podle výzkumu konverze (`research/landing-konverze.md`, hotový): pořadí sekcí v § 5.1, co chybí od majitele v § 5.2.
- [x] **P24 · tmavý papír** (noční pozadí) vypadá nepřirozeně, potřebuje lepší texturu (CC0). Noční stůl je teď tmavé dřevo pod lampičkou (ADR 0012). Hotovo v `efb65cf`.
- [ ] **P41 · stan s ohněm na telefonu.** K telefonu majitel zatím moc výtek nemá, možná by tam přidal stan s ohněm (2026-11-10). Poznámka: na telefonu dnes stan není kvůli místu a rozpočtu pohyblivých vrstev (ADR 0006, nejvýš 25); oheň bliká, takže se musí vejít i do bouřky. Patří do 3C.

## Ze starého návrhu (`../maledivy/demo-frontend/app`): co se majiteli líbí

Doplněno týž den večer, po proklikání starého návrhu. Patří ke kroku 3.

- [ ] **P30 · úvodní obrazovka.** Při prvním otevření webu (i po reloadu, ne po prokliku) je menu schované a web se otevře jen se scénou a logem. Po pár vteřinách se ostatní prvky samy prolnou. **Otázka:** jak dlouho a co úvod přeruší. Přesunuto do kroku 3C: první otevření pozná jen hlavový skript a ten se v 3C stejně otevírá kvůli nastavení (P10). Majitel 2026-11-10: menu až po scrollu, oznámení s ním. Hotovo v `3e6eb2a` (lišta a oznámení vyjedou s prvními 50 px scrollu); samo prolnutí ostatních prvků po pár vteřinách zůstává otevřené.
- [x] **P31 · obloha.** Modrá textura pozadí za mořem a sluncem: sytější modrá, na které je vidět vlákno papíru. Hotovo v `206614f`: ve dne je obloha `hero-sky #9CCFE6` s dlaždicí vlákna na síle 0,9; bledý `paper-sky` zůstává lístkům s textem, noc a jaro mají své oblohy.
- [x] **P32 · palmy ve větru.** Když fouká, listy palem vlají. Hotovo v `9453f4a`: vítr už dřív zrychloval kývání listů, teď od 10 km/h roste i jejich výkyv, při 50 km/h a víc na 2,25násobek. K vidění v `lab/hero?pocasi=vitr` a v panelu Scéna (vzorek „vítr“).
- [ ] **P33 · mraky na klik.** Mraky se po kliknutí zakymácejí a rozjedou se každý jiným směrem pryč z obrazovky, palma se zatřese a shodí kokosy. Vrátit mezi nápady.
- [x] **P34 · web vyjede z vrstev** mezi pláží a mořem. Hotovo v `60fd494`. Doladěno v `3e6eb2a` (majitel 2026-11-10): přední skupina nemizí brzo, pláž odjede dolů z okna a palmy do stran jako ve starém návrhu.
- [ ] **P35 · barevné lístečky.** Obsah na lístečcích různých barev (žlutá, modrá, bílá, hnědá) přilepených páskou: silná inspirace.
- [x] **P36 · dětský stůl.** Varianta místo moře v pozadí: vyjede celá stránka a scénu zakryje. Kolem obsahu je pak dětský stůl ve školce: po stranách pohozené nůžky, propiska, pastelky, razítka s obrázky. U sekce o jídle (třeba na stránce Pro rodiče) ešus a příbor. **Rozhodnuto:** dětský stůl. Stránka vyjede celá a scénu zakryje, počasí zůstává v hero (P19 tím padá). Hotovo v plánu 3A: stůl a lampička `efb65cf`, vyjetí `60fd494`, předměty `57624de` a jejich rozpis po stránkách.
- [ ] **P39 · velký list místo stolu.** Majitel 2026-11-10: stůl nebude, místo něj jeden velký kus papíru. Inspirovat se starým návrhem: celkem hezká textura papíru, textury a vzhled lepíků (pásky). Nemusí to být kopie 1 : 1, inovace vítaná. Nahrazuje stůl z P36 (ADR 0012 a 0013 nahradí nový ADR). Prototyp `lab/velky-list`: list přes celou šířku, tečkovaná textura recyklovaného papíru vyrobená podle starého návrhu, lístečky v sytých barvách a pásky z barevného papíru. **Otázka:** odkud jsou textury starého návrhu (`../maledivy/demo-frontend/app/public/images/paper-elements/`); bez známého původu se nepoužívají. **Stůl odešel** v `feff806` (ADR 0016): stránka je jeden krémový list s generovanou tečkovanou texturou, nad scénou vyjede s natrženým okrajem. Lístečky a pásky přijdou s krokem 3B.
- [ ] **P40 · dopis s adresou.** Adresa pro dopisy jako skutečná obálka s napsanou adresou a poštovní známkou (majitel 2026-11-10). Po najetí myší se obálka posune níž, aby udělala místo, otevře se chlopeň a pohybem nahoru z ní vyjedou věci, které se dětem posílají: fotka rodičů z dovolené (instax s vektorovou kresbou, nikdy skutečná fotka), pohled, dopis, sladkosti. Majitel neví, jestli má obálka ukázat věci, nebo text, co dětem psát; spíš stačí, že věci vyjedou. Vektory se nepředrenderují: stránka se tak načte rychleji. Prototyp v `lab/velky-list`: na telefonu a z klávesnice obálku otevře srdíčko na chlopni. Skutečná adresa chybí (`docs/obsah-chybi.md`).

## Krok 4: stránka ročníku

- [ ] **P25 · sekce Tábor 2027** zatím neřešit.

## Nástěnka a obraz v O nás (vlastní krok po kroku 3)

- [ ] **P26 · aktuality.** Světlý papír v pozadí nic moc, chybí grafika. Nápad: jako zeď sociální sítě. Článků je málo, vyhledávání zatím ne. **Rozhodnuto:** táborová nástěnka (kartonová nebo korková deska, články jako přišpendlené lístky, fotogalerie jako hromádka instaxů, akce jako plakátek), různé velikosti, nejnovější nahoře, filtr podle druhu jako štítky; na mobilu jeden sloupec. Vlastní krok po kroku 3, před fotogalerií, spolu s P27.
- [ ] **P27 · obraz v O nás.** Velká společná fotka z tábora jako obraz, jako letos na stanech: špendlík, přes něj provázek, na něm kartonový podklad se svislou fotkou A4 a navrchu kartonový rám, každý rám jiné barvy a tvaru. Fotku vybere majitel.

## Backlog (po 1.0)

- [ ] **P28 · svátky.** Tematické Vánoce, Velikonoce a co se hodí. Majitel 2026-11-10 přidal Halloween a významné české svátky: třeba česká vlajka zapíchnutá v písku na pláži, a tak dále.
- [ ] **P37 · svátky a narozeniny vedoucích.** Když má vedoucí svátek nebo narozeniny, stojí dole na pláži malinký malíř a kreslí jeho podobiznu. K tomu text „Dnes má svátek …“ nebo „Dnes slaví narozeniny …“. Vedení tábora o tom dostane upozornění na e-mail Maledivy, ať nikdo nezapomene popřát. **Otázka:** jak to provést. Majitel si není jistý, jestli patří na pláž v hero, nebo jinam, kam se vejde i text. Poznámky:
  - Svátek je veřejný kalendář.
  - Datum narozenin vedoucího je osobní údaj. Na web smí jen s jeho souhlasem a bez roku narození.
  - Upozornění e-mailem potřebuje server, takže přijde nejdřív s verzí 0.2.
  - Podobizna je kresba, ne fotka; kdo ji nakreslí, je otevřené.
- [ ] **P38 · apríl.** Na 1. dubna vtipný formulář pro zadání telefonního čísla, třeba posuvník (majitel 2026-11-10). Poznámky:
  - Formulář přihlášky přijde až ve verzi 0.2.
  - Vtip nesmí nikomu zabránit číslo opravdu zadat: hned vedle zůstane obyčejné pole, nebo vtip půjde jedním klepnutím vypnout. Ovládání z klávesnice a čtečky obrazovky musí fungovat i ten den.
- [ ] **P29 · hero mimo web.** Tapeta, stažitelná aplikace pro Mac a Windows, pohyblivé pozadí pro iPhone a Android, video. Statické tapety mohou přijít dřív v Ke stažení (P4).
