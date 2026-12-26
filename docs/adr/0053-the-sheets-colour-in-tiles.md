# ADR 0053: Barva velkého listu leží po dlaždicích

Datum: 2026-12-26. Stav: přijato. Doplňuje ADR 0016 (velký list) a 0028 (měření výkonu).

## Kontext

Papír velkého listu (`--sheet-paper`) jsou dvě vrstvy: textura po dlaždicích 512 px a nad ní poloprůhledná barva papíru jako přechod se dvěma stejnými zastávkami. Barva neměla určenou velikost, takže byla vysoká jako celá stránka.

Chromium takový přechod nakreslí rovnou, jen když výška stránky vyjde na celé pixely. Jinak ho bere jako opakovaný vzor a celý ho kreslí znovu pro každou dlaždici obrazovky. Která stránka na to doplatí, rozhodovala náhoda: stačilo přidat řádek textu. Hlavní stránka na telefonu šířky 390 px stála 1150 ms práce procesoru místo 250 ms, nejdražší dlaždice 75 ms místo 13 ms. Snímky za vteřinu na rychlém Macu nic neukázaly. Ozval se až test lišty, který čekal na první snímek po posunutí.

## Rozhodnutí

Obě vrstvy leží v dlaždicích textury: `background-size: var(--tex-size) var(--tex-size)`. Druhý rozměr je nutný, přechod nemá vlastní poměr stran a samotná šířka by nechala výšku na celé stránce.

## Důsledky

- Hlavní stránka na telefonu 1150 → 270 ms. U dalších stránek, které na výšku nevyšly, klesla práce při průchodu celou stránkou asi na polovinu až třetinu. Měřeno časem vlákna v trace (`RasterTask`, `tdur`), který nezávisí na zátěži stroje.
- Vzhled je stejný: rozdíl nejvýš 2 úrovně z 255 na sedmi hustotách obrazovky, ve dne i v noci, bez spár mezi dlaždicemi.
- Hlídá to test u `Cinema` (`frontend/src/components/album/album.test.ts`): kdo použije `--sheet-paper`, určí oba rozměry.
- Malé plochy se stejným vzorem (tlačítko, otázka, štítek, lišta) zůstávají, tam je celý přechod levný.
