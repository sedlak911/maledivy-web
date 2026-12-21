# Konkurence: nejsilnější české (a slovenské) táborové weby

> Snímky, na které text odkazuje, zůstaly v dočasné složce a v repozitáři nejsou.

Průzkum 21. 12. 2026. Navazuje na `research/inspiration-czech-camps.md` a `research/landing-konverze.md`, jejich obsah neopakuje.

Snímky jsou v `konkurence/` (dále `K/`). Jména: `<web>_<desktop|mobile>_<first|full>.jpg`, `-raw` je první obrazovka s cookie lištou. Desktop 1440×900, telefon 390×844 (emulace iPhone v Chromiu).

**Jak číst čísla:** jeden běh na každý web, rychlá linka, bez škrcení, Chromium. kB = přenesená data do 3,5 s po `load` (v závorce po proscrollování). LCP je orientační, neslouží jako srovnání s reálným telefonem. Lighthouse jsem nepouštěl.

## 1. Žebříček

| # | Web | Proč |
|---|---|---|
| 1 | [bilaskala.cz](https://www.bilaskala.cz/) (nový) | Nejúplnější web jednoho tábora: cena, volná místa, vlastní přihláška, stránka pro rodiče, první tábor, recenze se známkou, lidé. |
| 2 | [astronomnatabore.cz](https://astronomnatabore.cz/) (nový) | Malý spolkový tábor s nejlepším deníkem po dnech a odškrtávacím seznamem věcí; rychlý a čistý. |
| 3 | [nenatabory.cz](https://nenatabory.cz/) (nový) | Konečná cena, splátky, storno po dnech, dlouhé FAQ, pět nástupních míst; ručně malovaná grafika. |
| 4 | [ckslniecko.sk](https://www.ckslniecko.sk/) (SK) | Nejvyzrálejší komerční web: konzistentní ilustrovaná značka, tým s fotkami, 4,8/5 z 513 recenzí Google. |
| 5 | [ltcamp.cz](https://www.ltcamp.cz/) (nový) | Nejlépe poskládaná stránka ročníku: karta faktů, příběh, den na táboře po hodinách, mapa, FAQ. |
| 6 | [wachumba.eu](https://www.wachumba.eu/) (SK) | Stav „Vypredané / Sledovať dostupnosť“, hodnocení u turnusů, splátky; cenou je 30 MB. |
| 7 | [tabory.cz](https://www.tabory.cz/) | Vyhledávač turnusů s volnými místy, klientský účet, rozsáhlé zázemí; působí jako e-shop. |
| 8 | [resortbrezova.cz](https://www.resortbrezova.cz/) | Nejsilnější vlastní výtvarný svět (siluety hradu), rezervace a svozy; informace rozházené. |

Stojí za zmínku: [smaragd.us](https://www.smaragd.us/) (nejlepší karty vedoucích), [kazimirka.cz](https://www.kazimirka.cz/) (obsah ano, mobil ne), [taboroslavany.cz](https://www.taboroslavany.cz/) (tematická grafika ročníku).

## 2. Weby podrobně

### 2.1 Bílá skála: hlavní laťka
- **URL:** <https://www.bilaskala.cz/>, [pro rodiče](https://www.bilaskala.cz/pro-rodice), [přihláška](https://www.bilaskala.cz/prihlaska), [první tábor](https://www.bilaskala.cz/prvni-tabor), [jak vybrat tábor](https://www.bilaskala.cz/pro-rodice/jak-vybrat-dobry-tabor)
- **Dobré:**
  - Na první obrazovce je místo, rok, „14 dní od 6 800 Kč“, termín slevy a tlačítko Přihláška (`K/bilaskala_desktop_first.jpg`).
  - Známky Google 4,7 a Firmy.cz 4,6, citace se zdrojem a jménem, fotka dětského dopisu (`K/bilaskala_desktop_recenze.jpg`).
  - Stránka pro rodiče je rozdělená podle času: než přihlásíte, po přihlášce, co sbalit, den příjezdu, během tábora, dotazy (`K/bilaskala_pro-rodice_mobile.jpg`).
  - Přihláška v pěti krocích, bez účtu, s volnými místy u každého běhu a shrnutím (`K/bilaskala_prihlaska_mobile.jpg`).
  - Zdravotník s uvedenou profesí, telefon pro den příjezdu, adresa na pohledy, mapa až po kliknutí.
  - Obsah pro nováčky a poradce „jak vybrat tábor“, to jsem jinde neviděl.
  - Cena říká i to, co nezahrnuje (pojištění, doprava, kapesné).
- **Slabé:**
  - Domovská stránka je extrémně dlouhá: 22 815 px na telefonu (`K/bilaskala_desktop_full.jpg`).
  - Míchají se cíle (školy, svatby, pobyt pro dospělé v menu a v přihlášce).
  - Vizuál je průměrný: video pod šedým závojem, kondenzované písmo ve velkých blocích, staré ikonky sítí.
  - Přihláška má 53 polí v DOM a chce rodné číslo.
  - Storno jen v PDF obchodních podmínek. Deník během tábora je na sítích.
- **Měření:** desktop 874 kB (6 469), LCP 0,8 s. Telefon 2 316 kB (3 880).

### 2.2 Astronom na táboře (Uhřínov)
- **URL:** <https://astronomnatabore.cz/>, [před táborem](https://astronomnatabore.cz/pred-taborem/), [deník](https://astronomnatabore.cz/denik/2026/16/), [dokumenty](https://astronomnatabore.cz/dokumenty/)
- **Dobré:**
  - Menu přesně podle potřeb: Tábor, Před táborem, Deník, Dokumenty, Kontakty (`K/astronom_mobile_first.jpg`).
  - Deník: text ke každému dni, předchozí a další den, bodování oddílů, tlačítko „Fotky z tohoto dne“ (`K/astronom_denik_mobile.jpg`).
  - Seznam věcí s 32 zaškrtávacími položkami, stav si pamatuje prohlížeč. Nejvyšší výška kufru pod postel s fotkami stanu (`K/astronom_pred-taborem_mobile.jpg`).
  - E-maily dětem se tisknou a předávají; jmenovitě vedoucí, zdravotník a organizátor s telefony.
  - Přepínač světlého a tmavého vzhledu.
- **Slabé:**
  - Cenu tábora jsem na prošlých stránkách nenašel. Přihlašování začne 15. 1. 2027.
  - Žádné recenze, fotky lidí s jmény ani storno.
  - Design je čistý, ale bez výrazného charakteru.
  - Dokumenty jsou nadepsané rokem 2026; web odkazuje i na seznam přihlášených (obsah jsem záměrně nezkoumal).
- **Měření:** desktop 808 kB, LCP 0,6 s. Telefon 1 559 kB, LCP 0,3 s.

### 2.3 Duha NeNa
- **URL:** <https://nenatabory.cz/>, [turnus](https://nenatabory.cz/letni-tabor/nena-camp), [podmínky](https://nenatabory.cz/smluvni-podminky), [přihlášky](https://prihlaska.nenatabory.cz/)
- **Dobré:**
  - Malovaný oheň s maskami, teplé barvy, jasný postoj („respekt, nátlak a tresty ne“) (`K/nena_desktop_full.jpg`).
  - Konečná cena s výčtem, úrazové pojištění v ceně, záloha 3 000 Kč a splátky, storno v procentech podle dnů.
  - FAQ rozdělené na přihlášku, před, během a po táboře.
  - Na turnusu hlavní vedoucí s telefonem, cena do 31. 12., společná doprava z pěti míst (`K/nena_turnus_mobile.jpg`).
  - V patičce výslovně: fotky a texty nevytvořila AI.
- **Slabé:** slabé logo a chudá hlavička; vedoucí bez fotky; volná místa ani recenze jsem nenašel; přihlášky jsou na zvláštní adrese jako holá tabulka i s akcemi pro dospělé (`K/nena_prihlaska_mobile.jpg`).
- **Měření:** desktop 2 365 kB, telefon 1 939 kB, LCP 0,24 s.

### 2.4 CK Slniečko (Slovensko)
- **URL:** <https://www.ckslniecko.sk/>, [tábory](https://www.ckslniecko.sk/sk/detske-tabory), [FAQ](https://www.ckslniecko.sk/sk/faq-detske-tabory), [recenze](https://www.ckslniecko.sk/sk/recenzie-letne-tabory)
- **Dobré:** jednotná kreslená sluníčka a paleta; hvězdičky a počet recenzí; tým s fotkami; „Vypredané“; rekreační poukaz a splátky; video; FAQ s dietami; na telefonu velké srozumitelné tlačítko (`K/slniecko_desktop_full.jpg`, `K/slniecko_mobile_first.jpg`).
- **Slabé:** míchá tábory, školy v přírodě, lyžování a dovolené; hero bez fotky dětí; dlouhá cookie lišta a chat.
- **Měření:** desktop 2 118 kB (3 268), LCP 1,3 s. Telefon 1 628 kB.

### 2.5 LT Camp „Na Západ“
- **URL:** <https://www.ltcamp.cz/>, [tábor 2027](https://www.ltcamp.cz/tabor/)
- **Dobré:** noční obloha s týpí jako téma ročníku; odpočet; karta termín / cena / místo / ubytování; přidání do kalendáře; příběh; den po hodinách; tlačítka Google, Mapy.cz, Waze; tři kroky k přihlášce; FAQ; archiv témat (`K/ltcamp_desktop_full.jpg`, `K/ltcamp_tabor_mobile.jpg`).
- **Slabé:** na webu skoro žádné fotky ani lidé; přihlášky „brzy otevřeme“; tmavý šablonový vzhled; odpočet se sekundami místo stavu míst.
- **Měření:** 294 kB desktop, 245 kB telefon. Nejlehčí ze všech otevřených.

### 2.6 Wachumba (Slovensko)
- **URL:** <https://www.wachumba.eu/>, [časté otázky](https://www.wachumba.eu/caste-otazky/)
- **Dobré:** živá barevná identita; vypredané turnusy a hlídání dostupnosti; hodnocení (96 %, 4,8) a citace; splátky od 50 €, rekreační příspěvek; FAQ se storny, fotkami během tábora a denním režimem; smlouva, pojištění a zdravotní prohlášení ke stažení.
- **Slabé:** přeplácaná první obrazovka s poukazy, lupiči pozornosti (procenta, chat, lišta slev) (`K/wachumba_desktop_full.jpg`, `K/wachumba_mobile_first.jpg`).
- **Měření:** **30 MB a 383–396 požadavků**, LCP 1,8–2,1 s i na rychlé lince.

### 2.7 tabory.cz (CK Topinka)
Obsah je popsán ve starším souboru, tady jen vzhled a změny. Vyhledávač „tábory s volnými místy“ hned nahoře, sleva 1 000 Kč do 24. 12. (`K/taborycz_desktop_first.jpg`). Má účet, FAQ, recenze s daty, stránku hlavních vedoucích, pokyny k odjezdu, podcast a blog se změnami pro 2027. Slabé: e-shopový dojem, konkrétní tábor se v nabídce ztrácí. Měření: 2,1 MB (6,6 po proscrollování), LCP 0,4–0,8 s.

### 2.8 Resort Březová
- **Dobré:** vlastní ilustrovaný svět; výzva „rezervace 2027 spuštěny“; [FAQ a dokumenty](https://www.resortbrezova.cz/tabory/dalsi-informace) (nástupní list, lékařské potvrzení, plná moc); [autobusové svozy](https://www.resortbrezova.cz/tabory/autobusove-svozy) s rezervací (`K/brezova_desktop_full.jpg`, `K/brezova_mobile_first.jpg`).
- **Slabé:** domovská stránka mluví ke školám, firmám i rodinám; termín a cena na první obrazovce chybí; text na tmavém pozadí je drobný.
- **Měření:** desktop 5,7 MB, telefon 3,8 MB, 84–99 požadavků.

### 2.9 Další otevřené (stručně)

| Web | Dobré | Slabé | Snímek |
|---|---|---|---|
| [smaragd.us](https://www.smaragd.us/) | velké karty vedoucích s fotkou, funkcemi a textem, silný hero | 21. 12. 2026 stále „LÉTO 2026“; 6,3 MB; LCP 4,6 s na desktopu | `K/smaragd_desktop_full.jpg` |
| [kazimirka.cz](https://www.kazimirka.cz/) | dokumenty, vedoucí, reference, táborová pošta | na telefonu starý doplňkový motiv: jen seznam čtyř článků a „Load More“ | `K/kazimirka_mobile_first.jpg` |
| [taboroslavany.cz](https://www.taboroslavany.cz/) | silná grafika ročníku (Zrádci) | 7,2 MB, LCP 7,8 s (desktop, jeden běh); přihláška telefonem | `K/oslavany_desktop_full.jpg` |
| [tabortalentov.sk](https://tabortalentov.sk/) | rok 2027 s pirátským tématem, animátoři, recenze | **32 MB**, LCP 3 s; koláž bez hierarchie | `K/talentov_desktop_first.jpg` |
| [ckboomerang.sk](https://ckboomerang.sk/) | Zavolat a Přihláška vždy v hlavičce | vánoční poukaz přebíjí obsah | `K/boomerang_mobile_first.jpg` |
| [letni-tabory.cz](https://www.letni-tabory.cz/) | ceny, 14denní turnusy, telefon non-stop | vizuál z minulé éry, 5 MB | `K/letnitabory_desktop_first.jpg` |
| [letnianglictina.cz](https://www.letnianglictina.cz/) | jasné lokality a termíny | 9 MB; na telefonu se texty hero překrývají s bannerem | `K/descartes_mobile_first.jpg` |
| [ckrobinson.cz](https://www.ckrobinson.cz/) | „Tábor ON-LINE“ s přihlášením pro rodiče | není responzivní (šířka 990 px na 390) | `K/robinson_mobile_first.jpg` |
| [tabory-lipno.cz](https://www.tabory-lipno.cz/) | přihlášení, táborová pošta, dotazník | 11 MB, velmi zastaralé | `K/lipno_desktop_first.jpg` |
| [sindibad.cz](https://www.sindibad.cz/) | volná místa, velká nabídka | zastaralý portálový vzhled; telefonní emulaci server odmítl | `K/sindibad_desktop_first.jpg` |
| [taboriste.cz](https://www.taboriste.cz/) | koně, hodnocení rodičů | obecný e-shop šablonového typu, lišta a chat | `K/taboriste_mobile_first.jpg` |
| [asterionldt.cz](https://www.asterionldt.cz/) | skutečná skupinová fotka | jen rozcestník | `K/asterion_desktop_first.jpg` |
| [ferdak.cz](https://ferdak.cz/tabory) | popis zázemí | zeď textu, 8,4 MB | `K/ferdak_mobile_first.jpg` |
| [volnocasovkysport.cz](https://www.volnocasovkysport.cz/letni-detske-tabory/) | deník ke každému turnusu (dle webu), max. 26 dětí | zeď textu, 27 000 px na telefonu | `K/volnocasovky_mobile_first.jpg` |
| [taborkokos.cz](https://www.taborkokos.cz/) | termín a cena pod hero | telefonní emulaci server odmítl (455) | `K/kokos_desktop_first.jpg` |

## 3. Matice funkcí

✔ viděno, ◐ částečně, ? neověřeno, – na prošlých stránkách nenalezeno (neznamená, že neexistuje). Procházel jsem domovskou stránku a nejvýš 22 podstránek.

| Funkce | Bílá skála | Astronom | NeNa | Slniečko | LT Camp | Wachumba | tabory.cz | Březová |
|---|---|---|---|---|---|---|---|---|
| Termín a cena brzy vidět | ✔ | ◐ bez ceny | ✔ | ✔ | ✔ | ✔ | ✔ | ◐ |
| Stav míst u turnusu | ✔ | – | – | ✔ | – | ✔ | ✔ | ✔ |
| Online přihláška | ✔ vlastní | – od 15. 1. | ✔ | ✔ | – brzy | ✔ | ✔ | ✔ |
| Seznam věcí | ✔ | ✔ odškrtávací | ◐ posílá se | – | ✔ | ✔ FAQ | ◐ | ✔ PDF |
| Denní program | ✔ | ◐ deník | – | – | ✔ po hodinách | ◐ otázka ve FAQ | – | – |
| Lidé s fotkou | ✔ | – | – | ✔ | – | ? | ? | ? |
| Zdravotník zmíněn | ✔ s profesí | ✔ jménem | ✔ | ✔ | – | ✔ | ✔ | ✔ |
| Recenze / hodnocení | ✔ se známkou | – | – | ✔ 513 Google | – | ✔ | ✔ | – |
| Fotky / video | ✔ / ✔ | ✔ / – | ✔ / – | ✔ / ✔ | ◐ / – | ✔ / ✔ | ✔ / ✔ | ✔ / ✔ |
| Mapa / doprava | ✔ | ✔ | ✔ 5 míst | ◐ jen doprava | ✔ 3 navigace | ✔ | ✔ | ✔ svozy |
| FAQ | ✔ | – | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| Storno | ◐ PDF | – | ✔ na stránce | ◐ PDF | ◐ PDF podmínky | ✔ FAQ | ◐ | ◐ |
| Účet rodiče | – | – | – | – | – | – | ✔ | – |
| Zprávy během tábora | ◐ sítě | ✔ deník na webu | ◐ FAQ o fotkách | – | – | ◐ fotky | ◐ sítě | ◐ sítě |
| Pošta dětem | ✔ adresa | ✔ e-mail i dopis | – | – | – | – | ✔ (starší průzkum) | – |
| Splátky / faktura zaměstnavateli | ✔ | – | ✔ | ✔ | – | ✔ | ◐ | ✔ faktura |
| Mobil | dobrý, dlouhý | velmi dobrý | dobrý | dobrý | velmi dobrý | přeplněný | dobrý | dobrý |

Sloupec „Mobil“ je můj úsudek ze snímků. Stav během turnusu nešlo v prosinci ověřit u žádného webu.

## 4. Co z toho plyne

### 4.1 Minimum: mají alespoň dva silné weby a rodič to bude čekat
1. Termín, konečná cena, věk a místo na první nebo druhé obrazovce; co v ceně je a co není.
2. Stav míst u turnusu.
3. Online přihláška bez účtu, s potvrzením a jasným „co teď“.
4. Stránka pro rodiče řazená podle času (před přihláškou, po ní, balení, příjezd, během tábora).
5. Seznam věcí na webu, ne jen v PDF.
6. Den na táboře po hodinách.
7. Lidé: fotka, jméno, role; zdravotník výslovně.
8. Recenze se zdrojem a známky mimo vlastní web (Google, Firmy.cz).
9. Fotky z minulých let po dnech nebo ročnících.
10. Mapa a doprava s navigací jedním klepnutím (mapa až po kliknutí).
11. FAQ včetně mobilů, diet, nováčků, stýskání a návštěv.
12. Storno a platby: lhůty, splátky, faktura pro zaměstnavatele, potvrzení pro pojišťovnu, pojištění.
13. Adresa pro dopisy a způsob, jak se spojit s dítětem.
14. Dokumenty ke stažení (posudek, bezinfekčnost).

### 4.2 Co nikdo z prošlých nedělá dobře (tady může malý tábor vyhrát)
1. **Design i obsah zároveň.** Nejúplnější weby vypadají průměrně, nejhezčí (LT Camp, Březová, Oslavany) mají díry v obsahu nebo v rychlosti. Ručně dělanou identitu napříč celým webem z otevřených nemá žádný; nejblíž je Slniečko a malby NeNa.
2. **Příběh ročníku, který baví dítě.** Většinou odstavec textu a plakát. Nikde jsem neviděl odhalování, interaktivní mapu ani obsah psaný pro dítě vedle obsahu pro rodiče.
3. **„Během tábora“ jako režim webu.** Deník na vlastním webu má z užšího výběru jen Astronom. Deník + fotky dne + „kdo je k zastižení“ + pošta na jednom místě jsem nenašel.
4. **Lidé úplně:** hlavní vedoucí a zdravotník s fotkou, jménem, kvalifikací a telefonem vedle sebe, nejlépe s poměrem dospělých k dětem. Nikde v tomto složení.
5. **Pravdivé číslo volných míst** (všude jen ano/ne) a datum poslední aktualizace.
6. **Podmínky lidskou řečí na stránce.** Storno je většinou v PDF.
7. **Krátká přihláška** s vysvětlením, proč se který údaj sbírá. Lídr má 53 polí.
8. **Rychlost s bohatým vizuálem.** Výrazné weby mají 6–32 MB, lehké jsou vizuálně chudé.
9. **Soustředění na jeden tábor.** Silné weby prodávají zároveň školy, firmy, svatby, lyže.
10. **Aktuálnost.** Staré roky (Smaragd, dokumenty Astronoma 2026) a rozbitý mobil (Kazimírka, Robinson).

### 4.3 Laťka k překonání
- Úplnost: Bílá skála. Během tábora a balení: Astronom. Podmínky a FAQ: NeNa. Důkaz důvěry: Slniečko a Bílá skála. Karta ročníku a den: LT Camp.
- Rychlost: domovská stránka kolem 1 MB na telefonu je lepší než všechny silné weby kromě LT Camp (245 kB, ale téměř bez obrázků).
- Bez skutečných fotek, lidí, recenzí a konečné ceny nelze Bílou skálu ani NeNa překonat samotným designem. To musí dodat majitel.
- Pirátské téma pro 2027 používá i jiný tábor (tabortalentov.sk, „Po stopách pirátov“). Starší průzkum žádné nenašel; odlišit se musí provedení.
- Slabá místa konkurence jsou teď v prosinci: slevy končí 24. 12. až 10. 1. a několik táborů má přihlášky 2027 otevřené.

## 5. Meze průzkumu
- Ocenění: hledáním jsem nenašel žádný český web tábora oceněný v WebTop100, Křišťálové lupě, Awwwards ani CSSDA. Archivy soutěží jsem přímo neprocházel. Referenci webdesignového studia na táborový web jsem nenašel.
- „Objektivně nejlepší“ nelze z tohoto průzkumu doložit: trh má stovky táborů a skautské, pionýrské a jiné oddílové weby jsem prošel jen přes vyhledávání.
- Neotevřelo se: topinka.cz (timeout), vybertabor.cz (HTTP 503). Telefonní emulaci odmítly sindibad.cz a taborkokos.cz (HTTP 455).
- Přihlášky jsem neodesílal, účty nezakládal; obsah za přihlášením neznám. Podmínky v PDF jsem nečetl.
- Cookie lišty jsem zavíral odmítnutím nebo, když nešlo, přijetím. Blokované vložené prvky se mohly na snímcích zobrazit prázdné. Celostránkové snímky velmi dlouhých stránek na telefonu se u některých webů nepodařilo vyrobit (Bílá skála, Lipno, Talentov, Volnočasovky).
- Přístupnost, čtečky a kontrast jsem neměřil.
- Vizuální hodnocení a pořadí jsou můj úsudek ze snímků, ne test s rodiči.
