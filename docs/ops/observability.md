# Telemetrie a analytika

## Co měříme

| Co | Nástroj | Kam |
|---|---|---|
| Návštěvnost, zdroje, stránky | zatím nic; web nesbírá cookies a vlastní nástroj na to nemá (ADR 0011) | rozhodne se s nasazením |
| Chyby skriptů na stránkách | `POST /_chyba` → nginx kontejneru `web` | soubor na den ve volume `js_errors`, 30 dní (§ Chyby stránek) |
| Web Vitals (LCP, INP, CLS), trasování načtení | OpenTelemetry browser SDK → `otel-collector` (OTLP/HTTP) | ClickStack (HyperDX), endpoint v `.env` `CLICKSTACK_OTLP_ENDPOINT` |
| Logy nginx | stdout kontejneru → Docker logging, nejvýš 3 soubory po 10 MB | TODO: otel filelog receiver nebo Vector |
| Backend (verze 0.2) | OTel SDK pro FastAPI | stejný collector |

## Chyby stránek

Když na stránce spadne skript, stránka pošle `POST /_chyba` a všechno podstatné má v adrese: `m` je zpráva, `s` soubor a řádek, `p` cesta stránky. Tělo požadavku se nečte. Na stránce to dělá `frontend/src/scripts/report.ts`, na serveru `location = /_chyba` v `ops/nginx/nginx.conf`.

**Co se pošle.** Jen první chyba stránky, protože další obvykle plynou z ní, a jen ze stránek, které mají skript (hlavní stránka, kino, stránka fotky, ročník, Kokosy, seznam věcí). Chyby rozšíření prohlížeče a zrušené čekání se neposílají. Chybu v hlavovém skriptu hlášení nezachytí (code review Z98). Vývojový server a náhled na GitHub Pages neposílají nic. Zkouší to `frontend/tests/shots/report.spec.ts`.

**Co se zapíše.** Jeden řádek JSON: čas (UTC), dotaz tak, jak přišel, a prohlížeč (nejvýš 300 znaků). IP adresa v něm není a požadavek, přijatý ani odmítnutý, není ani v běžném logu nginx.

```
{"time":"2026-12-26T00:32:55+00:00","args":"m=TypeError%3A%20x%20is%20undefined&s=hero.js%3A12&p=%2Fgalerie%2F","agent":"Mozilla/5.0 …"}
```

**Odpovědi.** `204` zapsáno; `405` jiná metoda než POST; `414` dotaz delší než 2 048 znaků; `413` tělo přes 1 kB; `429` nad limit. Zapisuje se jen to, co dostalo `204`.

**Limit.** Dvě hlášení za minutu na celý web, nárazově dvacet. Není to na návštěvníka: za proxy mají všichni stejnou adresu a hlídá se disk, ne lidé. Při velké závadě tak část hlášení chybí, ale že se něco děje, je z nich vidět. Kdyby někdo limit vyčerpával bez přestávky, zabere to za 30 dní nejvýš asi 540 MB.

**Jak dlouho záznam žije.** 30 dní, pak ho smaže `make nightly`, hned prvním krokem, i když se sestavení té noci nepovede (`deploy.md` § Noční sestavení). Dokud noční sestavení neběží, nemaže je nikdo. Volume přežije výměnu kontejneru, do záloh nepatří.

**Čtení** (dotaz se rozbalí a řídicí znaky zůstanou vypsané, protože obsah píše kdokoli z internetu):

```
docker compose exec -T web sh -c 'cat /var/log/js-errors/*.log' | node -e '
for (const line of require("fs").readFileSync(0, "utf8").split("\n").filter(Boolean)) {
  const { time, args, agent } = JSON.parse(line);
  console.log({ time, ...Object.fromEntries(new URLSearchParams(args)), agent });
}'
```

**Pro reverzní proxy na VPS (TODO serverového projektu):** její vlastní log by adresu `/_chyba?…` uložil i s IP návštěvníka. Tuhle cestu ať nezapisuje.

## Zásady

- Žádné osobní údaje v telemetrii (viz `security.md`). Do `/_chyba` patří jen cesta stránky, ne celá adresa s dotazem.
- Browser SDK se načítá až po `load` a jen pokud je `PUBLIC_OTEL_ENDPOINT` nastaven; na vývoji vypnuto.
- Sampling: chyby 100 %, trasování 10 %.
- Collector config: `ops/otel/collector.yaml`.

## Rychlé ladění

- `make logs` pro kontejnery.
- ClickStack: hledat podle `service.name=maledivy-web`, atribut `deployment.environment`.

TODO (fáze 2): zapojit browser SDK do `Layout.astro`, dashboard Web Vitals v HyperDX.
