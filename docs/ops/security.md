# Bezpečnost webu

Co web vyžaduje od serveru a co si zajišťuje sám. Hardening VPS je zvláštní projekt.

## Hlavičky (nginx, `ops/nginx/security-headers.conf`)

| Hlavička | Hodnota | Proč |
|---|---|---|
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains` | jen HTTPS; preload až po ověření na produkci |
| `Content-Security-Policy` | `default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'sha256-…'; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'` | TODO: nahradit `'unsafe-inline'` u stylů hashi, pokud to Astro 7 CSP podpora umožní bez ztráty scoped stylů; skripty jen `'self'` (GSAP bundlovaný) |
| `X-Content-Type-Options` | `nosniff` | |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` | web nic z toho nepotřebuje |
| `X-Frame-Options` | `DENY` | pro starší prohlížeče vedle `frame-ancestors` |

## Zásady v kódu

- Žádné inline skripty mimo to, co Astro bundluje, a jeden skript v `<head>` povolený hashem (ADR 0005, `tools/csp.test.ts`); žádné externí CDN (fonty i GSAP self-hosted).
- Strukturovaná data jsou na každé indexované stránce jeden blok `<script type="application/ld+json">`, vypisuje ho `Layout`. Prohlížeč takový blok nespouští a CSP se ho netýká, výjimka z ADR 0005 tím nevzniká. Znak `<` se v nich escapuje, takže text z obsahu blok neukončí.
- Žádné cookies; analytika (Umami) bez cookies. Cookie lišta existuje jako komponenta, zapne se jen při změně.
- Formulář (verze 0.2): `POST` na `/api/*`, server-side validace, rate limit v nginx (`limit_req`), CSRF token, žádné zdravotní údaje.
- Nahrávání fotek (fáze 4): jen autentizovaný backend, žádný přímý upload do `media/`.
- Závislosti: `npm audit` v CI, Dependabot/Renovate TODO.

## Odchozí volání z VPS

Jediné odchozí volání webu je časovač počasí na `api.open-meteo.com` (HTTPS, bez klíče, bez údajů o návštěvnících). Do `weather.json` projde jen výčet polí z `frontend/tools/fetch-weather.mjs`, ostatní se zahodí. Prohlížeč návštěvníka s třetí stranou nemluví.

## Telemetrie a osobní údaje

- Do ClickStacku jdou jen technická data (chyby, Web Vitals, trasování); nikdy obsah formulářů, e‑maily nebo jména. IP se u Umami anonymizuje.
