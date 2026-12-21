# ADR 0041: Bordó je barva tábora

Datum: 2026-12-21. Stav: přijato. Přál si majitel: bordó ze starého webu je „taková naše táborová barva“ a má být na novém webu poznat, třeba na kartonu pod logem.

## Kontext

Vedoucí nosí na táboře bordó trička a starý web měl tmavě červenou patičku a podtržení v menu. Nový web měl `paper-wine #7A1F3D` v paletě, ale použil ho jen na závěsech kina a na obálkách alb. Přízvuk nesla korálová, která tábor nepřipomíná.

## Rozhodnutí

- **`paper-wine` je táborová barva.** Hodnota zůstává: odpovídá tričkům na společné fotce.
- Nese ji to, co je „naše“: karton pod logem (lišta, patička, úvodní obrázek pro Facebook), trička všech kreslených vedoucích, vlaječky ročníků, papírové pásky na lístečcích a na kartě tábora, vzorník pro média.
- **Kde právě jste:** položka menu s otevřenou stránkou má vlnku v `color-camp` a `aria-current`, stejně zvolený štítek filtru. V noci je `color-camp` světlejší (`night-camp`).
- Tlačítka zůstávají žlutá, chyby `ink-danger`, razítka korálová. Bordó plocha pod textem je jen na obálkách alb a vlaječkách, vždy s krémovým textem.

## Důsledky

- Papírová páska už není korálová: tóny jsou bordó, palmová a mořská.
- Jiný odstín je jeden řádek v `DESIGN.md` a `make assets`.
