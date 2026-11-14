# Krok 6, část B: titulky, popisy a strukturovaná data (6B)

**Stav:** hotovo (main 6b9d917)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Každá stránka řekne vyhledávači v titulku a popisu, co je a kde, slovy, která rodiče opravdu píšou. Strukturovaná data popíšou spolek, tábor a cestu ke stránce.

**Architecture:**
- **Texty:** titulky a popisy pevných stránek jsou v `cs.json`. Titulek skládá `pageTitle` (6A).
- **Popisy z dat:** popis stránky ročníku a stránky Ke stažení skládá čistá funkce, takže termín, cena a dokumenty se v nich objeví, jen když je obsah potvrdí.
- **Strukturovaná data:** `structuredData` v `lib/structured-data.ts` se rozšíří. Přibude `breadcrumbs`. Jeden blok `application/ld+json` vypisuje `Layout` z props stránky.

**Tech Stack:** Astro 7 (statika), TypeScript, Vitest, Playwright (`tests/shots`).

**Spec:**
- `research/hledana-slova.md` § 3 (co může web vyhrát), § 5 (návrh stránku po stránce) a § 6 (technické poznámky).
- `PRODUCT.md` § Hlavní úkol webu (měřitelný cíl „Web jde dobře najít ve vyhledávačích“), § Struktura webu a § Pořadí prací bod 6.
- `CLAUDE.md`: obsah se nevymýšlí.
- Review majitele P8 (`docs/review/2026-11-09-uzivatelske-review.md`): v hero je jen logo a slogan.

## Rozhodnutí, která plán dělá za majitele

Všechna jdou do ADR 0027 (Úkol 3) a všechna se dají změnit.

1. **Titulky.** Jméno webu zůstává v příponě (`pageTitle` → „… — DT Maledivy“, pravopis jako na webu). Část před ním říká, co stránka je, frází z průzkumu. Pevné stránky mají celý titulek nejvýš 60 znaků. Texty jsou v tabulce v Úkolu 1.
2. **Nadpisy H1 zůstávají.** Na hlavní stránce je H1 logo se jménem tábora (P8). Ostatní stránky mají v H1 názvy z menu, které určil majitel. Fráze z průzkumu jdou do titulku, popisu a textu, ne do H1. Návrhy H1 z průzkumu § 5 se tedy nepoužijí.
3. **Popisy jmenují jen to, co produkční stránka opravdu ukáže.** Neukazuje se:
   - nic s `draft: true`, například blok Zdravotnice v Pro rodiče;
   - dokumenty, které ještě nevyšly;
   - cena z jiného roku.
4. **Co sbalit na tábor.** Je to nejsilnější praktická fráze, ale seznam věcí na webu není. Do té doby:
   - koncept otázky v FAQ (`s-sebou`) se přejmenuje na „Co sbalit na tábor?“ a zůstane konceptem;
   - seznam věcí jde do `docs/obsah-chybi.md`;
   - titulek Pro rodiče tuhle frázi neslibuje.
5. **Strukturovaná data.**
   - `Organization` dostane `alternateName`, `logo`, `description` a `foundingDate`.
   - `Event` dostane adresu místa, věk, popis, stav, způsob účasti a odkaz na přihlášku u nabídky. Vypíše se na hlavní stránce i na `/tabor/<rok>/`, ale dál jen s potvrzeným termínem.
   - Podstránky dostanou `BreadcrumbList`.
   - `FAQPage` ani `Article` ne: FAQ výsledky Google už neukazuje (průzkum § 6) a články nepotřebují víc než titulek.
6. **Co může udělat jen majitel**, jde do `docs/obsah-chybi.md`:
   - zápis do Firmy.cz a profil firmy na Googlu;
   - ruční kontrola našeptávače Seznamu;
   - seznam věcí s sebou;
   - termín, cena a sraz 2027 pro popisy.

## Global Constraints

- **Obsah se nevymýšlí.**
  - Každou část textů z tabulky ověř v `frontend/src/content/` i na produkční stránce (`node_modules/.cache/dist-prod`).
  - Část bez zdroje vypusť, nepiš ji jako koncept, a uveď to v reportu.
  - Report má tabulku: stránka → část textu → soubor, ze kterého plyne.
- **Cena:** jen `cena` z téhož roku jako akce (`cena.rok === rok`).
- **Téma 2027:** nikdy v titulku, popisu ani ve strukturovaných datech produkce.
- **Čeština:** všechna je v `cs.json`, hlídá to `tools/i18n.test.ts`.
- **Délky:**
  - titulek pevné stránky má celý nejvýš 60 znaků;
  - popis pevné stránky má 70 až 160 znaků;
  - každý popis má nejvýš 160 znaků.
- **Skripty:**
  - žádný nový klientský JS;
  - strukturovaná data jsou datový blok `application/ld+json`, escapovaný přes `jsonLd`, a na stránce je jen jeden;
  - `FAQPage` nikdy.
- **Rozpočty:** platí dál.
  - CSS hlavní stránky ≤ 28 000 B gzip.
  - Hlava ≤ 2 304 B (ADR 0025).
  - Jediný inline skript, CSP bez `unsafe-inline`.
- **Implementéři:**
  - nic se nestahuje ani neinstaluje;
  - port 4321 je tabu;
  - nikdy `git stash` ani `git clean`;
  - rychlý Playwright jen na portu 4398 (`playwright.fast.config.ts`).
- **Jazyk:**
  - próza v `.md` česky;
  - identifikátory, komentáře a commity anglicky;
  - konvenční commity s `Co-Authored-By` skutečného modelu.

## Review Focus

1. **Akce s termínem, ale s loňskou cenou** (`cena.rok ≠ rok`). Cena není v popisu ani v `Offer`.
   Test: Úkol 1 `campDescription`, Úkol 2 `structuredData`.
2. **Dnešní data:** 2027 nemá termín a stav je `pripravujeme`.
   - Popisy říkají „Termín upřesníme“.
   - Produkce nevypíše `Event`.
   - Žádný titulek ani popis neobsahuje `undefined`, `NaN`, `{`, `[` ani dvojitou mezeru.
   Test: Úkol 1 nad `dist-prod`.
3. **Uvozovky, `&`, `<` nebo `</script>` ve jméně z obsahu.**
   - V titulku a popisu jsou escapované jednou, nikde není `&amp;amp;`.
   - JSON-LD neukončí svůj skript.
   Test: Úkol 2 (jednotkový test se jménem `</script>"&`), Úkol 1 (dekódování entit nad sestavenými stránkami).
4. **Koncepty a téma 2027 se do produkce nedostanou.** Nejsou v `<meta>` ani v JSON-LD:
   - stránka ochrany údajů;
   - koncepty FAQ;
   - jméno a slovo tématu z `theme/2027`.
   Test: Úkol 2 nad `dist-prod`.
5. **Ke stažení bez dokumentů roku.** Popis nesmí slibovat přihlášku ke stažení, když na stránce žádná není.
   Test: Úkol 1 `downloadsDescription` v obou stavech.

---

### Úkol 1: Titulky a popisy

**Files:**
- Create:
  - `frontend/src/lib/descriptions.ts`
  - `frontend/src/lib/descriptions.test.ts`
- Modify:
  - `frontend/src/i18n/cs.json` (`pages.*`)
  - stránky v `frontend/src/pages/` (`index`, `tabor/[rok]`, `aktuality/index`, `galerie/index`, `galerie/[album]/index`, `o-nas`, `kontakty`, `ke-stazeni`, `pro-rodice`, `prihlaska`, `ochrana-osobnich-udaju/[...page]`)
  - `frontend/src/content/faq.json` (`s-sebou.otazka`)
- Test:
  - `frontend/src/lib/descriptions.test.ts`
  - `frontend/tests/shots/site.spec.ts`

**Interfaces:**
- Produces:
  - `campDescription(event: EventData): string`;
  - `downloadsDescription(year: number, hasDocuments: boolean): string`.

  Obě jsou v `lib/descriptions.ts` a texty berou z `cs.json` přes `fill`. Úkol 2 použije `campDescription` jako `description` u `Event`.

**Texty.** Titulek se píše bez přípony, `pageTitle` ji přidá. Část, kterou nejde ověřit, vypusť (viz Global Constraints).

| Stránka | Titulek (`nazev`) | Popis |
|---|---|---|
| `/` | Dětský tábor v Borači u Doubravníku | Neziskový dětský tábor ve stanech pro děti 6–16 let v Borači u Doubravníku, nedaleko Tišnova. Čtrnáct dní, celotáborová hra, malý kolektiv a bez mobilů. |
| `/tabor/<rok>/` | `{nazev} pro děti {od}–{do} let` | `campDescription` |
| `/aktuality/` | Aktuality a víkendové akce | Nástěnka dětského tábora Maledivy: víkendové akce, brigády v Borači, fotky z minulých let a co se právě chystá. |
| `/galerie/` | Fotky z dětského tábora | Fotky z dětského tábora Maledivy v Borači u Doubravníku, rok po roku: život ve stanech, celotáborová hra a táborové dny. |
| `/galerie/<album>/` | `Fotky: {album}` | Fotky z akce {album} dětského tábora Maledivy v Borači u Doubravníku, vybrané a seřazené jako v albu. |
| `/o-nas/` | O táboře: spolek, tým a jeden den na táboře | Kdo tábor Maledivy pořádá a vede: spolek od roku {odRoku}, hlavní vedoucí, zdravotnice a tým vedoucích. A jak vypadá jeden den na táboře. |
| `/kontakty/` | Kontakty na tábor v Borači u Doubravníku | Telefon a e-mail na hlavního vedoucího {jmeno}, údaje o spolku a IČO, adresa pro dopisy na tábor a sociální sítě. |
| `/ke-stazeni/` | Ke stažení: přihláška, posudek a loga | `downloadsDescription` |
| `/pro-rodice/` | Informace pro rodiče: doprava, stany, strava | Platba, storno, doprava vlakem, spaní ve stanech s podsadou, strava pětkrát denně a pošta pro děti. Odpovědi na časté otázky rodičů. |
| `/prihlaska/` | Přihláška na dětský tábor {rok} | Přihláška na dětský tábor Maledivy {rok} v Borači u Doubravníku: jestli jsou přihlášky otevřené a jak dítě přihlásit. |
| `/ochrana-osobnich-udaju/` | Ochrana osobních údajů | Popis z front matter `popis` (už existuje). |

Části textů, které je potřeba hlídat:
- „jeden den na táboře“ a „zdravotnice“ na `/o-nas/` platí, jen když produkce ukáže časovou osu a zdravotnici;
- „adresa pro dopisy“ na `/kontakty/` platí, jen když ji stránka ukáže.

Články, prohlížeč, kino a stránky fotek mají titulek a popis jako dnes.

- [ ] **Krok 1: Napiš padající testy**
  - `descriptions.test.ts`:
    - `'campDescription says the place, length and ages'`. Pro `tabor-2027.json` vrátí přesně `Letní tábor 2027, Borač u Doubravníku: 14 dní ve stanech pro děti 6–16 let. Termín upřesníme.`
    - `'campDescription names the dates once they are set'`. Pro `od: '2027-07-04', do: '2027-07-17'` obsahuje `formatTermin` těch dat.
    - `'campDescription names a price only of the same year'`:
      - s `cena: { castka: 5000, rok: 2026 }` a `rok: 2027` výsledek neobsahuje `Kč`;
      - s `rok: 2027` u ceny obsahuje `formatKc(5000)`.
    - `'downloadsDescription promises no form before the documents are out'`:
      - `(2027, false)` je přesně `fill(cs.documents.zadne, { rok: 2027 })`, mezera a `Pro média logo, barvy a obrázky pro sociální sítě.`;
      - `(2027, true)` začíná `Přihláška a další dokumenty k táboru 2027 ke stažení.`
    - Všechny výsledky mají 70 až 160 znaků.
  - `site.spec.ts`, `'every fixed page has a title of at most 60 characters and a description of 70 to 160'`: nad `dist-prod`, pro stránky z tabulky. Entity dekóduj jednou, `&amp;amp;` se nesmí objevit.
  - `site.spec.ts`, `'no title or description shows a placeholder or a missing value'`: nad `dist-prod`, všechny indexované stránky. Nesmí obsahovat `undefined`, `NaN`, `{`, `[` ani dvojitou mezeru.
  - `site.spec.ts`, `'titles and descriptions differ from page to page'`: nad `dist-prod`, indexované stránky.
- [ ] **Krok 2: Spusť testy**
  - Run: `cd frontend && npx vitest run src/lib/descriptions.test.ts`.
  - Run: rychlý Playwright `site.spec.ts -g "title|description"`.
  - Expected: FAIL.
- [ ] **Krok 3: Implementuj**
  - Postup:
    - texty do `cs.json` → `pages.*`;
    - stránky volají `pageTitle` a funkce z `lib/descriptions.ts`;
    - `faq.json` `s-sebou.otazka` = `Co sbalit na tábor?` (dál `draft: true`).
  - Věty `campDescription`:
    - `{nazev}, {misto}: {delkaDni} dní ve stanech pro děti {od}–{do} let. {termín}.`
    - Kde `{termín}` je `Termín upřesníme` nebo `Termín {formatTermin(od, do)}`, s cenou navíc ` Cena {formatKc}.`
  - Věty `downloadsDescription`:
    - bez dokumentů: `cs.documents.zadne` s rokem a za ním `Pro média logo, barvy a obrázky pro sociální sítě.`;
    - s dokumenty: `Přihláška a další dokumenty k táboru {rok} ke stažení. Pro média logo, barvy a obrázky pro sociální sítě.`
- [ ] **Krok 4: Spusť testy**
  - Run: `make lint && make test && make check`; rychlý Playwright `site.spec.ts`.
  - Expected: PASS.
- [ ] **Krok 5: Commit**
  - `git commit -m "feat: titles and descriptions in the words parents search"`

### Úkol 2: Strukturovaná data

**Files:**
- Modify:
  - `frontend/src/lib/structured-data.ts`
  - `frontend/src/lib/schemas.ts` (`eventSchema.adresa`)
  - `frontend/src/content/events/tabor-2027.json` (`adresa`)
  - `frontend/src/layouts/Layout.astro` (props `structured`, `crumbs`)
  - `frontend/src/pages/_landing.astro`, `frontend/src/pages/tabor/[rok].astro` a podstránky z Úkolu 1
  - `frontend/src/i18n/cs.json` (`drobky.uvod`)
- Test:
  - `frontend/src/lib/structured-data.test.ts`
  - `frontend/tests/shots/site.spec.ts`

**Interfaces:**
- Consumes: `campDescription` (Úkol 1); `BRAND_FILES` (`lib/brand-kit.ts`) kvůli adrese loga PNG; `routes`.
- Produces:
  - `structuredData(site: SiteData, origin: string, event?: EventData): object[]`: stejná signatura, víc polí;
  - `eventData(event: EventData, origin: string): object | undefined`: celý uzel `Event` i s `@context`, `undefined` bez termínu nebo pro koncept. `structuredData` ho přidá za spolek, `/tabor/<rok>/` ho předá do `Layout` sám.
  - `breadcrumbs(origin: string, trail: readonly Crumb[]): object` a `interface Crumb { name: string; path: string }`. Před stopu se přidá `Úvod` (`cs.drobky.uvod`, `/`).
  - `Layout` props:
    - `structured?: object[]`;
    - `crumbs?: readonly Crumb[]`.

    Layout vypíše jeden blok `<script type="application/ld+json">`: `structured` a za ním `breadcrumbs`, jen když stránka není `noindex` ani lab.

**Co přibude:**
- **`Organization`:**
  - `@id: origin + '#spolek'`;
  - `alternateName: cs.nazevWebu`;
  - `logo`: absolutní adresa PNG loga z `BRAND_FILES`;
  - `description: cs.pages.landing.popis`;
  - `foundingDate: String(poradatel.odRoku)`.
- **`Event`:**
  - `eventStatus: 'https://schema.org/EventScheduled'`;
  - `eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode'`;
  - `location.address`: `PostalAddress` s `addressLocality` a `postalCode` z `event.adresa` a `addressCountry: 'CZ'`, jen když `adresa` je;
  - `typicalAgeRange: '{od}-{do}'`;
  - `description: campDescription(event)`;
  - `image`: absolutní `og.jpg`;
  - `organizer: { '@id': origin + '#spolek' }`;
  - `offers.url`: absolutní `routes.prihlaska`, a to jen u potvrzené ceny.
- **`tabor-2027.json`:** `"adresa": { "obec": "Borač", "psc": "592 61" }`. Zdroj je blok Pošta pro děti v `landing.json`. Schéma: `adresa: z.object({ obec: z.string().min(1), psc: z.string().regex(/^\d{3} \d{2}$/) }).optional()`.
- **Drobečky** (jména jsou H1 stránek):
  - `/tabor/<rok>/`: ročník;
  - `/aktuality/`: Nástěnka;
  - `/aktuality/<slug>/`: Nástěnka a článek;
  - `/galerie/`: Galerie;
  - `/galerie/<album>/`: Galerie a album;
  - další stránky: `/o-nas/`, `/kontakty/`, `/ke-stazeni/`, `/pro-rodice/`, `/prihlaska/` a ochrana údajů, když je zveřejněná.

- [ ] **Krok 1: Napiš padající testy**
  - `structured-data.test.ts`:
    - `'the organisation names its logo, founding year and other name'`.
    - `'an event with dates gives its address, ages and description'`: `location.address.postalCode === '592 61'`, `typicalAgeRange === '6-16'`.
    - `'an event without dates or in draft gives no Event'`.
    - `'an offer carries the sign-up address, and only with the price of the year'`.
    - `'breadcrumbs start at Úvod and number their items from 1'`: položky jsou absolutní a stejné jako `canonical`.
    - `'a name with </script> cannot end the data block'`: `jsonLd` výsledku neobsahuje `</script`, `JSON.parse` vrátí původní jméno.
  - `site.spec.ts`:
    - `'every data block on a built page is valid JSON for schema.org'`: stránka ve `dist-prod` má nejvýš jeden blok `application/ld+json`, ten projde `JSON.parse` a každý objekt v něm má `@context: 'https://schema.org'`.
    - `'every indexed subpage has one breadcrumb trail ending at its own address'`: poslední `item` = `link[rel=canonical]`, hlavní stránka drobečky nemá.
    - `'production gives no Event while the camp has no date'`.
    - `'drafts and the hidden theme reach no meta or data block'`: v `<title>`, `<meta>` a JSON-LD ve `dist-prod` není jméno ani slovo tématu z `theme/2027`, otázka žádného konceptu z `faq.json` ani adresa ochrany údajů, dokud je koncept.
- [ ] **Krok 2: Spusť testy**
  - Run: `cd frontend && npx vitest run src/lib/structured-data.test.ts`; rychlý Playwright `site.spec.ts -g "data block|breadcrumb|Event|drafts and the hidden theme"`.
  - Expected: FAIL.
- [ ] **Krok 3: Implementuj**
  - Hlavní stránka už blok nevypisuje sama, předá `structured` do `Layout`.
  - Test „jediný inline skript“ (`site-check` nebo `csp.test`) dál pouští jen datové bloky.
- [ ] **Krok 4: Spusť testy**
  - Run: `make lint && make test && make check`; rychlý Playwright `site.spec.ts`.
  - Expected: PASS.
- [ ] **Krok 5: Commit**
  - `git commit -m "feat: the camp, its place and the way to each page for search engines"`

### Úkol 3: Dokumentace

**Files:**
- Create: `docs/adr/0027-titles-descriptions-and-structured-data.md`. Obsah: rozhodnutí 1–6 z hlavičky a řádky `Ruling:` z deníku plánu.
- Modify:
  - `PRODUCT.md`: § Pořadí prací bod 6 (6B hotovo, krok 6 hotový) a § Provoz (řádek o vyhledávačích: titulky, popisy, strukturovaná data, ADR 0027; přesměrování 301 ze starých adres přijde s verzí 1.0, průzkum § 6).
  - `docs/obsah-chybi.md`: oddíl Hledání. Patří do něj:
    - seznam věcí s sebou (fráze „co sbalit na tábor“);
    - Firmy.cz a profil firmy na Googlu (zapisuje majitel);
    - ruční kontrola našeptávače Seznamu podle `research/hledana-slova.md` § 4;
    - termín, cena a sraz 2027, které popisy čekají.
  - `CLAUDE.md`, tabulka Kde co je: `lib/descriptions.ts`, `lib/structured-data.ts` a pravidla délek.

- [ ] **Krok 1: Uprav soubory.** Česky, s diakritikou. Každé tvrzení ověř v kódu, hashe vezmi z `git log --oneline`.
- [ ] **Krok 2: Spusť kontrolu.**
  - Run: `make check`.
  - Expected: PASS.
- [ ] **Krok 3: Commit.**
  - `git commit -m "docs: titles, descriptions and structured data, step 6B"`
