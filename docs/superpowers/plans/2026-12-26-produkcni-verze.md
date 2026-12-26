# Produkční verze webu: plán

**Stav:** rozpracováno

Zadání majitele z 26. 12. 2026: „Udělej z toho webu produkční verzi, ten nejlepší táborový web, který kdy vznikl.“ Navazuje na schválený návrh `docs/superpowers/specs/2026-12-21-finalni-podoba-stranek-design.md` a na plán `2026-12-21-finalni-podoba-stranek.md`. Pracuje se na `feat/foundation`, bez commitů, dokud o ně majitel neřekne; nic se nenasazuje.

## Co je špatně dnes

Produkční sestavení je zdravé, ale vypadá jako polovina webu: všechno, co majitel nepotvrdil, z něj zmizí. Chybí den na táboře, kroky přihlášení, seznam věcí, mapa a většina odpovědí pro rodiče. Texty mezitím slibují, co stránka neukáže.

Velkou část toho ale tábor sám dávno zveřejnil: v přihlášce 2026, v propozicích 2022 a na starém webu (`research/oficialni-dokumenty-tabora-2026-12.md`). To nejsou návrhy, to jsou potvrzená slova tábora.

## 1. Obsah z dokumentů tábora do produkce

- [x] `den`, `prihlaska`, `proRodice`, `rocniky`, `mapa` v `landing.json`, `faq.json`, `baleni.json`, `zahrnuje` v `tabor-2027.json`: přepsat podle dokumentů, `draft` jen u zbytku. Hodiny dne a déšť mají vlastní `draft`.
- [x] Test, který drží fakta z dokumentů (storno 30 %, spacák −10 °C, 16× prádlo, celá částka předem).
- [x] Texty, které slibovaly víc, než stránka ukáže (ADR 0027).

## 2. Slabá místa vzhledu

- [x] Krémový pruh mezi břehem a vlnou v patičce.
- [x] Hlavní stránka: osamělý lísteček „Více o nás“, skoro prázdný lístek Galerie.
- [x] O nás: osamělý palmový list.
- [x] Přihláška, Pro rodiče, Kontakty: karty přes celou šířku s prázdnou půlkou.
- [x] Kontakty: kmeny smrků na mapě cesty bez korun.
- [x] Ke stažení: média až dole.
- [x] Nástěnka: rok s jedním kouskem nechává půl desky prázdnou.
- [x] Navíc, nalezeno při prohlídce: lísteček sám na poslední řadě (tablet), uříznuté poslední písmeno „Odpoledne“ (Firefox a vypnutý pohyb na širokém okně), věta v záhlaví přes korunu stromu, vláček přes číslo kroku, ikona webu bylo výchozí logo Astra.

## 3. Provoz před 1.0

- [x] S6, S7, S9, Z133, Z134, Z96 z code review.
- [ ] Z132, kde se staví: návrh je ADR 0049, **rozhoduje majitel**.
- [ ] Z135, `@google/design.md` jako závislost místo `npx`: stažení balíčku **schvaluje majitel**.
- [x] Přesměrování starých adres WordPressu.
- [ ] Skutečný obraz Dockeru ověřený `curl` podle `docs/ops/deploy.md`. Zatím ověřená jen konfigurace nginx na lokálním obrazu 1.29.1 (187 starých adres, hlavičky, `/_chyba`); celý obraz by stáhl základ z Docker Hubu.
- [x] Ochrana údajů připravená: majitel doplní hosting a dvě doby uchování a smaže `draft`. Nevyplněné místo zastaví sestavení.

## 4. Kokosy

- [x] Stránka `/kokosy/`: deset tábornických zkoušek a trénink doma podle karet tábora. Hravé, funguje i bez skriptu.

## 5. Rok, který teprve přijde

Přidáno během práce: s termínem v obsahu by hlavní stránka přerostla rozpočet o 86 B a sestavení by se zastavilo v den, kdy se otevřou přihlášky.

- [x] Generálka `make rehearse` (`frontend/tools/rehearse.ts`): produkční sestavení v osmi stavech, které přijdou, i s tím, co má návštěvník číst. Běží v `make check`.
- [x] Co našla: rozpočet hlavní stránky, tlačítko vedoucí bez varování na PDF, měsíc tábora podle loňska, falešné „id dvakrát“ po odhalení tématu, prázdná půlka hlavní stránky a upoutávka na rok, který proběhl, tlačítko „Zeptat se na termín“ u proběhlého tábora.

## 6. Dvě nezávislé kontroly

Změny četli dva kontroloři, kteří je nepsali. Každý nález je ověřený a opravený, většina má test:

- [x] Produkční styly nesly jména kusů filmu z tajného tématu a laboratoř (ADR 0054).
- [x] Sestavení prošlo i bez písem z Google Fonts a web by vyšel v Arialu (ADR 0054, vyzkoušeno bez sítě).
- [x] „Termín, cena a místo“ z Přihlášky vedl po odhalení tématu na film, kde údaje nejsou; popis a data té stránky je slibovaly.
- [x] Plný tábor s PDF: „Zapsat do pořadníku“ otevřelo soubor bez varování. Teď vede na kontakty a soubor je vedle, označený.
- [x] Po táboře Přihláška odkazovala na kartu tábora, která už tam není, a měsíc tábora brala z loňska.
- [x] První `make up` podle návodu nešel spustit bez klíče k měření, které ještě neběží.
- [x] `make nightly` při opakované chybě sestavení nemazala záznamy chyb po 30 dnech; návod k ní radil hlavičku, která o výsledku nic neříká; Astro hlásilo autorům údaje o serveru.
- [x] Drobnosti: vypnuté tlačítko Přehrát vypadalo jako zapnuté, datum v patičce, dvě věty v ochraně údajů, pojistka generátoru obrysů.

## 7. Ověření

- [x] Snímky všech stránek 390, 1024 a 1440 px ve dne i v noci, bez JS, s omezeným pohybem, z klávesnice.
- [x] Firefox 162, Chromium a WebKit systému (odpovídá Safari 18). Našlo to vážnou chybu první návštěvy v Safari (`untilStyled`, Z44).
- [x] `make check`: 1 644 testů, produkční sestavení a osm stavů generálky.
- [x] Celá sada Playwrightu na 390, 1024 a 1440 px: 2 798 prošlo, 70 přeskočeno (testy určené pro jinou šířku nebo jiný stav obsahu), 0 pádů. Po poslední opravě znovu dotčené sady (563 prošlo).
- [x] `make perf`: 28 z 28, LCP nejvýš 1,4 s, CLS nejvýš 0,0001. Našlo skok seznamu Co sbalit o 205 px, když na pomalém připojení dorazil skript; stejně skákaly Kokosy. Řádek má teď místo od začátku.
- [ ] Skutečný iPhone a Safari 27: majitel, `/pro-rodice/co-sbalit/` a její tisk, hlavní stránka, kino.
- [ ] Celý obraz Dockeru na serveru (§ 3).

## 8. Dokumenty

- [x] ADR 0048 až 0054, `PRODUCT.md`, `DESIGN.md`, `CLAUDE.md`, `docs/obsah-chybi.md`, `docs/ops/`, review.
