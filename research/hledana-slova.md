# Hledaná slova: co rodiče píšou do Googlu a Seznamu a co z toho může web vyhrát

Podklad pro `<title>`, meta popisy, nadpisy a text stránek. Datum průzkumu: **2026-11-13**. Všechny odkazy a odpovědi našeptávače jsou z tohoto dne.

## Shrnutí

- **Čísla o objemu hledání nemám žádná.** Google Ads (Plánovač klíčových slov) a Sklik jsou za přihlášením, Google Trends vrátil z mého prostředí chybu 429 (příliš mnoho požadavků), Seznam nemá veřejně dokumentovaný našeptávač, který by šel zavolat. „Lidé se také ptají“ jsem neviděl, protože nemám přístup k výsledkům vyhledávání. Co mám, je **pořadí a výskyt v našeptávači Google** (autocomplete). To říká, že se fráze hledá dost často na to, aby se nabízela, ne kolikrát. Rozdíl mezi „je v našeptávači“ a „není“ je jediný signál, který tu používám.
- **Obecné fráze („letní tábor“, „dětský tábor“) nemá cenu dobývat.** Našeptávač u nich vrací jména konkrétních táborů (Jitřenka, Biskupice, Eldorádo, Nežárka…): lidé hledají tábor podle jména a velké weby (tabory.cz, Pionýr, Kazimírka, cesketabory.cz) mají léta historie. Nový web malého spolku na ně neprorazí.
- **Co má smysl:** (1) fráze s rokem a věkem („letní tábor 2027“, „tábor pro děti od 6 let“), (2) místní fráze (Borač, Doubravník, Tišnov, Brno), (3) praktické fráze rodiče, který už vybral („přihláška na tábor“, „posudek o zdravotní způsobilosti tábor“, „co sbalit na tábor“, „kolik stojí tábor“), (4) jméno značky „MaléDivy“. U praktických frází soutěží hlavně weby táborů a lékařské weby; naše stránky ke stažení a pro rodiče mají šanci jen u vlastního jména.
- **Tři nejdůležitější změny** jsou na konci (§ 6).
- **Chybějící fakta** pro popisy (termín 2027, cena 2027, nástup 2027, stav přihlášek) jsou v § 5.2 a v textech jsou jako `[...]`. Cena 5 000 Kč je jen z roku 2026 (`events/tabor-2027.json`: `cena.rok = 2026`), proto v titulcích není.

## 1. Co jsem zjistil o tom, co se hledá

Metoda: veřejný našeptávač Google (`suggestqueries.google.com`, jazyk cs, země CZ) na 50 dotazů, 1 s mezi dotazy; stránky konkurence přes `curl` s obecným User-Agentem (jen HTML hlavičky). Vlastní starý web `dt-maledivy.cz` jsem načetl jednou. Nic jsem nestahoval ani neodesílal.

Pozor na čtení: našeptávač je osobní a lokální, pořadí se mění. Prázdný výsledek neznamená nulové hledání, znamená málo hledání nebo nové téma. Vše níže označené **[N]** je můj úsudek, ne měření.

### 1.1 Obecné fráze

Zdroj všech řádků: Google autocomplete, 2026-11-13 (`https://suggestqueries.google.com/complete/search?client=firefox&hl=cs&gl=cz&q=…`).

| Dotaz | Co našeptávač nabídl | Čtení |
|---|---|---|
| `letní tábor` | letní tábor konečných, brumov, jitřenka, **letní tábory 2026**, **letní tábory 2027**, pro dospělé, hryzely, praskolesy, biskupice | Jména táborů a míst převažují. Rok 2027 už se nabízí. |
| `dětský tábor` | biskupice, nežárka, eldorádo, havránek, nový řadov, pražanka, jitřenka bučovice, moravec, jetřichovice | Samá jména. Hledá se podle značky. |
| `letní tábor 2027` | jen sama fráze | Rok se hledá, ale bez dalšího upřesnění. |
| `dětský tábor 2027` | `detsky tabor 2027` | Totéž bez diakritiky: část lidí píše bez diakritiky. |
| `tábor pro děti 2027` | nic | Slabší než „letní tábor 2027“ a „dětský tábor 2027“. |
| `letní tábor pro děti` | od 4 let, s autismem, s postižením, 2026, od 5 let, s adhd, vojenský, **kolik stojí letní tábor pro děti** | Věk a cena jsou nejčastější upřesnění. |

### 1.2 Místní fráze

| Dotaz | Našeptávač | Čtení |
|---|---|---|
| `tábor borač` | jen sama fráze | Obec má 349 obyvatel ([cs.wikipedia](https://cs.wikipedia.org/wiki/Borač), 2026-11-13). Skoro nikdo nehledá, ale je to **fráze bez konkurence**. Hledá ji hlavně ten, kdo už zná tábor nebo hledá adresu. |
| `tábor doubravník` | tábor doubravník, fotbalový tábor doubravník | Existuje jedna konkurenční fráze (fotbalový tábor). Hledá se víc než Borač. |
| `tábor tišnov` | příměstský tábor tišnov, farní tábor tišnov, příměstský tábor tišnov 2026, tábor heroltice u tišnova | Tišnov je nejbližší město (Borač je asi 7 km severozápadně od Tišnova, [cs.wikipedia](https://cs.wikipedia.org/wiki/Borač)). Nabízí se hlavně **příměstský** tábor, tedy jiná služba. |
| `tábor blansko` | tábor blansko, příměstský tábor blansko (2026) | Blansko není v obsahu webu zmíněno, jen jako okolí. Neposílat tam titulky bez důvodu. |
| `dětský tábor brno` | `detsky tabor brno` | Slabé a bez diakritiky. Brno je spádová oblast (sraz v Králově Poli), ale tábor v Brně není. |
| `letní tábor brno` | letni tabor brno, letní příměstský tábor brno | Brno = příměstské tábory. Pobytový tábor tu nesoutěží o pozici, jen o pozornost. |
| `příměstský tábor brno` | od 3/4/5 let, Líšeň, Bystrc, Lužánky, Slatina, venkov | Velká a konkurenční tematika, **mimo naši nabídku**. Nepoužívat „příměstský“, jinak se přitáhnou špatní návštěvníci. |
| `tábor vysočina` | 3 turnus, 2 turnus, fotky, tři studně, recenze, rybník, příměstský, dětský, rybářský | Vysočina je silná značka. Borač leží v Jihomoravském kraji (okres Brno-venkov), na hranici s Vysočinou: „Vysočina“ v textu jen jako popis krajiny, nikdy jako tvrzení o kraji. |
| `tábor jihomoravský kraj` | jen sama fráze | Slabé. |
| `tábor u brna` | slavkov u brna, újezd u brna, příměstský… | Jména obcí. Vzorec „tábor u Brna“ funguje s názvem obce. |

Fakt o poloze: Borač je samostatná obec v okrese Brno-venkov, Jihomoravský kraj, má PSČ Doubravníka (592 61) ([cs.wikipedia](https://cs.wikipedia.org/wiki/Borač), 2026-11-13). Obsah webu říká jen „Borač u Doubravníku“. Vzdálenost od Brna Wikipedie neuvádí a nepoužívám ji.

### 1.3 Fráze podle věku

| Dotaz | Našeptávač | Čtení |
|---|---|---|
| `tábor pro děti` | od 3 let, od 5 let, s adhd, od 7 let, s poruchou chování, od 4 let, s rodiči, **od 6 let** | Věk je nejsilnější upřesnění. Naše hranice 6–16 se kryje s „od 6 let“. |
| `tábor pro děti od 6 let` | jen sama fráze | Nabízí se. Je to naše spodní hranice. |
| `tábor pro děti 6 let`, `tábor pro děti 10 let` | jen verze bez diakritiky | Slabé. |
| `tábor pro 6leté děti` | nic | Nehledá se. |
| `tábor pro teenagery` | tábor pro teenagery, letní tábor pro teenagery, příměstský…, anglický… | Je tu poptávka. Náš horní věk 16 je lákadlo, ale tábor má mladší i starší děti pohromadě: o tom je třeba mluvit poctivě. |

### 1.4 Fráze podle typu tábora

| Dotaz | Našeptávač | Čtení |
|---|---|---|
| `stanový tábor` | stanový tábor kamenná, dedinky, doloplazy, letní stanový tábor mladecko, kamenná, manětín, … | Jména míst: hledá se podle tábořiště. |
| `tábor ve stanech` | nic | Nenabízí se. Použít, ale ne jako hlavní frázi. |
| `celotáborová hra` | jumanji, survivor, harry potter, pdf, detektivové, kdo přežije, indiáni, cesta kolem světa | Hledají hlavně **vedoucí** (pdf, scénáře), ne rodiče. Rodič píše „tábor s příběhem“. |
| `tábor bez mobilů` | `tabor bez mobilu` | Hledá se málo. Je to ale naše vlastní odlišení („Bez telefonů“ v `landing.json`). |
| `tábor 14 dní` | tábor 14 dní, 14 dni cena, počasí tábor 14 dní, letní tábor 14 dní, tábor na 14 dní | Délka se hledá, často s cenou. Náš tábor má 14 dní. |
| `dvoutýdenní tábor` | nic | Nehledá se. |

### 1.5 Praktické fráze

| Dotaz | Našeptávač | Čtení |
|---|---|---|
| `přihláška na tábor` | vzor, skaut, příměstský, letní tábor, dětský tábor | Dost častá, ale hledají ji i **vedoucí**, kteří chtějí vzor. |
| `co sbalit na tábor` | co sbalit dítěti na tábor, co zabalit dětem na tábor, co si sbalit na skautský tábor | Silná, ale soutěží lékárny (Dr. Max má článek [Co zabalit na letní dětský tábor?](https://www.drmax.cz/clanky/co-zabalit-na-letni-detsky-tabor), objevil se při vyhledání 2026-11-13) a skauti. |
| `tábor co s sebou` | co s sebou na táboře, na skautský tábor, na příměstský tábor | Stejně. |
| `posudek o zdravotní způsobilosti tábor` | …na tábor, lékařský posudek…, dítěte tábor, příměstský tábor…, **jak dlouho platí posudek** | Častá, pro nás cenná: rodič to hledá po přihlášce. Soutěží MZČR, lékaři a KHS. Vlastní stránka by odpovídala jen na „kde stáhnu náš formulář a co k němu“. |
| `kolik stojí tábor` | kolik stojí tábor pro děti, na týden, 4camps… | Stejný záměr jako „cena“. Naše cena (5 000 Kč v roce 2026) je výrazně pod cenami konkurence z `research/inspiration-czech-camps.md` (6 290 až 9 850 Kč), což je argument do textu, **až** bude cena 2027 potvrzená. |
| `cena letního tábora` | jen sama fráze | Slabé. |
| `tábor termín` | — (neověřeno) | Neověřeno. |

## 2. Co dávají do titulků konkurenční weby

Zdroj: HTML hlavičky stránek načtené 2026-11-13. Seznam z `research/inspiration-czech-camps.md`.

| Web | `<title>` | Poznámka |
|---|---|---|
| [tabory.cz](https://www.tabory.cz/) | Dětské tábory 2027 - TABORY.CZ | Rok v titulku i H1. Popis: „…Pořádáme je již 36 let.“ |
| [kazimirka.cz](https://www.kazimirka.cz/) | Kazimírka - letní tábory, zimní tábory, tábory pro rodiny | Značka + typy, bez roku. |
| [tabor-sopka.cz](https://www.tabor-sopka.cz/) | České letní tábory OKO - Sestav si svůj vlastní program | Titul neodpovídá názvu webu. |
| [taboracek.eu](https://www.taboracek.eu/) | Moderní pobytový dětský tábor Táboráček 2026 \| Cheznovice (Plzeňský kraj) \| 9 850 Kč \| Nezávazná rezervace | Nejbližší vzor: typ, rok, **místo, kraj, cena**. Příliš dlouhé (asi 110 znaků). |
| [resortbrezova.cz](https://www.resortbrezova.cz/) | Letní tábory 2027 \| Outdoor Resort Březová | Rok 2027. |
| [cesketabory.cz](https://www.cesketabory.cz/) | cesketabory.cz - dětské letní tábory 2026 pořádané v celé ČR | Portál. |
| [pionyr.cz](https://www.pionyr.cz/tabor-vypis) | Pionýr » Tábory | Slabé. |
| [detisusmevem.cz](https://www.detisusmevem.cz/), [klubletnice.cz](https://www.klubletnice.cz/) | jen název | Bez klíčových slov. |
| [dt-maledivy.cz](https://dt-maledivy.cz/) (náš starý web) | Dětský tábor MaléDivy - 14 dní zábavy jen za 5000 kč | Cena je tvrdá v titulku roku 2026; text popisu je obecný. |

Co z toho plyne: konkurence používá **rok 2027** v titulku (tabory.cz, Březová), jen jeden web (Táboráček) dává do titulku **obec a kraj**, a nikdo z těch, které jsem načetl, nepíše „stany“ ani „bez telefonů“. Poloha (obec) a odlišení jsou volné.

## 3. Co může web realisticky vyhrát

Odhady jsou **[N]**, nejsou měřené.

| Fráze | Proč ano / ne |
|---|---|
| `MaléDivy`, `dětský tábor MaléDivy`, `dt maledivy` | Značka. Nikdo jiný o ni nesoutěží. Vyhrát jistě, pokud je web indexovaný a starý WordPress ho nepřebije (viz § 6, přesměrování). |
| `tábor borač`, `dětský tábor borač`, `tábor Borač u Doubravníku` | Nulová konkurence, ale i nulový objem. Slouží adresa a důvěra („kde přesně to je“). |
| `tábor doubravník` | Jediná konkurence je fotbalový tábor. Má smysl v nadpisu a textu o poloze. |
| `letní tábor 2027`, `dětský tábor 2027` | Rok se hledá a nabízí se. Soutěží velké weby, ale stránka `/tabor/2027/` může jít do výsledků pro „tábor Borač 2027“ a podobná upřesnění. Rok se nemění vždy 1. ledna: stránka musí rok držet v URL (`/tabor/2027/`), a ne se přepsat. |
| `tábor pro děti od 6 let` | Naše hranice se přesně kryje. Dlouhý ocas, malá konkurence **[N]**. |
| `tábor 14 dní`, `letní tábor 14 dní` | Délka je naše fakt a nikdo z načtených titulků ji nepíše. |
| `tábor ve stanech`, `stanový tábor` + obec | Tábor ve stanech s podsadou. „Stanový tábor“ je hledaný podle místa, takže stránka s místem může zabrat. |
| `tábor bez mobilů`, `tábor bez telefonů` | Malý objem, ale přesně naše odlišení. Zůstává jako vedlejší fráze, ne titulek. |
| `přihláška na tábor MaléDivy`, `posudek o zdravotní způsobilosti tábor` (formulář ke stažení) | U první bez konkurence. U druhé jen jako doprovodná fráze na stránce Ke stažení: obecné „posudek“ vyhrají lékaři a úřady. |
| `co sbalit na tábor` | Stojí za vlastní nadpis na stránce Pro rodiče. Soutěží lékárny a skauti, takže pořadí v top 10 nečekat. Rodiče, kteří už dítě přihlásili, ale odpověď najdou přímo na webu. |
| `letní tábor`, `dětský tábor`, `tábor pro děti` samotné | **Ne.** Jména táborů, portály, Pionýr. Nový web malého spolku tu nemá šanci a stránky by se kvůli tomu zbytečně přeplňovaly. |
| `příměstský tábor …` | **Ne.** Není to naše služba. |
| `tábor vysočina` | **Ne** jako cíl: nejsme v Kraji Vysočina. |

## 4. Zdroje, které jsem nemohl použít

- **Google Ads Keyword Planner a Sklik:** za přihlášením, nepoužil jsem je. Objem hledání je **neznámý**.
- **Google Trends:** `https://trends.google.com/trends/explore?q=letní%20tábor&geo=CZ`, odpověď 429 (2026-11-13). Nezopakoval jsem, aby se nezatěžoval. Sezónnost (rodiče hledají na podzim a v zimě, `PRODUCT.md` § Pro koho) je v `PRODUCT.md`, ne v mém měření.
- **Seznam našeptávač:** zkusil jsem `suggest.seznam.cz` pod několika cestami, všude `{"detail":"Not Found"}`. Veřejná dokumentace tu není, takže **o Seznamu nemám data**. Doporučení: ručně napsat 10 frází z § 3 do `search.seznam.cz` v anonymním okně a zapsat našeptávané.
- **„Lidé se také ptají“:** nemám přístup k výsledkům Googlu. Doplnit ručně.
- **Webové vyhledávání z mého nástroje** je omezené na USA a pro české dotazy vrací hlavně bakalářské práce. Neřeším pozice ve výsledcích, jen našeptávač a hlavičky stránek.
- **Čtení `dt-maledivy.cz`:** jedna žádost na úvodní stránku, obecný User-Agent, žádný osobní údaj.

## 5. Návrh stránku po stránce

Pravidla: titulek do cca 60 znaků (Google nemá pevný limit a zkracuje podle šířky zařízení, [Google: title link](https://developers.google.com/search/docs/appearance/title-link), 2026-11-13), popis kolem 120 až 155 znaků. Jen fakta ze souborů v `frontend/src/content/`. Zástupné `[...]` jsou fakta, která chybí (§ 5.2).

### 5.1 Návrhy

**`/` Hlavní stránka**
- Titulek: `Dětský tábor MaléDivy – 14 dní ve stanech u Borače` (50 znaků)
- Popis: `Čtrnáctidenní dětský tábor pro děti 6–16 let v Borači u Doubravníku. Stany, celotáborová hra, malý kolektiv 40–60 dětí, bez mobilních telefonů.` (143)
- Hlavní fráze: dětský tábor MaléDivy, tábor Borač, dětský tábor Doubravník. Vedlejší: celotáborová hra, tábor bez mobilů.
- Úpravy: H1 má obsahovat „dětský tábor“ a „Borač u Doubravníku“. Hero s koláží slogan nese, ale H1 má říct, co to je. Text „O táboře“ z `landing.json` už obsahuje „14denní dětský tematický tábor pro děti ve věku 6–16 let“, to je dobrá první věta. Nechat „Bez telefonů“ a „Malý rodinný kolektiv“ jako nadpisy.

**`/tabor/2027/` Ročník**
- Titulek: `Letní tábor 2027 pro děti 6–16 let | Borač u Doubravníku` (56)
- Popis: `Letní tábor 2027: 14 dní ve stanech v Borači u Doubravníku pro děti 6–16 let. Termín [termín 2027], cena [cena 2027], nástup [nástup 2027].` (139)
- Hlavní fráze: letní tábor 2027, dětský tábor 2027, tábor pro děti od 6 let, tábor 14 dní.
- Úpravy: H1 „Letní tábor 2027“ (už je v `nazev`). H2 „Pro koho je tábor“ s věkem 6–16, „Kde to je“ s Borač u Doubravníku, „Kolik to stojí a kdy“. Jen potvrzené věci: stany s podsadou, dvě lůžka ve stanu, strava 5× denně, alergie řeší kuchyně, zavazadla doveze dodávka (`events/tabor-2027.json`). Dokud je `stav: pripravujeme` a není termín, popis nesmí slibovat. Cena 5 000 Kč z 2026 nepatří do titulku ani popisu. URL se nemění s rokem (starý rok zůstane jako archiv, `/tabor/` vede na aktuální).

**`/aktuality/` Nástěnka**
- Titulek: `Aktuality a víkendové akce | Dětský tábor MaléDivy` (50)
- Popis: `Novinky z dětského tábora MaléDivy: víkendové akce, fotky a články. Co se právě chystá a co už proběhlo. Táborová nástěnka na jednom místě.` (139)
- Hlavní fráze: aktuality tábor, víkendové akce pro děti (Neověřeno v našeptávači.)
- Úpravy: H1 „Aktuality z tábora“, název „Nástěnka“ jako podtitul. V menu zůstává Nástěnka, ale URL a titulek říkají „aktuality“. Každý článek ať má vlastní titulek v tvaru „Název | MaléDivy“ a datum.

**`/galerie/` Fotogalerie**
- Titulek: `Fotky z dětského tábora MaléDivy | Fotogalerie` (46)
- Popis: `Fotogalerie z dětského tábora MaléDivy v Borači u Doubravníku. Podívejte se, jak vypadá život ve stanech, celotáborová hra a den na táboře.` (139)
- Hlavní fráze: fotky z tábora, dětský tábor fotogalerie.
- Úpravy: popisky a `alt` u fotek vět v češtině s věcným obsahem (kdo, co, který rok), ne „IMG_1234“. To je pro obrázky hledání největší páka. Názvy alb s rokem a tématem (2026 Bradavice, 2025 Shrek podle `PRODUCT.md`).

**`/o-nas/` O nás**
- Titulek: `O táboře MaléDivy – spolek, vedoucí, jeden den na táboře` (56)
- Popis: `Kdo jsme: spolek, který od roku 2022 pořádá dětský tábor v Borači u Doubravníku. Poznejte hlavního vedoucího, zdravotnici a tým vedoucích.` (138)
- Hlavní fráze: dětský tábor MaléDivy, kdo vede tábor, vedoucí tábora.
- Úpravy: H1 „O táboře“. Jména (Marek Holčák, Vendula Poláčková) jsou v obsahu: použít je ve zdravotnickém a vedoucím bloku jako text, ne jen v obrázku. Důvěra rodiče je to, co přesvědčuje (`research/landing-konverze.md`).

**`/kontakty/` Kontakty**
- Titulek: `Kontakty | Dětský tábor MaléDivy, Borač u Doubravníku` (53)
- Popis: `Telefon a e-mail na hlavního vedoucího tábora Marka Holčáka, údaje o spolku a IČO, adresa pro poštu na tábor a sociální sítě.` (125)
- Hlavní fráze: kontakt dětský tábor MaléDivy, tábor Borač adresa.
- Úpravy: adresa tábora (Borač, 592 61, pošta Doubravník) a sídlo spolku (Nové sady 988/2, Brno) **jako text**, ne jako obrázek. Telefon a e-mail jako odkazy `tel:` a `mailto:`.

**`/ke-stazeni/` Ke stažení**
- Titulek: `Přihláška na tábor a posudek o zdravotní způsobilosti` (53)
- Popis: `Ke stažení pro rodiče: přihláška na tábor, posudek o zdravotní způsobilosti, bezinfekčnost, souhlas s léky, propozice. [dokumenty 2027]` (135)
- Hlavní fráze: přihláška na tábor, posudek o zdravotní způsobilosti tábor, bezinfekčnost tábor.
- Úpravy: nadpis „Dokumenty pro rodiče“ nad „Loga a podklady“. Odkazy na PDF s popisným textem („Přihláška na tábor 2027“), ne „klikněte zde“. Napsat do dvou vět, k čemu který dokument slouží a kdy ho odevzdat.

**`/pro-rodice/` Informace pro rodiče**
- Titulek: `Co sbalit na tábor a informace pro rodiče | MaléDivy` (52)
- Popis: `Co sbalit dítěti na tábor, doprava vlakem, ubytování ve stanech, strava 5× denně, zdravotnice, pošta a telefony. Vše pro rodiče na jednom místě.` (144)
- Hlavní fráze: co sbalit na tábor, co sbalit dítěti na tábor, tábor co s sebou.
- Úpravy: nadpis **„Co sbalit na tábor“** (přesně tak se hledá), ne „Zavazadla“. Samostatné H2 pro každou otázku, tedy „Jak jede dítě na tábor“, „Kde bude spát“, „Co bude jíst“, „Může mít dítě telefon“ (každé s krátkou odpovědí nahoře). Platba a storno jsou v `landing.json` v rámci „Platba“ a „Storno“, ale s poznámkou, že jde o rok 2026: neopsat je jako platné pro 2027.

**`/prihlaska/` Přihlášení**
- Titulek: `Přihláška na dětský tábor 2027 | MaléDivy` (41)
- Popis: `Přihlaste dítě na letní tábor v Borači u Doubravníku. Stav přihlášek [stav 2027], co si připravit a přihláška ke stažení.` (121)
- Hlavní fráze: přihláška na dětský tábor, přihláška na letní tábor, přihláška tábor 2027.
- Úpravy: H1 „Přihláška na tábor 2027“ (v menu zůstává „Přihlášení“). Stav „přihlášky se připravují“ jedním řádkem nahoře, jak má `site.notice`. Nikdy nenabízet vzor bez konkrétní věci: lidé, kteří hledají „přihláška na tábor vzor“, jsou většinou vedoucí.

**`/ochrana-osobnich-udaju/`**
- Titulek: `Ochrana osobních údajů | Dětský tábor MaléDivy` (46)
- Popis: `Jak spolek Dětský tábor MaléDivy z. s. nakládá s osobními údaji dětí a rodičů při přihlášce na tábor. Správce, účel a práva rodičů.` (cca 130)
- Hlavní fráze: žádná (stránka není určená k vyhledávání).
- Úpravy: dokud je to návrh (`PRODUCT.md`: zveřejní se po potvrzení majitelem), `noindex` a mimo sitemapu. Po potvrzení může zůstat indexovaná.

### 5.2 Chybějící fakta

| Zástupný text | Co chybí | Odkud se vezme |
|---|---|---|
| `[termín 2027]` | Datum od-do (`events/tabor-2027.json` nemá `od` ani `do`) | majitel |
| `[cena 2027]` | Cena pro 2027 (je jen 5 000 Kč z roku 2026) | majitel |
| `[nástup 2027]` | Místo a čas srazu (2026: nádraží Brno-Královo Pole) | majitel |
| `[stav 2027]` | Zda jsou přihlášky otevřené (`site.notice`: připravujeme) | majitel |
| `[dokumenty 2027]` | Které dokumenty jsou k dispozici pro 2027 | majitel |
| Téma 2027 | Do odhalení se do textu a titulků nedává | majitel |
| Vzdálenost z Brna / dojezd | Wikipedie ji neuvádí, v obsahu není | majitel |

## 6. Technická SEO poznámky

**Tři nejdůležitější změny webu:**
1. **Přepsat H1 a titulky na lidské fráze s místem a rokem** podle § 5 (dětský tábor, Borač u Doubravníku, 2027, 14 dní, 6–16 let). Dnes web staví na nápaditém hero a slogenu; vyhledávač potřebuje text, který říká, co to je a kde.
2. **Nadpis „Co sbalit na tábor“ a otázkové H2 na `/pro-rodice/`** a popisný text odkazů ke stažení (přihláška, posudek o zdravotní způsobilosti). Praktické fráze mají v našeptávači nejvíc nabídek a vyžadují jen text.
3. **Přesměrování ze starého WordPressu a držet starou adresu živou do přechodu.** Starý web má titulek „14 dní zábavy jen za 5000 kč“ a nějaké pozice; při přechodu (verze 1.0) 301 z jeho adres na nové, jinak se pozice ztratí. Do té doby nový web není na doméně `dt-maledivy.cz`, takže se neindexuje (zkontrolovat `noindex` do spuštění).

**Strukturovaná data** (`frontend/src/lib/structured-data.ts`, čteno 2026-11-13):
- Dnes web vypisuje `Organization` (název, IČO jako `identifier`, URL, adresa, telefon, e-mail, `sameAs` sociální sítě) a `Event` (název, `startDate`, `endDate`, `location` jen s názvem místa, organizátor, `offers` jen když je cena z téhož roku). `Event` se vypíše jen když je termín a event není `draft`.
- **Co chybí:** `location` u `Event` nemá `address`. Google ho pro Event rich result vyžaduje spolu s `name` a `startDate`, doporučuje `description`, `image`, `offers.url` ([Google: Event](https://developers.google.com/search/docs/appearance/structured-data/event), 2026-11-13). **Přínos je ale malý:** stránka Googlu uvádí, že Event rich result je dostupný jen v několika zemích a jazycích a Česko ani čeština mezi nimi není. Neděláme to kvůli rich result, jen pro čistotu dat; `PostalAddress` (obec Borač, PSČ 592 61) a `typicalAgeRange` 6–16 jsou levné doplnit.
- `Organization`: doplnit `logo` a `description`. Pro `name` použít přesný název spolku „Dětský tábor MaléDivy z. s.“ a značku „MaléDivy“ jako `alternateName`.
- `BreadcrumbList` na podstránkách: levné a Seznam i Google ho umí.
- **Nedělat `FAQPage`.** Google napsal, že FAQ rich result se v hledání **už nezobrazuje** (záznam z 15. 6. 2026, [Google: FAQPage](https://developers.google.com/search/docs/appearance/structured-data/faqpage), 2026-11-13). Časté otázky nechat jako běžný text.

**Google Firmy a Firmy.cz (nemohl jsem ověřit v nástroji, jde o doporučení):**
- Profil firmy na Googlu (Google Business Profile) vyžaduje v zásadě fyzickou adresu nebo oblast působení. Tábor je sezónní a bez provozovny, takže **neověřeno, zda ho Google schválí**. Zkusit s adresou sídla spolku (Nové sady 988/2, Brno) je věc majitele.
- **Firmy.cz (Seznam)** je zdarma a Seznam má v Česku velký podíl. Zápis se jménem, adresou sídla, telefonem a odkazem na web je levný a pomáhá právě na Seznamu. **[N]**
- Spolek na Facebooku a Instagramu už je (`site.json`). Odkazy v `sameAs` už jsou.

**hreflang:** není potřeba, web je jen česky. V `<html lang="cs">` jen zkontrolovat.

**Sitemap:** podle zadání existuje. Zkontrolovat: obsahuje všechny stránky z § 5 s absolutními URL, neobsahuje `/ochrana-osobnich-udaju/` dokud je návrh, a je odkázaná z `robots.txt`.

**Další drobnosti:** `canonical` na každé stránce; `og:title` a `og:description` shodné s titulkem a popisem; `<meta name="description">` na každé stránce (starý web ji má jen obecnou); `alt` u fotek (§ 5, galerie); nepsat do titulku cenu, dokud není potvrzená.

## Zdroje

Všechna data zobrazení 2026-11-13.

- Google autocomplete (`https://suggestqueries.google.com/complete/search?client=firefox&hl=cs&gl=cz&q=…`), 50 dotazů uvedených v § 1.
- Hlavičky stránek konkurence: https://www.tabory.cz/, https://www.kazimirka.cz/, https://www.tabor-sopka.cz/, https://www.detisusmevem.cz/, https://www.taboracek.eu/, https://www.cesketabory.cz/, https://www.pionyr.cz/tabor-vypis, https://www.resortbrezova.cz/, https://www.klubletnice.cz/
- Starý web: https://dt-maledivy.cz/ (titulek a popis, 1 žádost)
- Borač: https://cs.wikipedia.org/wiki/Borač
- Google: https://developers.google.com/search/docs/appearance/structured-data/event, https://developers.google.com/search/docs/appearance/structured-data/faqpage, https://developers.google.com/search/docs/appearance/title-link
- Dr. Max, co zabalit na tábor: https://www.drmax.cz/clanky/co-zabalit-na-letni-detsky-tabor (jen jako příklad konkurenta z výsledků vyhledávání)
- Vnitřní: `PRODUCT.md`, `research/inspiration-czech-camps.md`, `research/landing-konverze.md`, `frontend/src/content/site.json`, `landing.json`, `events/tabor-2027.json`, `frontend/src/lib/structured-data.ts`
- Nedostupné: Google Ads Keyword Planner, Sklik, Google Trends (HTTP 429), Seznam našeptávač (404), „Lidé se také ptají“.
