# Koláž do hloubky: světlo, hardware, identita a pohyb — návrh

Datum: 2026-11-08. Stav: **schváleno 2026-11-08** (majitel: „ok“, všechny otázky § 8 podle doporučení). Navazuje na `DESIGN.md` (materiály, lift, okraje, páska, instax) a na šest kol vizuálních review papírové vrstvy (commity `0a46d46`, `ea2fdb2`). Tento dokument říká, _co_ a _proč_; implementační plány vzniknou po schválení, jeden na fázi.

## 1. Záměr

Papírová vrstva (listy, karton, okraje, páska, instax) obstojí i pod lupou. Co jí chybí, je **fyzika celého stolu**: stůl sám nemá strukturu papíru, hloubka vzniká jen stínem pod každým kusem a ne vztahem mezi kusy, na stole leží jen papír (žádné kovové a plastové drobnosti, které na skutečném kreativním stole vždycky jsou), písmo je hladký vektor místo fixy, logo neexistuje a nic neodpovídá na dotek. Návštěvník má mít pocit, že se dívá na skutečnou koláž na stole pod jednou lampou, a že když na něco sáhne, papír se pohne tak, jak by se pohnul doopravdy.

Zpětná vazba majitele, ze které návrh vychází (8. 11. 2026): pozadí nemá papírovou strukturu; hrát si s prvky zvýrazňujícími 3D (hlavně světlo a stíny); průtrh v pozadí s modrým papírem pod ním je „cool“, přidat vnitřní stín a vymyslet další podobné nápady; animace jsou důležité hlavně u interaktivních prvků; karton vypadá skvěle; světlo dělá hodně, lampičky a kartonové slunce musí fungovat správně; nepapírové prvky (sešívačka, barevné sponky, cvočky, špendlíky, izolepa, výraznější washi); písmo s texturou fixy, hlavně nadpisy; logo jako černý sprej na kartonu s bílými okraji; referenční fotky ovladače dronu s telefonem a GoPro zepředu i zezadu.

## 2. Cíle, ne-cíle, anti-cíle

**Cíle**

- Stůl čte jako papír na vzdálenost paže: reliéf se světlou a stinnou stranou, ne pixelové zrno.
- Jeden světelný kontrakt: každý odlesk, zkosení, stín a fazeta na stránce se odvozuje z tokenů `--light-*`; nic nemá úhel napevno. Lampa nebo noc jsou pak jen jiná sada tokenů.
- Hloubka mezi kusy: vnitřní stín průtrhu, stín podle rozdílu výšek, ohnutý roh, páska překlenující schod.
- Knihovna „hardware“: špendlík, sponka, výraznější washi hned; sešívačka, cvoček, izolepa později. Pravidla, kolik a kde.
- Ovladač dronu a GoPro čtou jako skutečné předměty z referenčních fotek, bez značek.
- Logo jako sprej na kartonu s bílým okrajem, nadpisy s texturou fixy, obojí deterministicky při buildu.
- Katalog interakcí: co se hýbe, jak dlouho, kolem čeho, bez JS mimo hero.

**Ne-cíle (teď)**

- Noční osvětlení a lampy se nestaví, jen se navrhuje tokenový kontrakt, aby šly přidat.
- Sekční nápady (trhací lísteček, děrovaná karta, pohlednice) se nestaví v labu; patří do fáze 2 při skládání landing page. Zde dostávají pravidla.
- Skutečné fotky z tábora, překreslení hero tvarů, subsetting fontů zůstávají odložené jako dřív.

**Anti-cíle (selhání, i kdyby to technicky fungovalo)**

- Kýč: víc než dva druhy hardware na obrazovce, lesk na všem, grunge sprej s kapkami, hatchovaný fix.
- Papírnictví místo tábora: hardware, které přebije fotky a fakta.
- Falešná urgence nebo efekt na faktech (cena, termín, kapacita zůstávají na plochém papíru).
- Cokoli, co rozbije rozpočet (CSS ≤ 25 kB gzip, obrázky nad ohybem ≤ 250 kB, 0 kB JS mimo home) nebo pravidla R1–R7.

## 3. Omezení (převzatá, platí pro vše níže)

Astro 7 statické, vanilla CSS, GSAP jen hero. Barvy a radius jen z tokenů (nové tokeny nejdřív do YAML `DESIGN.md`). Žádná animace `filter`/`mask`/`clip-path`/`box-shadow`. Blur ≤ 10 px na pohyblivém. Lift 4–5 statický. Text jen na papíru, fotky nikdy přímo na kartonu, nejvýš tři materiály na obrazovku. Stín vždy teplý hnědý ze dvou vrstev. Textury šedé, centrované na 0x80, `hard-light`, CC0 s původem v `SOURCES.md`. Žádný runtime SVG filtr na velkém nebo pohyblivém prvku; vše generované je deterministické a commitované. Česká diakritika v každém písmu. Žádný WebGL, Lottie, 3D engine.

## 4. Rozhodnutí

### 4.1 Stůl a sheet: reliéf místo zrna

**Diagnóza.** Současný stůl ukazuje při síle 0,12 jen gaussovský speckle (pixelové zrno), formace papíru je utopená. Reliéf skutečného papíru je ve středních frekvencích (hrbolky 4–12 css px) a čte se jen díky tomu, že má osvětlenou a stinnou stranu. `hard-light` na krémové (hodnoty kolem 250) umí jen ztmavovat, světlá strana hrbolků neexistuje. Stůl a list jsou navíc stejná barva.

**Rozhodnutí**

- Stůl ztrácí speckle úplně. Má **formaci** (pomalé mramorování, SD 6, dlaždice zobrazená na 701 px, aby perioda nebyla násobkem 512 px) a **reliéf** vykreslený jako světlo a stín, ne jako šeď: z výškové/normálové mapy se při buildu spočítá Lambertovo stínování pro denní vektor světla, high-pass r 24 px, normalizace na SD 10, rozdělení na dvě alfa dlaždice `relief-shade` a `relief-light` (WebP q60, odhad ≈ 30 kB každá). Na stránce jsou to dva maskované plné pseudoelementy `body::before/::after`: stinná v `--shadow-rgb` (α 0,09), světlá v nové `--light-rgb` (α 0,55). Očekávaná modulace stolu SD ≈ 2,5 úrovně, vrcholy ±6.
- **Stůl dostává vlastní token `paper-table`** ≈ `#F8EED6` (85 % cream + 15 % sand, o ~3 % tmavší než cream). Krémový list se od stolu odliší tónem i hrubostí (hrubý kreslicí papír pod hladkým psacím), a světlé hrbolky mají kam svítit. _Otázka majitele č. 4._
- **Sheet** (`.sheet`, text) zůstává hladší: grain 0,20 (z 0,25) a reliéf na poloviční amplitudě (shade 0,035, light 0,25; vrchol ≤ 4,5 úrovně, rozpočet 2 % pro text platí). Jsou to dva různé papíry; `DESIGN.md` dostane větu, že „jedna textura“ znamená jednu texturu na kus. **Reliéf dostávají jen dvě plochy: stůl a budoucí velký list s obsahem `.sheet`** (komponenta vznikne ve fázi 2; v labu ho zastoupí jeden celošířkový cream list). Karty, štítky, parchment, deep a ostatní `Paper` zůstávají u samotného grainu: dvě maskované vrstvy navíc na každé kartě by stály vrstvy i CSS a alfy jsou laděné jen pro cream.
- **Reliéf je zapečený pro denní světlo a je výjimkou z kontraktu § 4.2.** Mikroreliéf papíru v těchto amplitudách (±6 úrovní) nečte směr; fixture s obráceným světlem kontroluje stíny, zkosení, odlesky a stínování páček, ne dlaždici stolu. Totéž platí pro `flute.svg` (stínované oblouky vlny). Kdyby noční světlo přišlo z jiné strany než zleva, generátor přidá zrcadlenou sadu dlaždic volenou třídou na `html`; teď ne.
- Na stole v produkci text neleží. V labu leží popisky přímo na stole: lab si je položí na štítky, nebo to zůstane výjimka labu (moje volba: výjimka labu, aby se nezvětšoval).
- **Zdroj reliéfu:** nejlépe vlastní sken tří papírů na stolním skeneru (300 dpi, kreslicí/akvarelový, recyklovaný, kraftová obálka; skenerová lampa dává přesně to boční světlo, které potřebujeme; licence vlastní). Náhrada: CC0 `3dtextures.me Watercolor Paper 001` nebo `ambientCG Paper001` včetně normálové a displacement mapy. Fallback: generovaná fBm výška (buňky 6/14/40 px) stejnou Lambertovou cestou. _Otázka majitele č. 3._

### 4.2 Světelný kontrakt

Jedno směrové světlo na scope. Poloha slunce v hero (klidová, při buildu) určuje `--light-x/--light-y`; `--light-dx/--light-dy` = normalizovaný vektor od slunce ke středu stránky s |dx| ≥ 0,4 (stín nikdy svislý). Světlo je _za_ sluncem, kartonové slunce je tedy osvětlené na levé horní hraně a vrhá stín jako každý papír. Tokeny světla se nikdy neanimují (slunce při scrollu odjíždí, světlo ne).

Nové tokeny na `html[data-lighting='day']`: `--light-rgb: 253 252 247` (= paper-gloss), `--light-gloss: 1`, `--light-length: 1` (násobí každé ambientní D; nízký měsíc nebo lampa prodlouží). Odvozené hodnoty se deklarují na `*, ::before, ::after` stejně jako lift tokeny, aby je lokální přepis `--light-dx/dy` přepočítal u kusu: `--light-angle: atan2(dx, −dy)` (≈ 147°, nahrazuje všech `135deg`), `--light-angle-local` = `--light-angle` minus náklon kusu, `--spec-x/--spec-y` = střed − L × 22 % (odlesk na kopulích a drátech), `--face-left/--face-bottom` = 0,78 ± 0,2·L (fazety kartonu; dnes 0,9/0,62, nově 0,89/0,61), `--lift-shift` = −2 px × L (hover posouvá kus _ke světlu_, ne nahoru).

**Audit napevno zapsaného světla (opraví se hned):** plastový spád a odlesk skla `135deg`, tři `inset 1px 1px` zkosení, instax stín `to bottom right`, catch-light objektivu s `+30 %` fudge, světlý steh tlačítka `-0.4px -0.4px`, fazety kartonu `brightness(.9/.62)`, všechna literální `rgb(255 255 255 / …)` → `color-mix` nad `--paper-gloss`/`--light-rgb`.

**Lokální světlo (návrh, nestaví se):** třída `.lit-by` přepisuje `--light-x/y/dx/dy/rgb/length` pro svůj podstrom (`--lamp-*`), takže papírová lampička nad kartou osvětlí kartu. Noc = jedna statická ztmavující vrstva přes stránku (deep ≈ 0,35) s radiálními dírami v masce v místech lamp + `.lit-by` tokeny pro osvětlené kusy. Ve dne jsou lampičky nezapnuté rekvizity. Lab dostane fixture sekci s `--light-dx: -.55`, kde se musí obrátit každý stín, zkosení, odlesk a stínování páček.

### 4.3 Hloubka mezi kusy

- **Průtrh (rip) s vnitřním stínem — hned.** Utržený stůl je _horní_ vrstva; jeho hrany přivrácené ke světlu (vlevo nahoře díry) vrhají stín dovnitř na modrý papír, hrany vpravo dole jsou osvětlené a ukazují světlé vlákno (lem). Stavba bez samostatného „víka“, stůl zůstává skutečné `body`, žádný šev textury: tři vrstvy používají tutéž masku díry dvakrát s `mask-composite: subtract` (plus `-webkit-mask-composite: source-out`). Posun díry o +L × 3,5 px nechá levý horní srpek = stín α 0,40 (druhý srpek +L × 8 px, α 0,14 fakuje rozostření); posun o −L × 2,5 px nechá pravý dolní srpek = lem `--edge-rim-color` s `fibre`. Papír pod dírou má `inset 0 0 28px shadow/.2` (zapuštění). Masky `rip-{1,2,3}.svg` generuje `generate-edges` (torn fBm podél uzavřeného obrysu). Obsah _zastrčený pod okraj_ (karta, kterou díra ořízne a srpek na ni padne) je nejsilnější jednotlivý cue na stránce; cokoli křížící okraj musí mít lift ≥ 3 a ležet mimo podkladovou vrstvu. Limity: jeden průtrh na stránku, srpek ≤ 4 px, α ≤ 0,40 na deep a ≤ 0,25 na světlém. Současná „koláž: list na hlubině“ v labu se přestaví na průtrh se zastrčenou kartou.
- **Relativní lift (`onLift`) — hned.** Délka stínu vychází z rozdílu výšek k _příjemci_, ne z absolutní výšky: fotka lift 3 na kartě lift 2 vrhá stín Δ1. `lift` dál řídí z-order a depth; komponenta volí stínovou třídu `lift-{Δ}`. Přesahuje-li kus přes stůl víc než 25 %, platí Δ ke stolu.
- **Ohnutý roh (dog-ear) — hned, na jednom kusu.** `cutOutline` dostane volbu `cornerOff`; `::after` je trojúhelník rubu (`color-mix(paper 70 %, paper-rim)`, spád od ohybu stín 0,12 k špičce světlo 0,25), `::before` stín pod špičkou posunutý o L × 2 px. Jen na rohu _odvráceném_ od světla (ve dne vpravo dole). Jeden na obrazovku, nikdy na kartě turnusu ani formuláři.
- **Páska překlenuje schod — hned.** Hrana fotky leží v polovině výšky pásky; pás 46–58 %: světlo 0,25 na 50 % (stan), stín 0,12 na 54 %.
- **Později:** přehyby a rýhy (dopis, mapa; panel 1 + 0,03·(n·−L), rýha 0,5 px světlá + 0,5 px stinná), slepotisk/emboss (pečeť, „2027“ na dopise, logo na 404; nikdy na body textu), tloušťka stohu (2–3 kopie za vrchním kusem, ±0,6°, +L × 1,5/3 px, lift 0; odkaz „všechny fotky“ a obálka dokumentů), protiotočení stínu u lift 5 s `tilt-lg`, pravidlo „co se otáčí nepřetržitě, má lift ≤ 1“ (paprsky slunce).

### 4.4 Hardware („fasteners & hardware“)

Hardware **není materiál**; je to třída doplňků s vlastním stropem: **≤ 2 druhy a ≤ 6 kusů na obrazovku**, washi se počítá jako druh. Každý kus drží ≥ 12 px od ovládacích prvků. Hardware je **netečné**: na hover se hýbe papír, ne špendlík.

Nové YAML tokeny: `metal-steel #A8A196`, `metal-steel-dark #6E675E` (teplá ocel), `metal-brass #A88552` (antická mosaz, chroma pod kraftem, nikdy nesoupeří s CTA). Barvy sponek a špendlíků jen z existujících: coral, sea, palm, deep, wine. **Nikdy sun.**

| Kus                         | Stavba                                                                                                                                                                                                             | Lift         | Kde                                                  | Max                                                                              |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------ | ---------------------------------------------------- | -------------------------------------------------------------------------------- |
| **Špendlík** (hned)         | statický wrapper > elipsa stínu v L × 10 px + stínová linka jehly od lemu hlavičky (`rotate: atan2(dy,dx)`) > hlavička 12 px (barevný plast, kopule `radial-gradient(at --spec-x --spec-y)` tvrdý bod 1 px + spád) | 4 (statický) | fotka na stole/korku, oznámení                       | 4                                                                                |
| **Sponka** (hned)           | inline SVG smyčka: tělo 1,6 px v barvě (PVC) nebo ocel, odlesk 0,5 px `--light-rgb` posunutý o −L × 0,6 px, vnitřní smyčka přes `<clipPath>` jen mimo papír; `filter: var(--lift-1)` (malý, statický)              | 1            | fotka vedoucího přicvaknutá k dopisu, dokumenty      | 3                                                                                |
| **Washi výraznější** (hned) | šířka 40–50 % (dnes 28–40), α skupiny 0,7; tón `color-mix(var(--washi) 55 %, var(--tape-color))`; potisk v tmavším tónu: tečky (1,2 px / 7 px), šikmé proužky, vlnky                                               | 0, bez stínu | fotky, rohy listů přilepené ke stolu                 | na stránku seedované 2–3 tóny ze sea / coral / palm / sand; čistá rýžová zůstává |
| **Kolíček** (existuje)      | + 2 linky letokruhů a odlesk hrany přes `--spec`                                                                                                                                                                   | 1            | prádelní šňůra                                       | —                                                                                |
| Sešívačka/svorka (později)  | span 14 × 2 px, `linear-gradient(--light-angle)` ocel → tmavá, světlá linka 0,5 px na osvětlené hraně, `--sheet-lift-0`, seed ±3–12°                                                                               | 0            | papír na papíru (útržek citace, roh dokumentů)       | 2 na kus                                                                         |
| Cvoček (později)            | kopule 10 px, mosaz, `--sheet-lift-1`                                                                                                                                                                              | 1            | spojení papírů (zastávky časové osy, mapa)           | 4                                                                                |
| Izolepa PVC (později)       | neprůhledný pruh deep/coral/palm-dark/ink, lesklý pás podél osy v `--light-angle`, `plastic` dlaždice 15 %, konce rovně střižené nebo _natažené_ utržení (zúžení 15 %, `pvc-{1,2}.svg`), `--lift-0`                | 0            | **jen karton** (notifikační pruh, 404, cookie lišta) | 2 na stránku                                                                     |

Typ `Fastener` fotek: `'tape' | 'washi' | 'peg' | 'pin' | 'clip' | 'none'`. Svorka a izolepa jdou na nový prop `fastener` jen u `Paper` (svorka skrz lesklý tisk vypadá jako poškození, izolepa patří do dílenského rejstříku). _Otázka majitele č. 5 (mosaz, izolepa)._

Upřesnění po kontrole stavitelem:

- **Čistá rýžová páska `tape` se nemění** (šířka 28–40 %, α 0,55, pigment `--tape-color`, šest kol ladění platí). Nová šířka 40–50 %, α 0,7, tóny a potisk patří **jen typu `washi`**.
- **Do stropu „≤ 2 druhy“ se počítají druhy upevnění včetně pásky a kolíčku**; `tape` a `washi` jsou jeden druh („páska“). Galerie na šňůře používá záměrně jeden druh (kolíčky), takže vedle ní zbývá místo pro jednu přilepenou fotku nebo špendlík; sponky patří k dopisu a dokumentům, ne do galerie. Test labu počítá druhy podle tříd `fastener-*` a `hw-*` v jedné sekci.

### 4.5 Nápady „out of the box“ pro sekce (pravidla teď, stavba ve fázi 2)

Zvažováno osm (průtrh, trhací lísteček s telefonními ústřižky, děrovaná karta s kroužky, pohlednice s perforovanou známkou a razítkem, kulaté okénko v listu s fotkou, odloupnutý roh listu s navy patičkou pod ním, korková nástěnka, papírový kotouč na cvočku pro den). Odmítnuto: červená nit mezi špendlíky (konspirační nástěnka), trhací lístek „zbývá 7 míst“ (falešná urgence a efekt na faktu), žlutý lísteček post-it (žlutá jen CTA, kancelář).

| Nápad               | Sekce                              | Co dává                                                             | Stavba                                                                                                                                                              | Pravidla                                                                                      |
| ------------------- | ---------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| **Průtrh**          | 8 Příběh ročníku                   | dítěti „tajný svět pod stolem“; jediná sekce, která smí být hlasitá | § 4.3; pod ním deep nebo tematický papír, karta příběhu zastrčená pod okraj                                                                                         | 1 na stránku; nikdy přes fakta ani CTA                                                        |
| **Trhací lísteček** | 16 Chci do týmu (i kontakt)        | každý český rodič ho zná; lidské a místní                           | parchment s řadou perforace (`pinking`/perforace), každý ústřižek je skutečný `mailto:` ≥ 44 px otočený o 90° v Nunito, 1–2 seedované už utržené (torn maska + lem) | nikdy u kapacity nebo ceny; utržené ústřižky neznamenají nedostatek; e-mail i jako běžný text |
| **Děrovaná karta**  | 13 Pro rodiče                      | klid „školního šanonu“ pro věcnou část, žádný efekt na textu        | 2–3 díry v okraji (maska + vnitřní srpky 1,5 px jako u průtrhu), jedna výztužná samolepka kroužku (lem, lift 0)                                                     | díry jen v okraji ≥ 24 px od textu                                                            |
| **Pohlednice**      | 5 Citace rodiče („pošta pro děti“) | děti znají táborovou poštu; citace je vzkaz                         | cream karta `cut`, dělený rub; známka = mini palma s maskou kulaté perforace; razítko pošty = linky ink-soft (počítá se jako jedno razítko)                         | ≤ 2 razítka na obrazovku; linky razítka mimo text                                             |

Okénko a kotouč jdou do tematické vrstvy později.

### 4.6 Rekvizity: ovladač dronu a GoPro

- Nový token `--rounded-device: 7cqi` a `--rounded-device-screen: 5.4cqi` v `tokens.css` (YAML je v px, roh skutečného telefonu nebo kamery je 14–17 % kratší strany a musí škálovat s předmětem; věta do § Shapes). `.m-drone` a `.m-gopro` se stávají `container-type: inline-size; inline-size: 100%` jako instax.
- **DroneShot = telefon ve svorce na kompaktním ovladači.** Svorka (graphite-dark, `rounded.soft`), telefon 84 × 43,6 cqi s bezelem 1,6 a obrazovkou 2:1, tělo ovladače pod ním (graphite, skutečné zaoblené spodní rohy, nikdy oříznuté rovně), dvě páčky (jamka Ø 15 s vnitřním stínem na osvětlené straně, konkávní čepička Ø 9 světlá na _odvrácené_ straně, odlesk lemu), dva knoflíky Ø 3,5 a čtyři LED Ø 1,1 v `paper-palm` 0,8 bez záře (statické „plná baterie“). Žádná značka. Fotka `object-fit: cover` do 2:1 s novým propem `objectPosition`. Silueta je sjednocení tří zaoblených boxů, tedy tvar: `filter: var(--lift-N)` na `.m__lift`, box-shadow rámu vypnutý; kontakt telefonu s ovladačem jako jeden inset na horním lemu těla. HUD zůstává letový (rohy, křížek, kompas) s inkoustovým podtahem 2 px / 35 % pro čitelnost nad oblohou. Fotka klesne ze ~77 % na ~46 % plochy figury, rámeček se používá ~1,25× širší než instax. _Otázka majitele č. 6 (barva ovladače)._
- **GoProShot = pohled zezadu, bez objektivu.** Pouzdro graphite s `--rounded-device`, skleněný panel inset 3,5 (graphite-dark, `--rounded-device-screen`), obrazovka 4:3 76 × 57 cqi s `rounded.soft`, volitelná spoušť na horní hraně a dvě tenké fazety tloušťky (levá osvětlená, spodní stinná, 2,5 cqi) stejnou technikou jako karton. Stín: obdélník, `box-shadow: var(--sheet-lift-N)`. HUD nahrávací: baterie vlevo (7 × 3,6 cqi, obrys 1 px, výplň 70 %, paper-gloss 85 % s podtahem), červená pilulka REC uprostřed (výška 6 cqi, `rounded.pill`, `paper-coral`, číslice „00:01“ s výškou verzálek 3,2 cqi), nahrávací tečka na panelu Ø 1,8 cqi s odleskem 0,3 cqi ke světlu. Nic nebliká. **Číslice jsou SVG cesty**, `aria-hidden`, žádné textové uzly (moje rozhodnutí: pravidlo „bez textu“ v `DESIGN.md` se mění na „bez slov a značek; číslice jako piktogram“). Zelená se vynechává, pilulka je jediný akcent. Oba přístroje mluví jiným jazykem: dron letový HUD, GoPro nahrávací.
- **Referenční geometrie** (fotky majitele leží mimo git v `research/refs/`: `drone-controller-phone.png`, `gopro-front.png`, `gopro-back.png`; jsou to cizí produktové fotky, do repa se necommitují). Ovladač: telefon na šířku sedí ve svorce uprostřed horní hrany; svorka je pružinový držák široký asi 30 % těla, s krátkými čelistmi přes horní hranu telefonu. Tělo ovladače je asi stejně široké jako telefon, zaoblený obdélník s mírnými úchopovými boulemi v dolních rozích; páčky leží v horní polovině těla u levého a pravého okraje, mezi nimi uprostřed dvě malá tlačítka a pod nimi řada čtyř zelených LED; další dvě tlačítka (návrat domů vlevo, funkce vpravo) jsou pod páčkami. GoPro zezadu: dotyková obrazovka vyplňuje téměř celou zadní plochu s úzkým černým panelem kolem, nahrávací červená tečka vlevo nahoře na panelu, spoušť na horní hraně vpravo (z pohledu zezadu), HUD: baterie a čas vlevo nahoře, červená pilulka s časem uprostřed nahoře, procenta a baterie vpravo nahoře. GoPro zepředu (nepoužívá se jako rámeček, jen pro jazyk tvaru): malá obrazovka vlevo, velké hranaté pouzdro objektivu vpravo, logo a čtyři čtverečky vlevo dole, červená LED nahoře uprostřed.
- Společný recept plastu a skla: spád v `--light-angle-local`, zkosení `inset calc(dx*1.2px) calc(dy*1.2px)`, sklo = _celá_ přední plocha telefonu / panel GoPro (jeden hotspot z `--light-x/y`, stín lemu na osvětlené straně), bez instaxového lakového pruhu (obrazovka a křídový tisk jsou různé materiály).

### 4.7 Identita: logo a fixové nadpisy

**Logo: sprej na bílém štítku na kartonu (varianta A).** Příběh: dítě nastříká nápis přes šablonu na bílý papír, vystřihne ho nůžkami kolem celého slova a nalepí na kousek kartonu. Bílý okraj má fyzické vysvětlení, používá existující `cut`, `Cardboard` a pravidlo „text jen na papíru“; přestřik zůstává uvnitř štítku (tmavá mlha na bílém, končí před střihem), takže je to kreativní stůl, ne street-art. Kontrast inkoust/štítek 15,8 : 1 (přímo na kraftu jen 6,35 : 1 a mlha by zmizela v hnědé). Alternativy pro lab: B utržená deska s bílým linerem a sprejem přímo na kartonu (v malé velikosti se rozpadá), C šablonové můstky s halo na kraftu (vojenská bedna), D vektorový bílý obrys `paint-order` (plotrový vinyl). _Otázka majitele č. 1._

- Ostrá šablonová hrana + mlha vně, ne měkký sprej z ruky (palmu v „I“ z ruky nenakreslíš, v navigaci se rozmaže). **Bez kapek** (deska leží na stole, stříká se shora; kapky = graffiti). Barvy: sprej `ink`, štítek `paper-rim`, obojí čte generátor z `DESIGN.md`.
- Zdrojové logo (`../dt-maledivy-demo-frontend/images/logo.svg`) je dvouřádkový lockup „DĚTSKÝ TÁBOR“ / „MALEDIVY“ s palmou v I a figurkou v A, auto-trace s drobnými výstupky, které je třeba vyčistit (mlha by je zvýraznila). **Čištění dělá generátor automaticky**, ne ruka: odstranění ostrůvků < 0,05 % plochy a morfologické otevření s poloměrem 0,004 H (pod měřítkem šablonových rohů i listů palmy; test hlídá, že plocha glyfů se změní o < 1 % a mezery mezi listy palmy zůstanou). Vyčištěný master se zobrazí v `lab/brand` vedle originálu; ruční zásah do značky jen na přání majitele. **Navigace ukazuje jen MALEDIVY** (horní řádek by měl < 12 px), hero celý lockup. _Otázka majitele č. 2 a 7._
- Čísla (H = výška verzálek): hrana smoothstep ±0,006 H; výplň 0,93–1,0 se skvrnami ~0,4 H a 1,5 % dírek; jemná mlha 0,10·exp(−d/0,4λ); speckle 0,35·exp(−d/λ), λ = 0,025 H, useknutý ve 4λ; tečky r 0,003–0,009 H, α 0,55–1; okraj štítku m = 0,14 H hero / 0,20 H nav; čistý bílý pás u střihu m − 0,10 H; grain štítku 0,35.
- Pipeline `tools/generate-logo.ts` (sharp jako ostatní generátory, pevný `LOGO_SEED`): rasterizace na 3600 px, rozdělení řádků podle bounding boxů, odstranění ostrůvků < 0,05 %, SDF (Felzenszwalb), silueta štítku = dilatace o m + uzavření r 0,22 H + vyplnění děr + marching squares + Douglas–Peucker 0,03 H (rovné nůžkové tahy) + rohy a zářez z `tools/lib/cut.ts`, sprej dle vzorců ořezaný štítkem, kompozice inkoust nad grainovaným `paper-rim`, lanczos3 a AVIF q55 + WebP q70 s alfou. Výstupy `public/brand/logo-nav-{240,480,720}`, `logo-hero-{600,1200,1760}`, `src/assets/brand/logo.generated.json`, `logo-flat.svg` (OG, tisk, favicon). Rozpočet: nav ≤ 10 kB AVIF / 16 kB WebP; hero ≤ 40 kB AVIF / 65 kB WebP. Proč rastr, ne SVG: ~10 000 teček by bylo ≥ 300 kB a obrys by kopíroval každé písmeno.
- Umístění: nav štítek 46 px vysoký na desce ≈ 236 × 58 px uvnitř 72 px pruhu, `--edge-cardboard: 3px` (5 px na 58 px desce je příliš), deska tilt-sm +1,25° (opačně než CTA), štítek tilt-xs opačné znaménko, lift 1; deska **lift 3** (lift 4 na pruhu lift 2 plave; řádek Cardboard v `DESIGN.md` se mění na „lift 3–5“). Hero: deska `clamp(18.75rem, 62vw, 52rem)`, padding 3,5 %, lift 4 statický. Na tmavém se nic nemění, deska je předmět (`.on-dark` gain 1,6; kraft na deep 4,28 : 1). Žádné světlo zapečené do obrázku: deska zůstává komponentou `Cardboard`, stín a fazety čtou tokeny.
- Přístupnost: `<img alt="Maledivy">`; v hero případně `<h1><img alt="Dětský tábor Maledivy" fetchpriority="high"></h1>` s preloadem (LCP se stává tento obrázek).
- Testy: vitest na generátoru (determinismus, průměrná α inkoustu ≥ 0,92, vnější pás 0,03 H ≥ 95 % paper-rim, hustota mlhy klesá a za 0,10 H je nula, žádný inkoust pod glyph boxem + 0,12 H, mezery mezi listy palmy ≥ 60 % bílé, průměr štítku ±2 úrovně od paper-rim, kontrasty přes `contrast.ts`, velikosti souborů); Playwright na nové `lab/brand` (varianty A–D na cream nav, sky hero, deep; img má alt a načetl se; deska se vejde do 72 px; 12 bodů těsně za polygonem štítku světlejších než deska; snapshoty).

**Nadpisy s texturou fixy (Caveat Brush, display-\*).** Přístup `background-clip: text`: spodní plná výplň ink-navy, nad ní generovaná dlaždice „fixových tahů“ v `hard-light`, nad ní navy závoj udávající sílu, vše ořezané glyfy. Text zůstává textem.

- **Plný navy lem** `-webkit-text-stroke: 0.012em` + `paint-order: stroke fill`: fix je tmavší na okrajích tahu a pruhovaný uvnitř; bez lemu to vypadá jako vzorová výplň. Zesílení 0,006 em na stranu (~5 % dříku) čte jako vsáknutí inkoustu, ne faux bold.
- **Dlaždice jen zesvětluje** (hodnoty 0x80–0x90, rozptyl 16 úrovní, průměr 0x83–0x86, ≥ 70 % pixelů ≤ 0x82): na navy je ztmavující polovina neviditelná a posouvala by průměr. Kontrastní matematika: nejhorší pixel ≥ 7 : 1; vázaný případ je parchment s grainem −3 (10,7 → 7,0), tedy ΔL ≤ 0,036; při +16 (p99) vychází 7,09 : 1 na parchmentu a 8,15 na cream, průměrná ztráta 12,3 → 10,9 (~11 %, v rámci „textura ubírá 10–25 %“). Síla podle velikosti: hero/lg 1,0, md 0,8, sm 0,5.
- Dlaždice `marker-1024.webp` (nový druh `marker` v `generate-textures`): 1024² bezešvá, zobrazená na **8 em** (tahy škálují s písmem), ~900 tahů ve svazcích 3–6 (opotřebený hrot) 0,02–0,03 em od sebe, délka 0,3–0,9 em, šířka 0,012–0,03 em, gaussovský průřez, směr 82° ± 12° (sklon tahů Caveat Brush; příčky dostanou příčné tahy = suchý štětec, přijímáme), suché skvrny 15 % plochy +2…5; WebP q60 ≤ 28 kB; `--marker-offset` ze seedu 0–8 em na obě osy.
- Žádný runtime `feTurbulence` ani na statických nadpisech (druhé chvění vedle vlastního chvění písma = kýč, px displacement neškáluje s fluidní velikostí, iOS Safari, R7). Žádný text-shadow bleed (i 0,6 px čte jako rozostření). Co CSS neumí a říkáme to rovnou: tmavší inkoust v překryvu tahů, hromadění na koncích, tahy podél směru každého tahu (COLRv1 by uměl, Safari ne).
- Poznámky (Caveat 600) **bez** grafitové textury (tahy 2,5 px → šedá kaše, tenké písmo potřebuje ≥ 9 : 1). Body a `ui` čisté. Výjimky `.flat-ink`: nadpisy na tmavém papíru (bílý fix je krycí lakový popisovač), `.stamp`, `theme-word`, čísla na kartě turnusu.
- CSS: `@supports (background-clip: text) and (paint-order: stroke fill)`, padding 0,25 em / 0,1 em se záporným marginem (háčky a dolní dotahy při line-height 1 jsou mimo řádkový box), první vrstva plná navy (vykreslí se v prvním snímku, LCP nečeká na dlaždici), `::selection` s cream výplní, `forced-colors` vypíná. Fallback bez podpory: plný `color`. Cena ~0,8 kB gzip + dlaždice.
- Testy: vitest na dlaždici (determinismus, bezešvost, min ≥ 0x7F, p99 ≤ 0x90, průměr, podíl plného inkoustu, směrová autokorelace ≥ 3×, velikost, kontrast nejhoršího případu přes `contrast.ts`); CSS test (průhledná výplň jen v `@supports`, žádný filter/animace na nadpisech); Playwright (pixelové sondy na Ř, ď, ů, ý při display-hero, forced-colors, výběr textu, snapshoty).

### 4.8 Pohyb interaktivních prvků

**Principy**

1. Interaktivní kusy leží na liftu ≤ 2 a na hover jdou na ≤ 3. Fotky otevírající lightbox leží na liftu 2; dekorativní přilepené fotky zůstávají na 3 a jsou netečné („žádný hover efekt na každé kartě“).
2. Hover posouvá kus **ke světlu** (`--lift-shift` ≈ −1,1, −1,7 px), ne svisle: kus se odděluje od stínu ve směru, kterým stín roste.
3. **Upevnění je osa otáčení.** Hardware se vůči listu nehýbe; přilepená fotka se otáčí nebo zvětšuje kolem pásky/kolíčku/špendlíku (`transform-origin`). „Páska zůstane přilepená“ znamená, že bod pásky je pevný a volný konec jde k vám.
4. Stín se **přepíná** na malých a rychlých kusech (tlačítko) a **prolíná** na velkých (≥ 120 px a nárůst D ≥ 2,5 px): dvě statické stínové vrstvy, kterým se prohodí opacity (jen kompozitor; v půlce ~0,75 síly po 90 ms, neviditelné).
5. **Zhoupnutí je transition, ne keyframes:** generovaný token `--ease-swing` (tlumený kosinus vzorkovaný do `linear()` ve 24 bodech, vrchol 3,33) nad cílem Δ 0,6° dá ±2° a dosedne; transition se při odjetí kurzoru plynule vrací, keyframes by cvakly a při načtení přehrály.

**Katalog**

- **Tlačítko:** hover `translate: var(--lift-shift)`, rotate 0, lift 2 → 3, `dur-fast ease-out`; stisk translate +L × 1 px, lift 1, `dur-instant`. Opravit: `:focus-visible` dnes přepne stín, ale neposune papír (využít `--focus-lift`), `:active` jde svisle, hover bez `pointer: fine`. Bez squashe (papír se nestlačí, zploští na lift 1). Steh je přišitý a netečný. Dotyk: jen `:active` (ověřit na iPhonu).
- **Odkazy v textu:** hover/fokus/active vymění rovné podtržení za ručně kreslenou vlnku **okamžitě** (0 ms): build-time `repeat-x` dlaždice `--edge-underline-{1,2,3}` s navy (a on-dark sada), `box-decoration-break: clone`. Žádné dokreslování (potřebuje animaci masky, zakázáno; `text-decoration-style: wavy` je strojová sinusovka).
- **UI odkazy (nav, patička, jednořádkové):** vlnka na absolutním `::after`, opacity 0 → 1, `dur-fast`.
- **FAQ `<details>`:** `interpolate-size: allow-keywords`, `::details-content { block-size: 0 → auto }`, `dur-base ease-out`, odpověď opacity + translate −6 px s `@starting-style`. **Jediná layoutová animace na webu**; FAQ karty proto musí být obdélníky s `rounded.soft` a `box-shadow` (drop-shadow na clip-path by se přerastrovával každý snímek). Záložka: translate −L × 1 px a lift 1 → 2. Bez podpory se otevře okamžitě.
- **Mobilní menu bez skriptu:** `<button popovertarget>` + `<nav popover>`; list translate −8 px → 0 + opacity, `dur-base ease-out`, `allow-discrete` + `@starting-style`; každá položka s `transform-origin` v kolíčku, `@starting-style` rotate 0,6° × znaménko, transition `rotate var(--dur-swing) var(--ease-swing)` s 60 ms rozestupem = přesně jedno tlumené zhoupnutí. Torn maska a filter na statickém dítěti.
- **Fotka na šňůře:** hover rotate kolem kolíčku (viz princip 5) + prolnutí stínu; tap otevře fotku; bez zhoupnutí na dotyku.
- **Instax/přilepená fotka jako odkaz:** hover `scale 1.015` kolem středu pásky + prolnutí stínu. **Nenarovnávat náklon** (rozbilo by kompenzaci lesklého pruhu). Špendlík a sponka se chovají jako páska.
- **Hardware:** netečné.
- **Lísteček s ohýbajícím se rohem na hover: zamítnuto** (porušuje „hover zvedá, nekleští“ a „okraj se na hover nemění“, přepínaný clip-path cvakne).
- **Lightbox:** `<dialog>` + same-document View Transition potřebuje JS. Náhrada: stránka na fotku (`/galerie/2026/12`) s `@view-transition { navigation: auto }` pod `prefers-reduced-motion: no-preference`, sdílené `view-transition-name`, skupina `dur-base ease-out`, lift 5 statický na cílové stránce (morfuje se bitmapa, blur 22 px se nepřekresluje). Navíc sdílitelné URL a funkční zpět. Změna `DESIGN.md` § Components.
- **Zavření notifikačního pruhu:** „pamatovat v localStorage“ potřebuje JS; návrh ≤ 0,4 kB inline skript v `<head>` nastavující `html[data-notice-closed]` před vykreslením (dodatek ADR 0002). Animace: karton translate Y → −100 % + opacity `dur-base ease-in`, pak grid-rows kolaps `dur-fast`. _Otázka majitele č. 8._
- **Pole formuláře:** statická 2 px linka ink-soft + 3 px navy „pero“ `scale: 0 1 → 1 1` zleva, `dur-base ease-out`; pero je indikátor fokusu; `:user-invalid` přepne na `danger` okamžitě, bez třesení.
- **Reduced motion:** všechny `--dur-*` a `--dur-swing` 0,01 ms; koncové stavy (přepnutý stín, vlnka) platí, pohyb zmizí.

**Změny `DESIGN.md` § Motion / § Components:** hover `0 -2px` → `--lift-shift`; lightbox jako stránky s cross-document View Transition; notifikace přes posvěcený inline skript (nebo bez pamatování); „zhoupnutí 2 s tlumené“ jako transition s `--ease-swing`; FAQ jako jediná layoutová výjimka s box-shadow; fotky „lift 3 dekorativní, lift 2 interaktivní“; paprsky slunce místo rotace 0,5°/s **kývání ±3° / 12 s** (nepřetržitá rotace odnese stínování plisé od světla).

**Kontrolní seznam světla pro pohyb:** stíny jen z `--lift-N`/`--sheet-lift-N`; odvozené hodnoty na `*`; úhly odlesků ve screen-space (kompenzace náklonu, `--light-angle-local`); tolerance při přechodném pohybu ≤ 3 px / ≤ 2°, statické úhly nikdy nekompenzované; slunce v hero leží, kde říkají `--light-x/y`; fixture s obráceným světlem v labu otáčí vše.

## 5. Textury: co stáhnout, co naskenovat, co generovat

Pipeline zůstává: Color mapa → šedá → high-pass → normalizace na SD → 1024 dlaždice centrovaná na 0x80, `hard-light`; nově i režim `relief` (normálová/displacement mapa → Lambert → dvě alfa dlaždice). Původ každé dlaždice do `SOURCES.md`.

| Potřeba                         | Nejlepší zdroj               | CC0 náhrada (ověřeno 8. 11. 2026)                                                                                                             | Zpracování                                                                      |
| ------------------------------- | ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| stůl: kreslicí/akvarelový papír | **vlastní sken 300 dpi**     | 3dtextures.me _Watercolor Paper 001_ (Drive složka na stránce); ambientCG _Paper001_ `get?file=Paper001_1K-JPG.zip` (+ NormalGL/Displacement) | relief: Lambert, high-pass 24, SD 10, split; albedo: formace high-pass 48, SD 6 |
| recyklovaný/parchment s vlákny  | vlastní sken                 | 3dtextures.me _Paper Recycled 001_; ambientCG _Paper006_                                                                                      | high-pass 32, SD 9 (nahradí speckle `fibre`)                                    |
| kraft (obálka, visačky)         | vlastní sken kraftové obálky | ambientCG _Paper004_ / _Paper002_                                                                                                             | jako karton, SD 6                                                               |
| rýžový papír (washi)            | —                            | žádný CC0 nalezen                                                                                                                             | **generovat**: dlouhá zakřivená vlákna 20–60 px, řídká                          |
| krep maskovací pásky            | —                            | žádný CC0 nalezen                                                                                                                             | **generovat**: anizotropní šum 1 : 8 podél osy, SD 5                            |
| kov (sponky, špendlíky, svorky) | —                            | ambientCG _Metal009_ (kartáčovaná ocel), _Metal034_ (zlatá/mosaz)                                                                             | nepotřeba: hardware ≤ 20 px, stačí gradienty; ponechat jako rezervu             |
| PVC izolepa                     | —                            | ambientCG _Plastic007_                                                                                                                        | nepotřeba, gradient + `plastic` dlaždice                                        |
| korek (jen pokud nástěnka)      | —                            | ambientCG _Cork003_                                                                                                                           | high-pass 24, SD 12, AVIF q60, nový token `cork`                                |
| plsť (vlaječka, volitelné)      | —                            | ambientCG _Fabric034_; Poly Haven _polar_fleece_                                                                                              | high-pass 24, SD 8                                                              |
| přestřik, fixové tahy           | —                            | neexistuje jako CC0 textura                                                                                                                   | **generovat** jako SVG/raster při buildu (§ 4.7)                                |

Ověřené licence: ambientCG a Poly Haven CC0 (stránky to uvádějí), 3dtextures.me CC0 dle `/about/`. Vzor stahování `https://ambientcg.com/get?file=<ID>_1K-JPG.zip` ověřen. Zamítnuto: texturelabs, textures.com, aitextured (ne CC0), Pexels/Unsplash (ne bezešvé). Stažení provede stavitel ve fázi A; skeny dodá majitel, pokud chce (otázka č. 3).

## 6. Fáze (každá má vlastní plán a vlastní lab stránku nebo sekci)

| Fáze                       | Obsah                                                                                                                                                                                                                                   | Lab                                         | Měřitelné „hotovo“                                                                                                                                                    |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A Stůl a světlo**        | § 4.1, § 4.2, § 4.3 (průtrh, `onLift`, dog-ear, pás pásky); z § 5 **jen** reliéf a formace stolu (sken nebo CC0 papír) — `fibre`, `grain`, `cardboard` a páska se nemění, ostatní textury přicházejí s komponentami, které je používají | `lab/paper` (+ fixture s obráceným světlem) | reliéf stolu SD 2–3 úrovně s ΔE průměru ≤ 1; žádné `135deg`/`1px 1px` v CSS; fixture otočí každý stín a odlesk; průtrh s krátkým srpkem a lemem na správných stranách |
| **B Rekvizity a hardware** | § 4.6, § 4.4 (špendlík, sponka, washi varianty, `Fastener`)                                                                                                                                                                             | `lab/paper` + `lab/hardware`                | v HTML rámečků žádné textové uzly ani značky; strop 2 druhy / 6 kusů vynucený testem labu; washi tóny seedované                                                       |
| **C Identita**             | § 4.7 logo (varianty A–D) + fixové nadpisy                                                                                                                                                                                              | `lab/brand` + sekce Písmo                   | rozpočty souborů; kontrast nejhoršího pixelu ≥ 7 : 1; nav deska v 72 px pruhu                                                                                         |
| **D Pohyb**                | § 4.8 na existujících a dočasných prvcích (tlačítko, odkazy, FAQ, menu, šňůra, pole)                                                                                                                                                    | `lab/motion`                                | `getAnimations()` jen translate/rotate/scale/opacity/block-size; bounding boxy před/po hoveru; reduced motion bez pohybu                                              |
| Později                    | § 4.5 sekční nápady, svorky/cvočky/izolepa, přehyby/emboss/stohy, protiotočení stínu, noc a lampy                                                                                                                                       | fáze 2 landing page                         | —                                                                                                                                                                     |

Doporučené pořadí: **A → C → B → D**. A je základ, ze kterého všechno ostatní čte světlo; C je nejviditelnější identita a nezávisí na B; B potřebuje tokeny z A; D potřebuje komponenty z B a část prvků (FAQ, menu) vznikne až ve fázi 2, takže se v labu stavějí na dočasných ukázkách.

## 7. Co zůstává na staviteli

Přesné hodnoty mimo uvedené (padding, mezery v labu), názvy souborů a tříd mimo pojmenované tokeny a propy, pořadí testů v rámci fáze, výběr konkrétní CC0 dlaždice z tabulky podle tiling preview, rozložení lab stránek. Generátory mají testy vedle sebe; TDD, konvenční commity; po každé fázi `make lint && make test && make shots`.

## 8. Otázky pro majitele — rozhodnuto 2026-11-08, všude podle doporučení

Odpovědi: 1 A (lab ukáže A a D), 2 ano, 3 ano (skeny dodá majitel; do té doby CC0), 4 ano, 5 ano obojí, 6 grafit, 7 ano, 8 ano.

1. **Bílé okraje loga:** A bílý štítek vystřižený kolem slova a nalepený na karton (doporučeno), B utržená deska s bílým linerem, C šablonové můstky, D vektorový bílý obrys? Lab ukáže A a D vedle sebe (B a C jen pokud chcete).
2. **Hero H1 = obrázek loga** (`alt="Dětský tábor Maledivy"`) s „Černá perla“ jako text pod ním? Doporučeno ano: jediná odvaha v hero, LCP ≤ 40 kB.
3. **Naskenujete tři papíry** (kreslicí/akvarelový, recyklovaný, kraftová obálka) na stolním skeneru 300 dpi? Doporučeno ano; jinak stáhneme CC0 z tabulky § 5.
4. **Stůl o ~3 % tmavší a teplejší než list** (`paper-table ≈ #F8EED6`)? Doporučeno ano: nejčistší oddělení dvou krémových a prostor pro světlé hrbolky.
5. **Mosaz na cvočky** (`#A88552`, chroma pod kraftem, hlavičky ≤ 10 px) vedle pravidla „jediná žlutá je CTA“, a **izolepa jen na kartonu** (dílna: notifikační pruh, 404) v deep/coral, ≤ 2× na stránku? Doporučeno obojí ano.
6. **Ovladač dronu grafitový** (existující tokeny) nebo světle šedý jako na fotce (nový token `plastic-grey`)? Doporučeno grafit: obecný, ustupuje za fotku.
7. **Navigace jen „MALEDIVY“**, „Dětský tábor“ jen v hero a patičce? Doporučeno ano (horní řádek by měl < 12 px).
8. **Pamatovat zavřený notifikační pruh** inline skriptem ≤ 0,4 kB na každé stránce (dodatek ADR 0002 „0 kB mimo home“), nebo jen pro aktuální stránku? Doporučeno skript.

## 9. Moje rozhodnutí (označená jako volby autora návrhu, ne majitele)

- Reliéf stolu jako dvě alfa dlaždice světlo/stín místo jedné šedé `hard-light` dlaždice; stůl bez speckle.
- Průtrh bez samostatného víka (stůl zůstává `body`), srpky přes `mask-composite`.
- Relativní lift přes nový prop `onLift`, ne přes automatickou detekci rodiče.
- Hardware jako třída doplňků se stropem 2 druhy / 6 kusů, ne jako materiál.
- Washi paleta 2–3 seedovaných tónů ze sea/coral/palm/sand teď (dříve odložené do reálných fotek; majitel chce výraznější pásku).
- Lab popisky zůstávají přímo na stole (výjimka labu).
- GoPro zezadu bez objektivu, číslice jako SVG cesty; pravidlo „bez textu“ zpřesněno na „bez slov a značek“.
- `--rounded-device` v cqi v `tokens.css` (YAML je v px).
- Logo rastr (AVIF/WebP) generovaný při buildu, ne SVG; deska nav lift 3 (řádek Cardboard v `DESIGN.md` 3–5); štítek bez kapek.
- Nadpisy přes `background-clip: text` s navy lemem; žádný `feTurbulence`, žádný bleed; poznámky a body bez textury.
- Lightbox jako stránky s cross-document View Transition místo `<dialog>` + JS.
- Mobilní menu přes popover API bez skriptu.
- Paprsky slunce kývání ±3° místo rotace.
- Pořadí fází A → C → B → D.
- Po kontrole stavitelem: reliéf a vlna kartonu jsou výjimkou ze světelného kontraktu (zapečené pro den); reliéf jen na stole a `.sheet`; čistá páska beze změny, nové hodnoty jen pro `washi`; páska i kolíček se počítají do stropu druhů; fáze A bere z textur jen stůl; čištění loga automaticky v generátoru; referenční fotky mimo git v `research/refs/` s popisem geometrie v § 4.6.
