# ADR 0010: Verze 0.1, 0.2 a 1.0 a odkud web bere obsah

Datum: 2026-11-09. Stav: přijato. Nahrazuje číslování fází z ADR 0003; jeho pravidla o backendu platí dál.

## Kontext

ADR 0003 dělil práci na fáze: bez backendu do fáze 3, registrace ve fázi 3. Majitel 2026-11-09 práci přečísloval: 0.1 je celý veřejný web bez backendu, jen lokálně; 0.2 přidá backend (účty, přihláška online, administrace, fotky a aktuality na serveru); 1.0 je plná verze online. Vydává se jen plná verze a Vánoce 2026 jsou přání, ne termín. Fotky, aktuality a účty budou ve 0.2 na serveru a 0.1 s tím má počítat.

## Rozhodnutí

- Verze nahrazují fáze z `PRODUCT.md`. Z ADR 0003 platí dál: FastAPI v `backend/`, `/api/*` na stejné doméně bez CORS, zdravotní údaje dětí se na webu nesbírají.
- Veřejné stránky zůstanou statické i ve 0.2. Změna v administraci spustí nové sestavení: projeví se za pár minut, ale výpadek backendu veřejné stránky neshodí.
- Ve 0.1 je obsah v souborech `frontend/src/content/` jako dnes. Stránky ho čtou jen přes `frontend/src/lib/load.ts` a fotky přes `frontend/src/lib/photos.ts`, takže ve 0.2 se mění tyhle dva soubory, ne stránky. Stránka článku, která dnes čte `astro:content` přímo, se převede.
- Mock server přijde až se začátkem 0.2, pro soukromé stránky. Stránky účtu s mock daty vzniknou po 0.1 a jen v labu.
- Ve 0.1 vede žluté „Přihlášení“ na `/prihlaska/` s přihláškou ke stažení, jako na starém webu. Od 0.2 je tam rozcestí: přihlásit se do účtu, nebo přihlásit dítě bez účtu.
- Originály fotek na server nepůjdou, úložiště VPS ON na ně nestačí. Na serveru je veřejný výběr; kompletní sada je ve 0.1 mimo server (dnes Rajče), od 0.2 za účtem rodiče.

## Důsledky

- Do vydání 1.0 běží WordPress a vyřizuje přihlášky. Když 1.0 nebude včas, přihlášky 2027 poběží přes něj.
- Nová aktualita ve 0.1 znamená úpravu souboru a nové sestavení; web se mění málokdy, takže to majiteli stačí.
- `docs/api/registration.yaml` zůstává zadáním pro backend a rozšíří se o účty a administraci, až přijde 0.2.
- Majitelovy nápady pro 0.2 zahrnují zdravotní potvrzení vedoucích. Jsou to údaje zvláštní kategorie a rozhodne se o nich s návrhem 0.2.
