# Telemetrie a analytika

## Co měříme

| Co | Nástroj | Kam |
|---|---|---|
| Návštěvnost, zdroje, stránky | zatím nic; web nesbírá cookies a vlastní nástroj na to nemá (ADR 0011) | rozhodne se s nasazením |
| Chyby v prohlížeči, Web Vitals (LCP, INP, CLS), trasování načtení | OpenTelemetry browser SDK → `otel-collector` (OTLP/HTTP) | ClickStack (HyperDX), endpoint v `.env` `CLICKSTACK_OTLP_ENDPOINT` |
| Logy nginx | stdout kontejneru → Docker logging | TODO: otel filelog receiver nebo Vector |
| Backend (verze 0.2) | OTel SDK pro FastAPI | stejný collector |

## Zásady

- Žádné osobní údaje v telemetrii (viz `security.md`).
- Browser SDK se načítá až po `load` a jen pokud je `PUBLIC_OTEL_ENDPOINT` nastaven; na vývoji vypnuto.
- Sampling: chyby 100 %, trasování 10 %.
- Collector config: `ops/otel/collector.yaml`.

## Rychlé ladění

- `make logs` pro kontejnery.
- ClickStack: hledat podle `service.name=maledivy-web`, atribut `deployment.environment`.

TODO (fáze 2): zapojit browser SDK do `Layout.astro`, dashboard Web Vitals v HyperDX.
