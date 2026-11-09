# Úvodní stránka tábora: co přivede rodiče k přihlášce

Průzkum k úkolu P23 v `docs/review/2026-11-09-uzivatelske-review.md`. Hledá, co podle doložených zdrojů pomáhá, aby rodič dítě přihlásil nebo se ozval. Pak to převádí na úvodní stránku Maledivy.

- **Datum:** 9. 11. 2026. Všechny odkazy jsou otevřené k tomuto dni.
- **Navazuje na:** `research/inspiration-czech-camps.md` (12 českých táborů), `research/inspiration-kids-camps.md` (zahraniční tábory), `research/stary-web-audit.md`, `research/pravo-prihlasky-a-tabory.md`. Co je tam, tady neopakuji, jen na to odkazuji.
- **Rozhodnutí majitele, ze kterých vycházím:** úvodní stránka je minimální a dělá se jako první. Pod hero přijde text ze starého webu. Sekci Tábor 2027 teď neřešíme. Ve verzi 0.1 je přihláška ke stažení, od 0.2 online.

**Jak číst značky u tvrzení:**
- **[D] doloženo daty:** měření, průzkum nebo experiment s uvedenou metodou.
- **[P] praxe nebo názor:** doporučení odborníků bez vlastních dat, nebo pozorování několika webů.
- **[N] nedoloženo:** tvrzení koluje, ale originál s daty jsem nenašel.

U dat vždy říkám, odkud jsou. Většina kvantitativních dat o konverzi pochází z e-shopů a z USA. Pro rodiče, kteří vybírají tábor v Česku, je to jen nepřímý důkaz. U každého takového tvrzení to připomínám.

---

## 1. Co zvyšuje konverzi úvodní stránky

### 1.1 Kam se lidé dívají: první obrazovka a ohyb

- **[D]** V eyetrackingu Nielsen Norman Group (2018, 120 účastníků, desktop 1920×1080) strávili lidé **57 % času nad ohybem** a **74 % v prvních dvou obrazovkách**. Do třetí obrazovky to bylo 81 %. Pokles pozornosti hned pod ohybem byl stejně ostrý jako v roce 2010 ([NN/g, Scrolling and Attention](https://www.nngroup.com/articles/scrolling-and-attention/)).
- **[D]** Starší měření NN/g: 100 px těsně nad ohybem dostalo o 102 % víc pohledů než 100 px těsně pod ním ([Schade 2015, The Fold Manifesto](https://www.nngroup.com/articles/page-fold-manifesto/)).
- **[P]** Pro telefony NN/g čísla nemá, jen princip. Každé zařízení má svůj ohyb a lidé posunou stránku, jen když to nahoře slibuje něco užitečného („Users do scroll, but only if what's above the fold is promising enough“, tamtéž).
- **[P]** Doporučení NN/g z obou článků: nejdůležitější obsah a hlavní výzvu dát nahoru. Vyhnout se „falešnému dnu“, tedy obrazovce, která vypadá jako konec stránky.
- **[D]** Na telefonu rozumí lidé textu stejně dobře jako na počítači. Těžký text ale čtou pomaleji ([Moran 2016, 276 účastníků](https://www.nngroup.com/articles/mobile-content/)). Stručnost a pořadí podle důležitosti zůstávají doporučením (**[P]**).

**Pro nás:** číselná data jsou z desktopu. Na telefonu je obrazovka menší, takže první dvě obrazovky pojmou ještě méně. Termín, cena a kdo tábor vede mají ležet nejpozději ve druhé obrazovce.

### 1.2 Co má být nahoře

- **[P]** Jedna věta, která říká, co web nebo organizace dělá. Hned po ní hlavní úkoly návštěvníka ([Nielsen 2002, Top 10 Guidelines for Homepage Usability](https://www.nngroup.com/articles/top-ten-guidelines-for-homepage-usability/), body 1 a 4).
- **[P]** NN/g to v roce 2024 zopakovala: úvodní stránka má fungovat jako „elevator pitch“. Patří tam podle ní tagline, ukázky skutečného obsahu, nejdůležitější obsah nad ohybem a jasné další kroky ([Wang 2024, Homepage Design: 5 Fundamental Principles](https://www.nngroup.com/articles/homepage-design-principles/), pravidla 2.2, 3.1, 3.2, 4.1, 4.2).
- **[P]** Skutečné fotky lidí místo fotobanky, jinak je lidé přeskočí (Nielsen 2002, bod 10). K tomu níže 1.3.
- **[P]** Velké karusely lidé často přejedou a vidí jen první snímek, nebo ani ten. Automatické přepínání na telefonu NN/g nedoporučuje ([Pernice 2013, Carousel Usability](https://www.nngroup.com/articles/designing-effective-carousels/)).

### 1.3 Důvěra

- **[P]** NN/g jmenuje čtyři zdroje důvěryhodnosti ([Harley 2016, Trustworthiness in Web Design](https://www.nngroup.com/articles/trustworthy-design/)). Je to kvalitativní studie v Singapuru, počet účastníků článek neuvádí.
  1. kvalita designu bez překlepů a rozbitých odkazů,
  2. **otevřenost předem**, hlavně ceny a poplatky,
  3. úplný, správný a **aktuální** obsah,
  4. propojení se zbytkem webu (recenze a sítě mimo vlastní web).

  U služeb chtěli lidé vidět, „kdo to bude dělat“. Kontakt doporučuje NN/g mít vidět.
- **[P]** Skryté náklady podle Nielsena odradí víc lidí, než kolik objednávek přinesou. Názory třetích stran jsou věrohodnější než to, co web říká sám o sobě ([Nielsen 1999, Trust or Bust](https://www.nngroup.com/articles/communicating-trustworthiness/)).
- **[P]** Hierarchie důvěry: web nemá chtít závazek (registraci, údaje, platbu) dřív, než návštěvník ví, o co jde, a věří tomu. Jinak ho odradí. Článek nemá vlastní data, stojí na analogii s Maslowem ([Sherwin 2016, Hierarchy of Trust](https://www.nngroup.com/articles/commitment-levels/)).
- **[D, slabé]** Fotky skutečných lidí si uživatelé v eyetrackingu prohlížejí, fotky modelů z fotobanky ignorují. U stránky týmu se jeden uživatel díval na portréty o 10 % déle, než četl životopisy ([Nielsen 2010, Photos as Web Content](https://www.nngroup.com/articles/photos-as-web-content/)). Jsou to jednotlivé příklady, ne statistika.
- **[D, e-shopy]** Reference a recenze: produkt s pěti recenzemi má o 270 % vyšší pravděpodobnost nákupu než produkt bez recenzí. Přínos dalších recenzí po prvních pěti rychle klesá. U dražších produktů je efekt silnější: 380 % proti 190 % ([Spiegel Research Center 2017](https://spiegel.medill.northwestern.edu/how-online-reviews-influence-sales/)). Jde o recenze produktů v e-shopech, ne o reference rodičů na webu tábora.

### 1.4 Cena a termín

- **[D, e-shopy, USA]** Nejčastější důvod, proč lidé opustí nákupní košík, jsou nečekané další náklady (40 %). Dalších 12 % neodešlo, protože nevidělo celkovou cenu předem. Na webu chybí rok, velikost vzorku a metoda, uvádí se jen „US online shoppers“ ([Baymard Institute, Cart Abandonment Rate](https://baymard.com/lists/cart-abandonment-rate)).
- **[P]** Otevřenost ohledně ceny a poplatků je jeden ze čtyř faktorů důvěry NN/g (1.3).
- **Právo:** jak má vypadat uvedená cena, viz 2.4.

### 1.5 Jedna hlavní výzva, nebo víc

- **[P]** NN/g rozlišuje primární, sekundární a terciární tlačítka podle důležitosti. Primární akce má být nejvýraznější. Pravidlo „jedna výzva na stránku“ v NN/g jsem nenašel.
- **[P]** Popisky mají říkat, co se stane. Samotné „Zjistit více“ je nejasné a pro čtečky obrazovky špatné ([Sherwin 2015, „Learn More“ Links](https://www.nngroup.com/articles/learn-more-links/)).
- **[D, laboratorní]** „Méně možností = vyšší konverze“ neplatí obecně. Metaanalýza 50 experimentů (N = 5 036) našla průměrný efekt přehlcení výběrem „prakticky nulový“ ([Scheibehenne, Greifeneder, Todd 2010](https://doi.org/10.1086/651235)). Novější metaanalýza (99 pozorování, N = 7 202) ukázala, kdy se přehlcení objevuje: při složitém výběru, obtížném rozhodnutí, **nejistotě o vlastních preferencích** a snaze ušetřit námahu ([Chernev, Böckenholt, Goodman 2015](https://doi.org/10.1016/j.jcps.2014.08.002)). Rodič, který tábor ještě nezná, je přesně ten případ nejistoty. Hlavní cesta má proto být jasná, ale nemusí být jediná.
- **[N]** Čísla typu „stránka s jedinou výzvou konvertuje o X % lépe“ kolují po marketingových blozích. Originál s metodou jsem nenašel, proto je nepoužívám.

### 1.6 Časté otázky a kontakt

- **[P]** FAQ pomáhá hlavně před rozhodnutím: odpovídá na nevyslovené obavy, šetří telefonáty a odpovídá na dotazy, jak je lidé píšou do vyhledávače. Otázky mají být skutečné, odpovědi věcné, ne reklamní ([Farrell 2014, FAQs Still Deliver Great Value](https://www.nngroup.com/articles/faqs-deliver-value/)). Vlastní studii článek neuvádí.
- **[P]** Kontakt viditelně ([Harley 2016](https://www.nngroup.com/articles/trustworthy-design/)). Česká praxe, kde je telefon schovaný v patičce bez doby, kdy volat, je v `inspiration-czech-camps.md` vedená jako chyba.

### 1.7 Rychlost načítání

- **[D]** Prahy Core Web Vitals pro dobrou stránku jsou LCP ≤ 2,5 s, INP ≤ 200 ms a CLS ≤ 0,1. Měří se 75. percentil návštěv, zvlášť na mobilu a desktopu ([web.dev, Web Vitals](https://web.dev/articles/vitals)). Rozpočet v `DESIGN.md` je přísnější: LCP 2,0 s, INP 150 ms, CLS 0,05.
- **[D]** Vodafone Itálie dělal A/B test vstupní stránky, provoz rozdělil 50/50. Verze s o 31 % lepším LCP (5,7 s proti 8,3 s) měla o 8 % víc prodejů. Velikost vzorku a statistická významnost uvedené nejsou ([web.dev, Vodafone](https://web.dev/case-studies/vodafone)).
- **[D, korelace]** Studie pro Google (Deloitte a 55, 37 značek, víc než 30 milionů návštěv): zrychlení o 0,1 s šlo ruku v ruce s vyšší konverzí, o 8,4 % v retailu a o 10,1 % v cestování. Studii zadal Google a je korelační ([web.dev, Milliseconds make millions](https://web.dev/case-studies/milliseconds-make-millions)). Další firemní případy na [web.dev](https://web.dev/case-studies/vitals-business-impact) metodu neuvádějí.
- **[N, metoda neověřená]** Často citované číslo „53 % návštěv z mobilu odejde, když se stránka načítá déle než 3 s“ je z Google 2016. Vzorek je popsaný nejasně ([Google, The Need for Mobile Speed](https://blog.google/products/admanager/the-need-for-mobile-speed/)). Beru ho jen jako ilustraci.
- **Vyhledávání:** Core Web Vitals Google k řazení používá, ale „vždy se snaží ukázat nejrelevantnější obsah, i když je zážitek ze stránky podprůměrný“ ([Google Search Central, Page experience](https://developers.google.com/search/docs/appearance/page-experience)). Rychlost tedy pomáhá hlavně rodiči, ve vyhledávání rozhoduje obsah.
- **Technika:** LCP nepočítá prvky s průhledností 0 ([web.dev, LCP](https://web.dev/articles/lcp)). LCP zdrží i prvek, který čeká na JavaScript ([web.dev, Optimize LCP](https://web.dev/articles/optimize-lcp)). Hero, který se odkrývá animací, tak LCP posouvá. `DESIGN.md` to už hlídá („nikdy z opacity 0“).
- **[P]** Načítací obrazovky: NN/g doporučuje „vyhýbat se vyskakovacím oknům a úvodním obrazovkám (splash screens), pokud je nevyžaduje zákon“. Výjimkou je jen povinný souhlas s cookies nebo ověření věku ([Wang 2024](https://www.nngroup.com/articles/homepage-design-principles/), pravidlo 5.4). Ukazatel průběhu má podle Nielsena smysl až u čekání delšího než asi 10 s ([Nielsen 1993, Response Times](https://www.nngroup.com/articles/response-times-3-important-limits/)).

### 1.8 Překryvy přes obsah

- **[P]** Google hodnotí jako rušivé překryvy, které zakrývají obsah. Vyjímá jen povinné, například ověření věku. Lišty mají zabrat „jen malou část obrazovky“ ([Google Search Central, Avoid intrusive interstitials](https://developers.google.com/search/docs/appearance/avoid-intrusive-interstitials)).
- **Pozorováno (2.3):** u jednoho ze čtyř českých táborů zakryla cookie lišta celou první obrazovku telefonu.

---

## 2. Co rodiče hledají a čeho se bojí

### 2.1 Zahraniční data

**America After 3PM (Afterschool Alliance, 2025).** Průzkum 30 515 rodičů dětí školního věku v USA, online panel a telefon, sběr 31. 1. – 21. 4. 2025, váženo ([zpráva z května 2026, PDF](https://wallacefoundation.org/sites/default/files/2026-05/AA3PM-The-Summer-Struggle-for-Everyday-Families-Report-2026.pdf), metodika s. 33). Týká se všech letních programů včetně příměstských. **[D]**

Rodiče označili jako „extrémně důležité“ při výběru (obr. 5, s. 13):

| Faktor | Podíl rodičů |
|---|---|
| bezpečné prostředí | 80 % |
| znalý a laskavý personál | 73 % |
| zábava a vzdělávání, méně obrazovek | 67 % |
| budování sebedůvěry | 66 % |
| podpora duševní pohody | 65 % |
| kontakt s vrstevníky | 65 % |
| vztahy s ostatními dětmi | 63 % |
| pohyb | 61 % |
| vhodné časy | 59 % |
| pocit sounáležitosti | 59 % |
| pobyt venku | 56 % |
| výhodné místo | 53 % |
| cena programu | 48 % |

Z rodin, jejichž dítě v žádném programu nebylo, uvedlo 38 % cenu jako překážku. Dalších 13 % řeklo, že informace o programech **není snadné najít** (s. 8).

**Barstead 2013 (Camping Magazine, ACA).** Průzkum 416 rodičů ze 7 pobytových táborů, regrese, korelační studie, převážně bílé rodiny ze střední a vyšší třídy ([článek](https://www.acacamps.org/article/camping-magazine/research-parents-perspectives-resident-camp-experiences-dimensions-predict-retention-word-mouth)). **[D]**
- Návrat dítěte, doporučení a spokojenost předpovídalo hodnocení programu, instruktorů a vedení tábora.
- Bezpečí předpovídalo doporučení známým a spokojenost.
- Program byl nejsilnějším prediktorem ve všech třech modelech.

**Richmond, Hodge, Sibthorp (Family Relations, 2022).** Průzkum 354 rodin ([DOI 10.1111/fare.12730](https://doi.org/10.1111/fare.12730), [abstrakt v repozitáři BYU](https://scholarsarchive.byu.edu/facpub/8731)). **[D]**
- O táboře obvykle rozhoduje jeden rodič, nejčastěji matka.
- Rodiče váží pět okruhů: logistiku a cenu, kvalitu programu, to, jak tábor sedí dítěti, vazbu na instituci a sociální vazby (kamarádi, známí).
- Celý text jsem neotevřel (403), čerpám z abstraktu.

**McCole a kol. (JOREL, 2019).** Průzkum 568 rodičů, z toho 370 rodičů táborníků a 198 rodičů dětí, které na táboře nebyly ([DOI 10.18666/JOREL-2019-V11-I3-9672](https://js.sagamorepub.com/index.php/jorel/article/view/9672)). **[D]**
- Nejčastější důvod, proč dítě na tábor nejelo: rodič si myslí, že dítě „není připravené“.
- Největší překážky: cena a nabité léto.
- Celý text je za předplatným, čerpám z abstraktu.

**Thurber, Walton (Pediatrics, 2007).** Klinická zpráva Americké pediatrické akademie ([PubMed 17200288](https://pubmed.ncbi.nlm.nih.gov/17200288/)). **[P, odborný konsenzus]**
- Stesk po domově zažije v nějaké míře „téměř každé dítě“.
- U plánovaného odloučení, jako je tábor, se mu dá předcházet.

### 2.2 Česká data

- **[D]** U 59 % rodičů a prarodičů rozhoduje o volnočasové aktivitě **přání dítěte**. Jde o Ipsos pro Junák, březen 2015, online, 522 rodičů a prarodičů ([tisková zpráva, PDF](https://www.ipsos.com/sites/default/files/2017-12/tiskova_zprava_12052015_skauting_vyzkum_ipsos.pdf)). Dítě je tedy spolurozhodující a obsah pro něj (příběh, fotky) není jen ozdoba.
- **[D, převzaté]** Home Credit a Ipsos, květen 2026, N = 1 041. Originál tiskové zprávy jsem nenašel, čerpám z jejího přetisku ([České novinky, 29. 6. 2026](https://www.ceske-novinky.cz/2026/06/29/pruzkum-home-creditu-vyrazi-ceske-deti-letos-opet-na-letni-tabory/)).
  - 43 % rodičů počítá s výdajem 5 000–10 000 Kč za tábory, 33 % s víc než 10 000 Kč.
  - Téměř 60 % zaznamenalo zdražení, nejčastěji o 10–20 %.
  - Pobytový tábor plánovalo 16 % rodin.
  - Jako přínos rodiče uváděli samostatnost, nové kamarády, dobrodružství a odpočinek od obrazovek.
- **[D, vlastní měření]** **Kdy Češi hledají tábor.** Google Trends, Česko, měsíčně, 11/2021 – 11/2026, relativní zájem 0–100. Staženo 9. 11. 2026 přes [letní tábor](https://trends.google.com/trends/explore?date=today%205-y&geo=CZ&q=letn%C3%AD%20t%C3%A1bor), [letní tábory](https://trends.google.com/trends/explore?date=today%205-y&geo=CZ&q=letn%C3%AD%20t%C3%A1bory) a [dětský tábor](https://trends.google.com/trends/explore?date=today%205-y&geo=CZ&q=d%C4%9Btsk%C3%BD%20t%C3%A1bor).

  | Dotaz | září–prosinec | leden–březen | duben–květen | červenec |
  |---|---|---|---|---|
  | „letní tábor“ | 3–10 | 18–32 | 14–24 | 40–100 |
  | „letní tábory“ | 0–25 | 32–100 | 30–91 | 29–60 |
  | „dětský tábor“ | 6–19 | 15–40 | 19–35 | 73–100 |

  - Hledání podle vyhledávače začíná v **lednu**. Množné „letní tábory“, typické pro porovnávání nabídek, mělo nejvyšší hodnotu roku v lednu nebo únoru ve čtyřech z pěti let (v roce 2025 v červenci).
  - Na podzim se hledá málo. Červencový vrchol jsou spíš hledání během táborů (výklad).
  - **Omezení:** jen Google, ne Seznam. Hodnoty jsou relativní a malý objem se zobrazí jako 0.
  - Pro `PRODUCT.md` („hledá na podzim a v zimě“) to znamená: nové rodiny přicházejí přes vyhledávač hlavně v lednu až březnu. Podzim patří rodičům, kteří tábor už znají. Vyprodaný Resort Březová v listopadu (`inspiration-czech-camps.md`) tomu odpovídá.

### 2.3 Co ukazují české tábory na první obrazovce telefonu

Navazuji na 12 webů v `inspiration-czech-camps.md`. Tam chyběl pohled na první obrazovku telefonu, proto jsem otevřel čtyři další weby z prvních výsledků Seznamu na „letní dětský tábor 2027“. Prohlížeč s emulací iPhone 14 (390×844), 9. 11. 2026. **[P, pozorování 4 webů]**

| Web | První obrazovka | Termín nebo cena | Výzva |
|---|---|---|---|
| [taborkalich.cz](https://www.taborkalich.cz/) | Celou zakrývá cookie lišta (Cookiebot). Po skrytí: „Vítejte na stránkách letního tábora Kalich“ a odstavec o místě a o tom, že tábor běží „přes 30 let“. | ne | ne |
| [tabory.info](https://www.tabory.info/) (Sobeňák) | Fotka areálu, „Letní dětské tábory v krásném prostředí.“, „tradice již od roku 1968“. Turnusy 2027 až na 4,6. obrazovce, vedoucí a recenze na 9.–12. obrazovce. | ne | ne |
| [centrumdeti.cz](https://www.centrumdeti.cz/) | „Letní dětské tábory 2027“, „přes 20 let“, seznam druhů táborů. | ne | ne |
| [letni-detske-tabory.cz](https://www.letni-detske-tabory.cz/) | Horní odkazy „Přihlásit dítě“ a „Reference“, obrázek s nabídkou, velké tlačítko „Vyplňte On-line přihlášku na náš tábor“, dole cookie lišta. | ne | ano |

Co z toho plyne:
- Tři ze čtyř webů dávají na první obrazovku **délku tradice**.
- Žádný z nich tam nemá termín ani cenu, jen jeden má výzvu.
- Maledivy se tím, že ukáže termín a cenu hned pod hero, odliší. Tradicí soutěžit nemůže.

### 2.4 Právní minimum, které se týká úvodní stránky

Nejde o právní radu. Výklad je označený, podrobnosti jsou v `research/pravo-prihlasky-a-tabory.md`.

- **Zákon č. 258/2000 Sb., § 8–12** ([e-Sbírka, znění od 1. 11. 2026](https://e-sbirka.gov.cz/sb/2000/258/2026-11-01)) web vůbec nezmiňuje. Plnotextové hledání slov „internet“, „zveřejn“ a „informova“ našlo jen povinnost informovat rodiče o nemoci dítěte (§ 11 odst. 1 písm. f). Pro obsah webu ale stanoví fakta, o která se dá opřít:
  - kdo smí být zdravotníkem (§ 11 odst. 1 písm. a),
  - zdravotník musí být „dosažitelný 24 hodin denně po celou dobu“ akce (§ 11 odst. 1 písm. b),
  - při předání dítěte odevzdá rodič posudek a prohlášení o bezinfekčnosti ne starší než jeden den (§ 9 odst. 3).

  Kvalifikaci hlavního vedoucího tyto předpisy neurčují. Platí to, jen pokud jde o zotavovací akci, tedy 30 a více dětí do 15 let (§ 8 odst. 1).
- **Od 1. 1. 2027** smí na zotavovací akci působit jen člověk bez záznamu v evidenci pro práci s dětmi. Kromě pedagogů a zdravotníků odevzdává výpis z rejstříku trestů ne starší 3 měsíců (§ 10 odst. 4, [znění od 1. 1. 2027](https://e-sbirka.gov.cz/sb/2000/258/2027-01-01)). *Výklad:* jde o pravdivý a pro rodiče srozumitelný údaj o bezpečí, smí se ale napsat jen tehdy, když ho majitel potvrdí.
- **Cena:** zákon č. 526/1990 Sb., o cenách ([e-Sbírka](https://e-sbirka.gov.cz/sb/1990/526)).
  - „Zbožím“ jsou i služby a „prodávajícím“ je každá „osoba, která uplatňuje cenu na straně nabídky“ (§ 1 odst. 2 písm. a, d), ne jen podnikatel.
  - Spotřebitel se má s cenou seznámit „před jednáním o koupi“ (§ 13 odst. 2).
  - Cenou se rozumí „konečná nabídková cena, která zahrnuje všechny daně, poplatky a jiná obdobná peněžitá plnění“. Údaj musí být „jednoznačný, snadno rozpoznatelný a dobře čitelný“ (§ 13 odst. 3). Totéž platí pro cenu v reklamě (§ 13 odst. 10).
  - *Výklad:* cena na kartě tábora má být konečná. Když se k ní něco platí zvlášť, musí to být u ní.
- **Identifikace pořadatele:** OZ § 435 ukládá uvádět jméno a sídlo „v rámci informací zpřístupňovaných veřejnosti prostřednictvím dálkového přístupu“, ale jen **podnikateli** ([e-Sbírka](https://e-sbirka.gov.cz/sb/2012/89)). Jestli je spolek v tomto smyslu podnikatel, je otevřené (`pravo-prihlasky-a-tabory.md`, otázka 5). Patička Maledivy název, adresu a IČO už uvádí, takže na výsledku nezáleží.
- **Mimosoudní řešení sporů** (§ 14 zák. 634/1992 Sb.) a předsmluvní informace (OZ § 1811, § 1820) patří k přihlášce, ne na úvodní stránku. Viz `pravo-prihlasky-a-tabory.md` § 4.9.

---

## 3. Co z toho plyne pro web Maledivy

### 3.1 Výchozí stav

Úvodní stránka v `frontend/src/pages/index.astro`, změřená na vývojovém serveru 9. 11. 2026 při šířce 390×844 v nočním režimu:

| Pozice (obrazovky od vrchu) | Co tam je |
|---|---|
| 0–0,1 | navigace (logo, Přihlášení, menu), pruh „Přihlášky na tábor 2027 připravujeme. Co už víme“ |
| 0,1–1,3 | hero: logo jako `h1`, slogan, tlačítka „Zeptat se na termín“ (0,65) a „Informace pro rodiče“ (0,72); termín chybí, protože ho `tabor-2027.json` nemá |
| 1,36 | karta tábora `#termin`: Kdy, Kde, Délka, Věk, Cena (1,75), hlavní vedoucí s telefonem (1,88), „Na táboře“, tlačítko (2,23) |
| 2,36 | „O táboře“: úvodní odstavec a čtyři body, odkaz Více o nás (3,39) |
| 3,6 | příběh ročníku (jen návrh, v produkci skrytý) |
| 4,4 | galerie (tři ukázkové obrázky, návrh) |
| 5,5–6,3 | patička |

Cíl z `PRODUCT.md` („termín, cenu a hlavního vedoucího nejvýše jedním scrollem pod hero“) dnes stránka splňuje. Hero končí asi na 1,3 obrazovky, cena je na 1,75 a vedoucí na 1,88.

Text, který chce majitel pod hero, posune kartu dolů. Když bude dlouhý, vypadne karta ze druhé obrazovky, kde je podle 1.1 ještě většina pozornosti.

### 3.2 Doporučené pořadí sekcí

Pořadí je pro telefon, na počítači platí stejně. Sloupec „Opora“ říká, o co se pořadí opírá.

| # | Sekce | Z čeho se skládá | Co už existuje | Co chybí | Opora |
|---|---|---|---|---|---|
| 0 | **Navigace a pruh** | Logo, Přihlášení, menu. Pruh se zprávou, zavíratelný. | `Layout`, `site.json` (`notice`) | — | [P] |
| 1 | **Hero** | Logo (`h1`), slogan, termín, hlavní tlačítko podle stavu, vedlejší „Informace pro rodiče“. Bez načítací obrazovky; LCP prvek viditelný od začátku. | `Hero.astro`, `site.json` (`slogan`), `ctaFor()` | **termín 2027**; znění sloganu (P8 navrhuje „…nemusíte až na kraj světa“) | [P] 1.2, [D] 1.7 |
| 2 | **Kdo jsme** (rozhodnutí majitele) | Nadpis „Dětský tábor Maledivy“ a **jen úvodní odstavec**: čtrnáctidenní tematický tábor pro děti 6–16 let a jeho cíl. Plní roli věty „co děláme“. | `landing.json` → `oTabore.uvod` (už s opraveným pravopisem); původní znění v review P22 | potvrdit, které znění platí (P22: „14 denní“, „tématický“, „Našim“) | [P] 1.2 |
| 3 | **Karta tábora** | Termín, délka, místo, věk, cena a co zahrnuje, nástupní místo, stav (a pravdivé „zbývá N míst“), hlavní vedoucí s fotkou a telefonem, **zdravotnice jménem**, hlavní tlačítko, odkaz na platbu a storno v Pro rodiče. | `EventCard.astro`, `events/tabor-2027.json`, `team.json` (Marek s telefonem, Vendula), storno v `landing.json` → `proRodice` | termín, cena 2027, kapacita a volná místa, potvrzené „co je v ceně“, nástup 2027, fotka hlavního vedoucího, doba, kdy volat | [D] 2.1 (bezpečí 80 %, personál 73 %), [D, e-shopy] 1.4, [P] 1.3 |
| 4 | **Krátce o táboře** | Čtyři body: Dobrodružství, Malý rodinný kolektiv, Bez telefonů, Zkušený tým. Odkaz „Více o nás“. | `landing.json` → `oTabore.body`, `AboutCamp.astro` | — | [D] 2.1: méně obrazovek 67 %, vrstevníci 65 %, personál 73 %; [D] 2.2 |
| 5 | **Citace rodiče** | Jedna reference se jménem a rokem. Zobrazí se, až nějaká bude. | `Quote.astro`, `references.json` (prázdný) | **reference rodičů** | [D, e-shopy] 1.3, [P] 1.3 |
| 6 | **Výběr z alba** | Několik skutečných fotek z posledního tábora, odkaz na Fotogalerii. Bez karuselu. | `GalleryPreview.astro`, `gallery.json` (jen ukázky s `draft`) | **vybrané fotky** | [D, slabé] 1.3, [P] 1.2 |
| 7 | **Nejnovější aktualita** (volitelně) | Jedna, s datem. Ukazuje, že web žije. | 11 článků v `articles/` | rozhodnutí, jestli patří na minimální stránku | [P] 1.2 (Nielsen bod 8), 1.3 (aktuálnost) |
| 8 | **Patička** | Pořadatel, IČO, adresa, telefon a doba, kdy volat, e-mail, sítě, datum aktualizace. | `site.json` | doba, kdy volat; potvrzení `odRoku`; text o ochraně osobních údajů | [P] 1.3, 1.6; 2.4 |
| — | **Během tábora** (jen ve dnech tábora, pod hero) | Kdo je na táboře k zastižení, telefon, adresa pro dopisy a balíčky. | adresa pro poštu v `landing.json` → `proRodice` (`posta`) | kdo je k zastižení a na jakém čísle | [P] |

Proč právě takhle:
- **Sekce 2 a 3:** krátký úvod nad kartou splní rozhodnutí majitele a karta zůstane ve druhé obrazovce (1.1). Čtyři body přesunuté pod kartu nic neztratí. Odpovídají tomu, co rodiče chtějí, ale termín, cena a lidé jsou pro rozhodnutí naléhavější (2.1).
- **Zdravotnice na kartě:** bezpečí je pro rodiče faktor číslo jedna (2.1). Jméno zdravotnice je v `team.json` i v `landing.json`, na úvodní stránce ale dnes chybí: bod „Zkušený tým“ ji zmiňuje bez jména. Jeden řádek na kartě nic nového nevymýšlí.
- **Bez FAQ na úvodní stránce:** minimální stránce stačí cesta k odpovědím. Vedlejší tlačítko v hero a odkaz na platbu a storno na kartě vedou do Pro rodiče, kde jsou otázky z `faq.json`. Data o tom, že FAQ přímo na úvodní stránce zvyšuje konverzi, jsem nenašel.
- **Bez sekce o týmu:** `PRODUCT.md` tým přesunul na O nás. Na kartě stačí hlavní vedoucí a zdravotnice, přesto se data o personálu (2.1) projeví.

### 3.3 Tlačítka podle stavu

Dnešní `ctaFor()` odpovídá 1.5: jedno hlavní tlačítko a k němu vedlejší „Informace pro rodiče“. Popisky říkají, co se stane.

| Stav | Hlavní tlačítko | Kam vede | Poznámka |
|---|---|---|---|
| `pripravujeme` | „Zeptat se na termín“ | Kontakty | Nízký závazek, rodič nic nevyplňuje (1.3, hierarchie důvěry). Odběr upozornění „dejte mi vědět, až otevřete“ potřebuje sběr e-mailů, takže patří do 0.2. |
| `prihlasky-otevreny` | „Přihlásit dítě“ | `/prihlaska/` | Ve 0.1 je tam PDF ke stažení. Na úvodní stránce nic dalšího není potřeba, kroky po přihlášení patří na `/prihlaska/`. |
| `plno` | „Zapsat do pořadníku“ | `prihlaskaUrl`, jinak Kontakty | Pravdivý stav, žádná falešná naléhavost (`PRODUCT.md`). |

Nepřidávat tlačítka se stejnou vahou (třeba „Galerie“ nebo „O nás“ jako tlačítka v hero). Patří do menu nebo pod sekce jako odkazy (1.5).

### 3.4 První obrazovka a rychlost

- **Načítací stránku (P20) nedělat.** NN/g ji nedoporučuje (1.7) a odkládá zobrazení obsahu. Pomalé načítání se má řešit rozpočtem v `DESIGN.md` a měřením LCP na skutečném telefonu, ne zakrytím. [P] + [D] 1.7
- **Banner o cookies z ADR 0011** ukazuje informaci, kterou zákon nevyžaduje, protože web cookies nesbírá. Podle 1.7 a 1.8 má zabrat jen malou část obrazovky a nesmí překrýt hlavní tlačítko. Jestli se má na telefonu vůbec ukazovat, je na rozhodnutí majitele, výzkum ho jen označuje jako riziko. [P]
- **Pruh se zprávou a ovládání animací** zabírají na telefonu kus první obrazovky. Pruh je zavíratelný, to stačí. Jen nesmí odsunout hlavní tlačítko pod ohyb.
- **Měřit výsledek** bez cookies (ADR 0011) ze serverových záznamů: kolik návštěv úvodní stránky klikne na hlavní tlačítko a kolik na „Informace pro rodiče“. Teprve to ukáže, jestli pořadí funguje u našich rodičů. [P]

### 3.5 Načasování

Podle Google Trends (2.2) začínají nové rodiny hledat v lednu. Úvodní stránka musí mít termín, cenu a otevřené přihlášky nejpozději na začátku ledna 2027. Rodiče loňských táborníků se dají oslovit dřív; vlny přihlášek řeší návrh 0.2. [D] 2.2

---

## 4. Co jsem nenašel nebo neověřil

- **Mobilní eyetracking NN/g s čísly:** všechna čísla o ohybu jsou z desktopu.
- **Průzkum ACA o tom, podle čeho rodiče vybírají tábor:** stránky ACA s radami rodičům (acacamps.org) blokuje Cloudflare. Použil jsem jen článek Barstead 2013, který se otevřít podařilo. Tvrzení o akreditaci ACA proto nepoužívám. Český ekvivalent akreditace tábora jsem v prošlých předpisech nenašel.
- **Českou studii o tom, co rodiče na webu tábora hledají:** Home Credit a Ipsos 2026 zkoumali výdaje, ne kritéria výběru. Původní tiskovou zprávu jsem nenašel.
- **Plné texty** Richmond a kol. 2022 a McCole a kol. 2019 (403 a placený přístup): čerpám z abstraktů.
- **Data, že FAQ, galerie nebo aktualita na úvodní stránce zvyšují počet přihlášek:** u všech tří jde jen o praxi.

---

## 5. Doporučení

### 5.1 Pořadí sekcí úvodní stránky

1. Navigace a pruh se zprávou.
2. Hero: logo, slogan, termín, hlavní tlačítko podle stavu a vedlejší „Informace pro rodiče“. Bez načítací obrazovky.
3. „Dětský tábor Maledivy“: jen úvodní odstavec ze starého webu.
4. Karta tábora: termín, délka, místo, věk, konečná cena a co zahrnuje, nástup, stav, hlavní vedoucí s fotkou a telefonem, zdravotnice jménem, tlačítko, odkaz na platbu a storno.
5. Krátce o táboře: čtyři body a odkaz Více o nás.
6. Citace rodiče, až bude.
7. Výběr z alba: skutečné fotky, bez karuselu.
8. Nejnovější aktualita, pokud ji majitel na minimální stránce chce.
9. Patička.

Ve dnech tábora přibude pod hero blok Během tábora.

### 5.2 Co je potřeba od majitele

Nic z toho si web nevymyslí. Co chybí, se nezobrazí (`docs/obsah-chybi.md`).

1. **Termín tábora 2027** (`od`, `do`), ideálně do konce prosince 2026.
2. **Cena 2027** jako konečná cena. Když se něco platí zvlášť, tak i co.
3. **Co je v ceně** (`zahrnuje`): potvrdit nebo opravit tři dnešní body.
4. **Kapacita a volná místa**, jen pravdivá čísla.
5. **Nástupní místo 2027.**
6. **Fotka hlavního vedoucího** (případně i zdravotnice) pro kartu.
7. **Doba, kdy volat** (`site.json`, `kontakt.doba`).
8. **Reference rodičů** se jménem a rokem, se souhlasem. Pomůže i odkaz na veřejné recenze mimo web (Google, Facebook), pokud nějaké jsou.
9. **Výběr fotek** z posledního tábora do alba.
10. **Znění textu pod hero:** opravená verze z `landing.json`, nebo původní ze starého webu (P22).
11. **Slogan:** „…nemusíte na konec světa“, nebo „…nemusíte až na kraj světa“ (P8).
12. **Kvalifikace zdravotnice**, pokud ji chce na webu uvést (§ 11 odst. 1 písm. a zák. 258/2000 Sb. vyjmenovává možnosti).
13. **Výpis z rejstříku trestů** od vedoucích od roku 2027: potvrdit, jestli to smí web uvést jako fakt.
14. **Od kterého roku spolek funguje** (`odRoku`, dnes 2022, k potvrzení).
15. Jestli spolek má **pojištění** nebo **podporu** (město, kraj, MŠMT), kterou smí web uvést. Starý web nic takového neuvádí.
16. **Aktualita na úvodní stránce:** ano, nebo ne.
17. **Blok Během tábora:** kdo je na táboře k zastižení a na jakém čísle.

### 5.3 Co patří až do verze 0.2

- **Přihláška online** místo PDF: potvrzení s časovou osou „co bude dál“, tlačítko podle § 1826a OZ, předsmluvní informace a ČOI (`pravo-prihlasky-a-tabory.md` § 4.9). E-shopová data říkají, že povinná registrace účtu odradí 18 % a složitý formulář 17 % ([Baymard](https://baymard.com/lists/cart-abandonment-rate)), proto **přihláška bez účtu**, jak už plánuje `PRODUCT.md`.
- **„Dejte mi vědět, až otevřete přihlášky“**: sběr e-mailů potřebuje server, souhlas a odhlašování.
- **Vlny pro rodiče loňských táborníků** a pořadník s náhradníky (`docs/superpowers/specs/2026-11-09-prihlaska-0.2-design.md`, zatím neschváleno). Na úvodní stránce se pak projeví jen tlačítkem a štítkem stavu.
- **Živé „zbývá N míst“** z databáze. Ve 0.1 je to ruční číslo v JSON a nové sestavení.
- **Feed z Instagramu** v bloku Během tábora (`PRODUCT.md`).
