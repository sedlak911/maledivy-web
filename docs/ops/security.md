# Bezpečnost webu

Co web vyžaduje od serveru a co si zajišťuje sám. Hardening VPS je zvláštní projekt.

## Hlavičky (nginx, `ops/nginx/security-headers.conf`)

| Hlavička | Hodnota | Proč |
|---|---|---|
| `Strict-Transport-Security` | `max-age=300` | jen HTTPS, zatím na pět minut a jen pro tuhle doménu; zvedá se po krocích podle `deploy.md` § HSTS |
| `Content-Security-Policy` | `default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'sha256-…'; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'` | TODO: nahradit `'unsafe-inline'` u stylů hashi, pokud to Astro 7 CSP podpora umožní bez ztráty scoped stylů; skripty jen `'self'` (GSAP bundlovaný) |
| `X-Content-Type-Options` | `nosniff` | |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` | web nic z toho nepotřebuje |
| `X-Frame-Options` | `DENY` | pro starší prohlížeče vedle `frame-ancestors` |

## Zásady v kódu

- Žádné inline skripty mimo to, co Astro bundluje, a jeden skript v `<head>` povolený hashem (ADR 0005, `tools/csp.test.ts`); žádné externí CDN (fonty i GSAP self-hosted). Hash z hotových stránek porovnává s CSP každé produkční sestavení, i v Dockeru, a když nesedí, spadne (`checkScriptPolicy` ve `frontend/tools/site-check.ts`).
- Strukturovaná data jsou na každé indexované stránce jeden blok `<script type="application/ld+json">`, vypisuje ho `Layout`. Prohlížeč takový blok nespouští a CSP se ho netýká, výjimka z ADR 0005 tím nevzniká. Znak `<` se v nich escapuje, takže text z obsahu blok neukončí.
- Žádné cookies a žádná analytika (ADR 0011). Lišta o tom je `CookieNote.astro` (ADR 0026): řekne, že web cookies nesbírá a pamatuje si jen volby návštěvníka.
- Formulář (verze 0.2): `POST` na `/api/*`, server-side validace, rate limit v nginx (`limit_req`), CSRF token, žádné zdravotní údaje.
- Nahrávání fotek (fáze 4): jen autentizovaný backend, žádný přímý upload do `media/`.
- Závislosti: testy ani `npm audit` žádné CI nepouští, `npm audit` se pouští ručně (`cd frontend && npm audit`) před nasazením. Verze obrazů zvedá člověk podle `deploy.md` § Verze obrazů. Jestli to má hlídat Dependabot nebo Renovate, rozhodne majitel.

## Kontejner `web`

Kdyby v nginx byla díra, útočník uvnitř web nepřepíše a z neveřejných věcí najde jen záznamy o chybách stránek. Ven do sítě se z kontejneru dostane, to je věc firewallu serveru. Drží to `frontend/Dockerfile` a `docker-compose.yaml.dist`, hlídá `frontend/tools/compose.test.ts`:

- **Bez roota:** nginx běží jako uživatel `nginx` (uid 101). Port 80 uvnitř kontejneru smí otevřít kdokoli, Docker to dovoluje od verze 20.10.
- **Jen pro čtení** (`read_only`): zapisuje se do `/tmp` (tmpfs, nejvýš 16 MB: pid a dočasné soubory) a do volume `js_errors` (chyby stránek, `observability.md`). Počasí je připojené jen pro čtení.
- **Žádná oprávnění navíc:** `cap_drop: [ALL]` bez jediného `cap_add` a `no-new-privileges`.
- **Port jen na `127.0.0.1`,** před ním reverzní proxy.

## Odchozí volání z VPS

Za provozu je jediné odchozí volání webu časovač počasí na `api.open-meteo.com` (HTTPS, bez klíče, bez údajů o návštěvnících). Do `weather.json` projde jen výčet polí z `frontend/tools/fetch-weather.mjs`, ostatní se zahodí. Prohlížeč návštěvníka s třetí stranou nemluví.

Při sestavení (noční `make nightly`) ven jdou ještě tři spojení, žádné s údaji návštěvníků:

- **npm registry:** `npm ci` stáhne závislosti.
- **Google Fonts:** sestavení stáhne soubory písem, web je pak servíruje sám.
- **Docker Hub:** základní image Node a nginx, verze jsou ve `frontend/Dockerfile`.

Čtvrté by si přidalo Astro: hlásí autorům svou verzi, procesor a paměť serveru. V image je to vypnuté (`ASTRO_TELEMETRY_DISABLED`).

## Telemetrie a osobní údaje

- Do ClickStacku jdou jen technická data (chyby, Web Vitals, trasování); nikdy obsah formulářů, e‑maily nebo jména. Logy Dockeru nesou IP adresy, proto je compose omezuje na tři soubory po 10 MB.
- Chyby skriptů posílají stránky na vlastní server (`POST /_chyba`), ne třetí straně. Záznam nemá IP adresu ani cookie a po 30 dnech se smaže; co v něm je, popisuje `observability.md` § Chyby stránek.
