# ADR 0006: Hero reaguje na klepnutí a moře plyne

Datum: 2026-11-09. Stav: přijato.

## Kontext

Návrh hero počítal s jednou choreografií při scrollu a třemi idle smyčkami (mraky, listy, slunce). Majitel čekal to, co měla jeho stará verze: moře, které pořád plyne, a palmu, která se po klepnutí zatřese a shodí kokos. Nic z toho v `DESIGN.md` nebylo. Pravidlo přechodného pohybu (nejvýš 2° a 3 px) by reakci palmy vylučovalo. Fixed vrstvy navíc v návrhu zůstávaly za listem i po skončení choreografie, takže na širokém okně by ze stran listu místo stolu bylo moře, a průtrh ve stole by nedával smysl.

## Rozhodnutí

- Moře plyne v CSS smyčce po dlaždici periodické v `2 × --tex-size`, ve dvou tónech různou rychlostí, a houpe se. Směr je doleva, jak se stará verze skutečně hýbala (její komentář „flows right“ neodpovídal kódu).
- Palma reaguje na klepnutí přes GSAP. Hodnoty jsou ze staré verze. Odlet mraků stará verze měla, ale majitel ho zrušil.
- Reakce palmy je výjimka z limitu přechodného pohybu: je to dekorace, není fokusovatelná, nic na ní neleží. Při pauze a reduced motion nereaguje.
- Zadní skupina na konci trasy mizí (`autoAlpha 0` v 85–100 %), takže kolem listu je stůl.
- Palmy a mraky mají stín z liftu 3, i když letí rychlostí liftu 4: lift 4–5 smí být jen statický.
- ADR 0002 platí dál: GSAP jen pro hero, smyčky v CSS, stejný rozpočet JS.

## Důsledky

- Na úvodní stránce běží o dvě pohyblivé vrstvy víc. Na telefonu se proto rozpočet 25 vrstev drží jen s pěti listy na palmu a bez samostatné vrstvy paprsků.
- Palma má klikatelnou plochu nad obsahem hero, proto `.hero__content` propouští klepnutí a tlačítka je berou zpět.
- Přepínač pauzy zastaví smyčky i reakce, ale ne rozlet při scrollu: ten spouští návštěvník sám.
