# ADR 0028: Jak se měří výkon

Datum: 2026-11-15. Stav: přijato. Doplňuje ADR 0019 (rozpočet CSS) a ADR 0025 (hlava), které čísla rozpočtu daly. Rozhodl plán 7B (rozhodnutí 1 až 7), dá se změnit.

## Kontext

Rozpočet výkonu z `DESIGN.md` byl jen věta v tabulce a Lighthouse CI, který nikdy nebyl nastavený. Nikdo nevěděl, jak je web daleko. První měření na produkčním sestavení (telefon 390 × 844 při DPR 2, CPU 4×, gzip) ukázalo:

- LCP 0,75 až 1,05 s ve Fast 4G a 2,7 až 5,1 s ve Slow 4G;
- CLS nejvýš 0,034;
- fonty 145 až 216 kB při rozpočtu 120 kB;
- obrázky na první pohled kolem 300 až 400 kB při rozpočtu 250 kB (textury samy 334 kB);
- HTML hlavní stránky 104 kB gzip, 442 kB surové, z toho 326 kB inline masky tvarů;
- JS na hlavní stránce 50 kB.

Nginx navíc komprimoval na úrovni 1, takže HTML hlavní stránky odcházelo jako 130 kB.

## Rozhodnutí

- **1. Měří se na produkčním sestavení, ne v Lighthouse.** `make perf` (Playwright, port 4396) staví vlastní produkční sestavení a servíruje ho přes `tools/serve-dist.mjs`, který komprimuje jako nginx. Jinak měření lže: posun 0,097 na pomalé síti dělalo nekomprimované HTML, které nginx nepošle. Bajty jsou `encodedDataLength`, tedy to, co jde po drátě. Lighthouse CI z řádku Testování v `DESIGN.md` nahrazuje `make perf`.
  - **Profil.** LCP se hlídá ve **Fast 4G**: předvolba Chrome DevTools, latence 165 ms, stahování 1 012 500 B/s, odesílání 168 750 B/s, CPU 4× jako Lighthouse mobile. Odpovídá střednímu Androidu přes 4G. CLS se hlídá ve Fast 4G i ve **Slow 4G** (latence 562,5 ms, stahování 180 000 B/s, odesílání 84 375 B/s). LCP ve Slow 4G se jen zapisuje do zprávy.
  - **LCP** je medián nejvýš tří běhů, další běh jen když předchozí přetekl. **CLS** se počítá po okénkách jako v knihovně web-vitals.
  - **Jeden worker**, aby si běhy nebraly CPU.
  - **První pohled** je všechno, co stránka načte bez posunu, do 1 s klidu sítě po `load` (nejdéle 8 s).
  - **Čas je pevný**: 2026-11-15 12:00 Europe/Prague. Hlavní stránka se měří ještě ve 22:00, protože v noci načte jiné kusy (měsíc, hvězdy).
  - Čísla rozpočtu jsou v `frontend/tools/lib/budget.ts` a `frontend/tools/budget.test.ts` je drží u tabulky v `DESIGN.md`. Zpráva o běhu je `frontend/test-results-perf/report.md`.
- **2. `make merge` spouští i `make perf`.** Běh trvá asi 3 minuty a patří k tomu, co musí projít `main`. `make check` ho nespouští, aby zůstal rychlý.
- **3. HTML má rozpočet v sestavení.**
  - Hlavní stránka nejvýš 56 000 B gzip, každá jiná nejvýš 40 000 B. Hlídá to `checkPageWeight` v `tools/site-check.ts` při každém produkčním sestavení. HTML je deterministické, prohlížeč k tomu není potřeba.
  - Měří se gzip úrovně 6, jak ho posílá nginx (`gzip_comp_level 6`, dřív 1). Do `gzip_types` přibyly `text/javascript` (RFC 9239) a `text/xml`, který nginx dává `sitemap.xml`.
  - Masky tvarů a okrajů jsou kratší relativní cesty (jen `M`, `L`, `Z`, kroky zaokrouhlené na desetinu). Kreslí totéž; hlídá to rasterový test při 2560 px a test, že každá data URI se dekóduje zpátky na své SVG a nemá `"`.
- **4. Výjimky.** Co dnes rozpočet překračuje a nejde spravit bez majitele, dostane strop v `OVER_BUDGET`.
  - Strop je naměřené maximum zaokrouhlené nahoru na 1 000 B. Výjimka říká, proč existuje a co ji zruší.
  - Čistá funkce `checkExceptions` shodí běh, když hodnota přeroste strop, když je strop volnější než 1,05 × naměřené maximum a když hodnota zase vejde do rozpočtu (výjimku je pak třeba smazat).
  - **Fonty: strop 219 000 B** (naměřeno 218 738 B na `/`, `/o-nas/` a `/kontakty/`; rozpočet 120 kB). Tři rodiny ve dvou sadách, latin a latin-ext, jak je řeže Google provider. Zruší ji **souhlas majitele se stažením české sady písmen** z Google Fonts (`experimental.glyphs` Google provideru, unifont, `text=`). To stáhne nové soubory, a proto se konfigurace fontů nemění.
  - **Obrázky na první pohled: strop 308 000 B** (naměřeno 307 079 B na `/` v poledne; rozpočet 250 kB). Zbývají texturové dlaždice papíru. Zruší ji **rozhodnutí majitele**: jemnější zrno (laťka se sníží), nebo nový rozpočet.
- **5. Textury jdou dolů jen v mezích laťky zrna.** Laťka z testů (nejméně 80 % směrodatné odchylky) zůstává.
  - grain, fibre a plastic: WebP q50 → q40, z 95 kB na 72 kB, zrno 83 % (dřív 89,5 %);
  - cardboard: AVIF q60 → q45, z 87 kB na 62,6 kB, zrno 101,5 %.
  - Vzhled se podle dvojic výřezů při DPR 2 nezměnil.
- **6. Z30 se ponechává.** Asi 2 kB CSS obrazu na `/o-nas/` zmizí, až majitel vybere fotku. Dynamický import kvůli tomu nestojí za složitost.
- **7. Z52 neplatí.** Nápověda Facebooku radí PNG pro profil a úvodní fotku s logem nebo textem.

## Čísla před a po

| | Před | Po |
|---|---|---|
| HTML hlavní stránky (gzip 6) | 104 kB (130 kB v nginx na úrovni 1) | 51,1 kB (surové 442 → 257 kB) |
| Ostatní stránky, HTML | do 37 kB | 15 až 22 kB |
| Obrázky na první pohled na `/` | 411 kB | 307 kB |
| `frontend/public/` | 5 436 kB | 4 248 kB |
| Fonty | 145 až 216 kB | beze změny, výjimka |
| JS na hlavní stránce | 50 kB (52,3 kB s hlavičkami) | beze změny |
| LCP, Fast 4G | 0,75 až 1,09 s | pod 2,0 s na všech stránkách |
| CLS | nejvýš 0,034 | beze změny |
| Obálka a prohlížeč fotek, `sizes` ku zobrazené šířce při 640 px | 1,41 a 1,29 | 1,00 |

Dál se změnily dvě věci, které čísla nevidí. Slabý prohlížeč staví časovou osu hera jednou, ne dvakrát (Z23). Kino v albu při kroku zpět načítá i předchozí fotku (Z46).

## Jak číst „1 preload“

Rozpočet říká „1 preload“ a `DESIGN.md` „jen font H1“. Astro píše jeden odkaz `preload` na každou sadu písmen fontu, takže písmo H1 má dva (latin a latin-ext). Čte se to **po rodinách**: jedna rodina, tedy font H1, je jeden preload, ať má sad kolik chce. Druhá předem načtená rodina by byla porušení. Cena, kdyby se to četlo jinak: druhá rodina by v testu prošla.

## Co se neměří

- **Prvek LCP se nehlídá.** Tabulka chce H1 nebo jeden `priority` obrázek. Chrome ale na každé stránce hlásí kus papíru s texturou na pozadí: na `/` karton, jinde velký list. Zpráva prvek zapisuje, test hlídá jen čas, který se do rozpočtu vejde. Jestli textura jako LCP vadí, rozhodne majitel. (Z86)
- **Scény se `weather.json`** (déšť, sníh) se nikdy neměří. Pevný čas dělá soubor zastaralý, takže stránka scénu zahodí. Rozpočet pro ně neplatí, dokud se neměří. (Z85)
- **INP** (≤ 150 ms) se neměří. Potřebuje scénáře kliknutí a patří k přístupnosti ovládacích kusů v plánu 7C. (Z83)
- **Z3** (vrstvy hera v noci) čeká na P41. (Z82)
- **Hvězdná dlaždice hera** má cestu v jednoduchých uvozovkách a nesbalí se, asi 1 kB gzip. (Z84)
- Test serveru se zastaví na první selhávající stránce (režim `serial`), protože maximum přes stránky se počítá v jednom workeru. Další chyba se ukáže, až se spraví první.

## Důsledky

- Rozpočet se hlídá strojově. Kdo přidá font, texturu nebo velký inline tvar, shodí `make perf` nebo sestavení.
- Obě výjimky jsou zapsané i v code review (§ 16, Z80 a Z81). Až je majitel rozhodne, stačí smazat záznam v `OVER_BUDGET`; `make perf` na to upozorní sám, jakmile se hodnota vejde.
- `make merge` je o 3 minuty delší.
- ADR 0019 a 0025 se neupravují.
