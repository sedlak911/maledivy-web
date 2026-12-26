# ADR 0049: Kde se sestavuje produkce

Datum: 2026-12-26. Stav: návrh, čeká na majitele. Navazuje na ADR 0010 (originály fotek na server nejdou). Mění jednu věc, kterou majitel rozhodl 2026-11-09 v `docs/ops/kapacita-serveru.md`: buildy v GitHub Actions. Řeší nález Z132 z code review.

## Kontext

- **Web se musí stavět každou noc.** Zpráva v pruhu, konec tábora i stav ročníku závisí na dnešním datu a statická stránka se o něm dozví jen při sestavení.
- **Fotky potřebuje sestavení, ne návštěvník.** `frontend/src/lib/photos.ts` je čte z `media/` vedle repozitáře a Astro z nich dělá zmenšené varianty bez metadat. `media/` má jen Mac majitele: repozitář je veřejný, na fotkách jsou děti a z historie gitu se nic nedá smazat.
- **Proto dnes nejde zveřejnit ani jednu fotku.** Docker `media/` nedostane (`.dockerignore`), GitHub Actions ho nemají. Sestavení prochází jen díky tomu, že žádná zveřejněná fotka z `media/` není; první ho zastaví všude kromě Macu.
- **Dokumenty si odporovaly:** `deploy.md` stavěl na VPS, `kapacita-serveru.md` v GitHub Actions a `backup.md` tvrdil, že výběr fotek je v gitu.

Kolik sestavení stojí (změřeno 2026-12-26 na Macu, na serveru to bude jinak):

| Sestavení | Procesor | Paměť |
|---|---|---|
| dnešní produkce, 24 stránek, 40 obrázků | 4–7 s | 0,7–0,9 GB |
| laboratoř s 15 ukázkovými fotkami, 475 obrázků, prázdná mezipaměť | 189 s | 1,3 GB |
| totéž s plnou mezipamětí | 8 s | 0,8 GB |

Z jedné fotky vznikne kolem třiceti souborů a stojí to asi 12 s procesoru. Sto fotek je tedy dvacet minut na jádru Macu, na sdíleném jádru VPS víc [odhad]. Bez mezipaměti by se to platilo každou noc znovu.

## Možnosti

**A. Staví Mac, server jen servíruje.** `make build` a odeslání hotového `dist/` přes `rsync`.

- Pro: nejméně práce, žádné sestavování na serveru, fotky opustí Mac jen v podobě, v jaké jsou na webu.
- Proti: Mac by musel být každou noc zapnutý a na síti. O dovolené nebo na táboře se web nepřestaví, a zrovna tehdy se datum mění nejvíc.
- Proti: na web se dostane to, co na Macu zrovna je, i neuložené změny.

**B. Staví server, z repozitáře a ze zmenšeného výběru fotek.** Mac udělá kopie jen těch fotek, které obsah zveřejňuje: nejvýš 2 400 px na šířku, bez EXIF, XMP a IPTC. Přes SSH je pošle do složky na serveru, kam nginx nevidí, a server z ní každou noc staví.

- Pro: noc nezávisí na Macu a staví se vždy to, co je v repozitáři.
- Pro: 2 400 px je velikost, kterou web sám nabízí ke stažení (ADR 0034, `DOWNLOAD_WIDTH`). Na serveru tak není nic, co by nebylo veřejné, a fotky nevidí žádná další firma.
- Pro: ve verzi 0.2 budou fotky na serveru a každá změna v administraci spustí nové sestavení (ADR 0010), takže se tahle cesta nezahodí.
- Proti: server potřebuje paměť na sestavení. Se 4 GB RAM je to bez obav, se 2 GB jen se swapem.
- Proti: po přidání fotky je o krok víc. Když se zapomene, sestavení se zastaví a řekne, která fotka chybí; na webu zůstane včerejší podoba.

**C. Staví GitHub Actions, výběr fotek leží v soukromém úložišti.** Workflow si výběr stáhne klíčem, postaví image a server si ho vyzvedne.

- Pro: server nestaví, zůstane rozhodnutí z 2026-11-09.
- Proti: fotky dětí projdou přes další dvě firmy, úložiště a GitHub (běh i hotový image). Obě by byly dalšími zpracovateli osobních údajů.
- Proti: klíč k fotkám by byl uložený v nastavení veřejného repozitáře.
- Proti: ve veřejném repozitáři GitHub plánované běhy po 60 dnech bez aktivity sám vypne a ve špičce je opozdí nebo vynechá ([dokumentace](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows)). Web se mění málo, takže noční přestavba by jednou potichu přestala.

Fotky v gitu, ani přes Git LFS, možnost nejsou: byly by veřejné i s historií.

## Rozhodnutí (návrh)

**Varianta B.** Jako jediná staví každou noc bez Macu, a přitom fotky nikomu dalšímu nedá. Náhled na GitHub Pages zůstává v Actions (ADR 0036), ukazuje jen ukázkové fotky přírody.

Nic z toho ještě není napsané. Až to majitel potvrdí:

1. **Příkaz na Macu** zmenší zveřejněné fotky do `media-web/` (mimo git) a pošle je na server (`rsync --delete`). Test odmítne soubor s metadaty nebo širší než 2 400 px.
2. **`frontend/Dockerfile`** dá `media-web/` sestavovací fázi na místo `media/`; do výsledného image jdou jen hotové varianty. `.dockerignore` vylučuje `media/` dál, takže originály do Dockeru nevstoupí ani na Macu. `make up` a `make nightly` složku založí, aby se stavělo i bez fotek.
3. **Mezipaměť obrázků** (`node_modules/.astro`) přežije mezi sestaveními přes `RUN --mount=type=cache`. První sestavení po větším přírůstku fotek se pustí ve dne.
4. **Odebrání fotky** (odvolaný souhlas): pryč z obsahu i z `media/`, poslat výběr, `make nightly` a nakonec `docker builder prune -af`, protože fotka zůstává i v mezipaměti sestavení. Postup patří do `deploy.md`.

## Důsledky

- Server má mít 4 GB RAM; na stroji se 2 GB je potřeba swap.
- Zmenšený výběr je na dvou místech, na Macu a na serveru. Zálohuje se jen Mac.
- Dokud návrh neplatí, staví se všude bez `media/` a žádnou fotku z něj nejde zveřejnit.
- `deploy.md`, `kapacita-serveru.md` a `backup.md` popisují variantu B a říkají, že čeká na potvrzení. Vybere-li majitel jinou, mění se všechny tři spolu s tímto ADR.
