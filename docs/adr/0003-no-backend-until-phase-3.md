# ADR 0003: Bez backendu do fáze 3; registrace navržena proti mock API

Datum: 2026-11-08. Stav: přijato.

## Kontext

Letošní přihlášky vyřizuje stávající WordPress (PDF + Google Forms). Nový web je dlouhodobě prototypovaný návrh; backend by se mohl zahodit s ním. Existuje `dt-maledivy-demo-backend` (FastAPI základ s auth, bez registrace) a `backend-specs.md` popisující registraci s e‑podpisem, PDF a párováním plateb.

## Rozhodnutí

- Fáze 1–2: žádný backend. CTA „Přihlásit dítě“ vede na přihlášku starého webu (URL v `site.json`).
- Fáze 3: registrace (ověření e‑mailu, podpis na papír, PDF). UI se navrhne v `lab/registration` proti mock odpovědím z `docs/api/registration.yaml`; kontrakt je zadáním pro backend.
- Backend bude ve složce `backend/` tohoto monorepa, FastAPI, odvozený z demo backendu; kód se přenese až s první registrační funkcí.
- Komunikace přes `/api/*` na stejné doméně, nginx proxy, žádné CORS.

## Důsledky

- Frontend nikdy nečte `PUBLIC_API_URL` napevno; dnes není potřeba vůbec.
- Mailpit je v compose profilu `dev` už teď, aby byl tok e‑mailů testovatelný, až backend přijde.
- Zdravotní údaje dětí (zvláštní kategorie GDPR) se na webu nesbírají ani ve fázi 3; řeší se po přihlášení mimo web.
