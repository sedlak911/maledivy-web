# AGENTS.md

Krátký rozcestník pro libovolného agenta. Podrobnosti jsou v `CLAUDE.md`, pravidla designu v `DESIGN.md`, produkt v `PRODUCT.md`.

- Práce se dělá ve `frontend/` (Astro 7, statika). `make lint && make test` musí projít před každým commitem.
- Tokeny se generují z `DESIGN.md`; `tokens.generated.css` se neupravuje ručně.
- Próza česky, kód anglicky.
- Prototypy v `frontend/src/lab/`, produkční kód v `frontend/src/components/` a `frontend/src/pages/`.
- Rozhodnutí se zapisují do `docs/adr/`.
