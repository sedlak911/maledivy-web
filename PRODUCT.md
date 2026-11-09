# PRODUCT.md — DT Maledivy, nový web

Co web je, pro koho, co má udělat, co na něm musí být a v jakých fázích vzniká. Vizuální jazyk je v `DESIGN.md`. Podklady z průzkumu jsou v `research/`, rozhodnutí v `docs/adr/`.

## Co je DT Maledivy

Neziskový letní dětský tábor (spolek, IČO 14185946) v Borači u Doubravníku. 40–60 dětí ve věku 6–16 let, do budoucna až 100. Malý, rodinný kolektiv, mladí instruktoři, zkušený hlavní vedoucí (Marek Holčák) a zdravotnice (Vendula Poláčková). Kromě čtrnáctidenního tábora pořádá spolek i **víkendové akce** s menším počtem dětí. Každý rok má tábor celotáborový příběh (2022 Ready Player One, 2025 Shrek, 2026 Bradavice); pro ukázku nového webu používáme téma **Černá perla: piráti vs. koruna**, další rok bude jiné.

Slogan: *„Pro zážitky na celý život nemusíte na konec světa.“* Cena a délka jsou fakta na kartě turnusu, ne slogan.

## Stav a fáze

Stávající web `dt-maledivy.cz` běží na WordPressu (Elementor) a vyřizuje letošní přihlášky (PDF + Google Forms). Nový web vzniká jako **dlouhodobě prototypovaný návrh s produkčním základem**: nejdřív laboratorní prototypy, pak stavba. Pokud se osvědčí, nahradí WordPress.

| Fáze | Co | Stav |
|---|---|---|
| 0 | Research, `DESIGN.md`, `PRODUCT.md` | hotovo |
| 1 | Základ repa (Astro, tokeny, lint, Docker, docs) + laboratoř: `lab/paper`, `lab/hero`, `lab/sheet`, `lab/nav`, `lab/gallery` | probíhá |
| 2 | Sestavení landing page z prototypů, obsah ze starého webu, články, dokumenty, galerie z `media/`, nasazení na VPS vedle WordPressu. Po částech: 2A obsah a stránky, 2B hero a příběh, 2C fotky a nasazení | probíhá (2A a 2B hotovo) |
| 3 | `lab/registration` (návrh s mock API) → vlastní registrace: ověření e‑mailu, podpis na papír, PDF s předvyplněnými údaji, backend FastAPI | — |
| 4 | Správa fotek a obsahu (nahrávání na server, zálohy), noční „osvětlení“, překlady | — |

Během fáze 1–2 vede CTA „Přihlásit dítě“ na přihlášku starého webu (URL v `site.json`).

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
- Po fázi 3: přihláška odeslaná na webu, ne přes Google Forms.

## Čím se lišíme od českých táborových webů

Z `research/inspiration-czech-camps.md`: typický český web tábora je fotky + tabulka turnusů + Google Forms. Hlavní vedoucí se jménem a fotkou skoro nikde, storno v PDF, loňské roky na webu.

Maledivy vynikne:
1. **Ručně dělaná identita** (papírová koláž, karton, instax), nikdo takovou nemá.
2. **Lidé vidět**: hlavní vedoucí s fotkou a dopisem rodičům, zdravotnice jménem, instruktoři křestními jmény.
3. **Karta turnusu nahoře**: termín, cena, věk, volná místa, co je v ceně, nástupní místo.
4. **Blok „Pro rodiče“**: storno, telefony, zdravotník, IČO, dokumenty, vše viditelně, ne v PDF.
5. **Aktuálnost**: stav akce (připravujeme / přihlášky otevřeny / plno / proběhlo) řídí web, dokumenty jsou vázané na ročník, žádné prošlé roky.
6. **Vlastní galerie** kurátorovaných fotek místo odkazu na Rajče.
7. Ve fázi 3: **přihláška v jednom toku** s podpisem na papír a obrazovkou „co bude dál“.

## Struktura webu

Krátká hlavní stránka, jako ve staré verzi: hero a pod ním jen to, co rodič a dítě hledají hned. Zbytek má vlastní stránky: `/pro-rodice`, `/akce/[slug]` (tábor i víkendovky), `/clanky/[slug]`, `/galerie/[rok]`, `/kontakt`, později `/prihlaska`. Rozhodnutí majitele z 2026-11-09: stránka má zůstat minimalistická, ale s potřebnými informacemi. Primárně se dolaďuje hlavní stránka, ostatní přijdou po ní.

### Hlavní stránka

| # | Sekce | Co obsahuje | Tón |
|---|---|---|---|
| 1 | **Navigace** | Logo, menu: O táboře, Program, Termín a cena, Pro rodiče, Galerie, Články, Kontakt. Přepínač dne a noci. Sticky žluté **Přihlásit dítě**. | — |
| 2 | **Notifikační pruh** | Jedna zpráva ze `site.notice`: „Přihlášky na 2027 jsou otevřené“, „Kapacita plná, pořadník“, „Fotky z letoška jsou venku“. Navazuje na navigaci, zavíratelný. | — |
| 3 | **Hero** | Papírová koláž s reálným počasím v Borači. Logo, slogan, termín, dvě tlačítka: **Přihlásit dítě**, **Informace pro rodiče** (vede na `/pro-rodice`). Tematické slovo ročníku. | dětský i rodičovský |
| 4 | **Karta turnusu** | Termín, délka, místo, věk, kapacita, cena a co zahrnuje, nástupní místo, stav. | věcný |
| 5 | **Citace rodiče** | Jedna krátká reference se jménem a rokem. | lidský |
| 6 | **O táboře** vedle **Jeden den na táboře** | Na širokém okně dva sloupce. 4 body o táboře. Časová osa dne, co se děje, když prší. Nepotvrzený den se neukáže a O táboře má celou šířku. | pro rodiče, hravě |
| 7 | **Příběh ročníku** (tematická vrstva) | Jediná sekce, kde téma roku může být naplno. | pro děti |
| 8 | **Hlavní vedoucí** | Jedna řádka: jméno, funkce, odkaz na celý tým. | důvěra |
| 9 | **Galerie** | Kurátorovaný výběr, odkaz na celý ročník. | — |
| 10 | **Další akce** | Víkendovky a jiné akce z kolekce `events`. Jen když nějaká je, jinde seznam není. | hravý |
| 11 | **Kam dál** | Pro rodiče, Články, Do týmu. | — |
| 12 | **Patička** | Pořadatel, IČO, adresa, kontakt s dobou, sociální sítě, GDPR, datum aktualizace, zdroj počasí, autor webu. | — |

### Pro rodiče (`/pro-rodice`)

| Sekce | Co obsahuje |
|---|---|
| **Pro rodiče** | Cena a co zahrnuje, záloha, storno (100 % do konce dubna, 50 % do konce května, 25 % do konce června, pak 0 %), platba, pojištění, zdravotník a léky, telefony a návštěvy, pošta pro děti, pořadatel a IČO, pokyny k odjezdu a co sbalit. |
| **FAQ** | 8–12 otázek. |
| **Tým** | Hlavní vedoucí s dopisem rodičům, zdravotnice, instruktoři. |
| **Reference** | Další citace rodičů. |

Blok pro budoucí instruktory (**Chci do týmu**) je na `/kontakt`, články jsou na `/clanky`.

### Backlog: galerie jako fotoalbum

Majitel 2026-11-09, zatím se nedělá. Fotek budou stovky a proklikávání je teď pomalé, chce to velký rework:

- Sbírka fotek vypadá jako opravdové fotoalbum (kniha), na stránkách náhodně připíchnuté instaxy, kinofilm, u videa GoPro nebo kamera.
- Přepínač na lehkou verzi: jednoduchý prohlížeč fotek a videí a stažení fotek. Album je výchozí, ne jediná cesta.
- Přístroje (dron, GoPro, zrcadlovka) patří do sekcí mimo sbírku fotek.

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

Obsah je v Astro content collections ve `frontend/src/content/`, próza česky, upravuje se primárně přes AI nebo ručně v Markdownu/JSON; články píšou lidé.

| Kolekce | Pole | Zdroj |
|---|---|---|
| `events` | typ `tabor` / `vikendovka`, název, termín od–do, místo, věk, kapacita, cena, co zahrnuje, nástupní místo, stav `pripravujeme` / `prihlasky-otevreny` / `plno` / `probehlo`, URL přihlášky, téma ročníku | starý web, `../maledivy/<rok>/` |
| `team` | jméno, role, fotka, text, dopis (hlavní vedoucí) | starý web, doplnit |
| `references` | text, jméno, rok | starý web, doplnit |
| `faq` | otázka, odpověď, skupina | napsat |
| `articles` | Markdown, autor, datum, náhled | 12 článků z WP (RSS/REST), 38–132 slov |
| `gallery` | rok, seznam fotek z `media/` s rámečkem (`instax` / `drone` / `gopro`), popisek | výběr z Rajče, Google Drive a WP uploads |
| `documents` | název, soubor, ročník, platnost | PDF ze starého webu (2022, 2026) |
| `site` | slogan, notice, kontakty, IČO, URL přihlášky, sociální sítě | — |
| `landing` | texty sekcí úvodní stránky: o táboře, jeden den, bloky pro rodiče, do týmu; nepotvrzené s `draft: true` | starý web, návrhy ke kontrole v `docs/obsah-chybi.md` |

Fotky: originály **mimo git** v `media/` (Docker volume na VPS, lokálně rsync), kurátorovaný výběr se při buildu optimalizuje. Souhlasy s fotkami dětí rodiče podepisují (GDPR), přesto se do výběru dávají jen fotky, které vybereš.

## Registrace (fáze 3)

1. Kroky: dítě → zákonný zástupce → souhlasy → **podpis prstem/myší na papír** → ověření e‑mailu → potvrzení s časovou osou (platba do X dní, pokyny Y týdnů předem, seznam věcí).
2. Backend generuje PDF přihlášky s předvyplněnými údaji a podpisem.
3. Sbíráme minimum; zdravotní údaje (zvláštní kategorie, GDPR) až po přihlášení.
4. Při naplnění pořadník. Pravdivé „zbývá 7 míst“ je v pořádku, falešná urgence ne.
5. Kontrakt API je v `docs/api/registration.yaml`; UI se navrhuje s mock API dřív, než backend vznikne. Vývoj e‑mailů přes Mailpit.

## Hlas a tón

- **Pro rodiče:** klidně, věcně. Čísla, jména, termíny. Sentence case.
- **Pro děti:** hravě, v příběhu, krátké věty.
- Přepínáme podle sekce, nikdy v jednom odstavci.
- Tlačítka říkají, co se stane: „Přihlásit dítě“, „Odeslat přihlášku“, „Zobrazit všechny fotky z roku 2026“.
- Chyby říkají, co a jak opravit. Neomlouvají se.
- Česky s plnou diakritikou, `lang="cs"`. Struktura pro další jazyky připravená, překlad se zatím nedělá.

## Provoz

- **Hosting:** VPS ON od Wedosu, Docker. Statický web servíruje nginx s bezpečnostními hlavičkami; vedle běží otel-collector → ClickStack, Umami (analytika bez cookies), později backend a Mailpit (dev).
- **Zálohy:** `media/` a databázové dumpy denně šifrovaně přes rclone do S3‑kompatibilního úložiště (Cloudflare R2). Obnova v `docs/ops/backup.md`.
- **Bezpečnost:** CSP s hashi, HSTS, frame-ancestors, referrer a permissions policy; specifika v `docs/ops/security.md`. Nastavení serveru samotného je zvláštní projekt.
- **Přesměrování:** jen hlavní stránky starého webu (`/prihlaska/`, `/pro-rodice/`, `/o-nas/`, `/kontakt/`, `/aktuality/`, `/feed/`), ostatní na papírovou 404.
- **Cookie lišta:** připravená komponenta (karton), zapne se jen pokud přibude něco s cookies.

## Ne-cíle (teď)

- Žádný CMS; obsah v souborech.
- Žádný WebGL, Lottie, autoplay zvuk či video.
- Žádná registrace na webu do fáze 3.

## Zdroje

- `research/build-approach.md` — technické rozhodnutí (Astro 7, GSAP, papírové renderování, tokeny, rozpočet).
- `research/typography-color-motifs.md` — fonty s ověřenou diakritikou, paleta, kontrasty, motivy.
- `research/inspiration-paper-collage.md` — 14 živých webů s papírovou estetikou.
- `research/inspiration-czech-camps.md`, `research/inspiration-kids-camps.md` — tábory u nás a venku.
- `research/stary-web-audit.md` — co je na dt-maledivy.cz dnes.
- `research/github-design-skills.md` — skilly pro build.
- Staré demo: `../dt-maledivy-demo-frontend/` (React, `PaperElement.jsx`, SVG tvary v `images/landing-page/`). Starý backend: `../dt-maledivy-demo-backend/` (FastAPI základ, `backend-specs.md`).
