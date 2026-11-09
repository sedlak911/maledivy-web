# ADR 0012: Stránka leží na dětském stole

Datum: 2026-11-09. Stav: přijato.

## Kontext

Pod hero dnes obsah leží na jednom krémovém listu a kolem něj je papírový stůl. Noční verze toho stolu působí nepřirozeně (uživatelské review P24). Majitel si prošel starý návrh (`../maledivy/demo-frontend/app`). Líbí se mu, jak tam celá stránka vyjede z vrstev mezi pláží a mořem (P34) a jak obsah leží na barevných lístečcích přilepených páskou (P35). Zvažoval dvě možnosti: nechat moře a scénu v pozadí, nebo nechat stránku scénu celou zakrýt a kolem obsahu ukázat dětský stůl ve školce (P36).

## Rozhodnutí

- Pod hero vyjede celá stránka a scénu zakryje. Počasí zůstává v hero, stránkou nepokračuje (P19 padá).
- Stránka je **školkový stůl**: světlá březová překližka s teplou kresbou dřeva. Deska je jedna vyměnitelná textura (token), aby šla snadno nahradit. Kdyby se dřevo neosvědčilo, je v záloze světlý papír jako ve starém návrhu, tedy smetanový papír s vláknem. Textura musí mít doložený původ pod CC0, nebo ji musí vygenerovat nástroj v repu.
- Obsah leží na **barevných lístečcích přilepených páskou** (žlutá, modrá, bílá, hnědá a další barvy z `DESIGN.md`) místo jednoho velkého listu. Nejdřív na hlavní stránce, ostatní stránky postupně ve svých krocích.
- Po okrajích stolu leží **skutečné předměty** dětského stolu a tábora: nůžky, propiska, pastelky, razítka a jejich otisky, lepidlo, guma; u jídla ešus a příbor. Jsou nakreslené a nasvícené jako hardware (špendlíky, sponky), tedy stín a odlesk podle tokenů světla, ne vystřižené z papíru. Každá stránka má trochu jinou sestavu (rozpis: `research/predmety-na-stole.md`).
- Předměty leží jen na okrajích, nikdy pod textem ani u ovládacích prvků. Nehýbou se, nedá se na ně kliknout a čtečka je přeskočí. Na obrazovce je jich jen pár. Na telefonu nanejvýš vykukují mezi sekcemi, celé leží až na tabletu a počítači.
- V noci je to stejný stůl pod stolní lampičkou: teplý kruh světla uprostřed a tmavší okraje. Nahrazuje noční papírový stůl.

## Důsledky

- Předměty jsou nová kategorie vedle hardwaru. Jejich počty, odstupy a světlo musí `DESIGN.md` popsat stejně přísně jako hardware a musí je hlídat test.
- Lampička je místní zdroj světla, stejně jako u banneru z ADR 0011. Jak se srovná s pravidly světla, řeší návrh stolu.
- Za obsahem se při scrollu neskládají pohyblivé vrstvy scény, takže stránka je na telefonu lehčí.
- Mění se pravidlo „text jen na `Paper`“ jen tím, že papírů je víc a mají různé barvy. Text dál leží jen na papíru.
- Práce se dělí: 3A stůl, vyjetí stránky a úvodní obrazovka; 3B obsah hlavní stránky; 3C detaily hero.
