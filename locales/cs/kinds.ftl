# The writer's own labels of elements (a character, a place, an idea…), each with a name and a colour. They change nothing that is printed: what an element is in the document is said by Set as. The messages are named kinds, as the code names them.

kinds-kind = Druh
kinds-title = Druhy prvků
kinds-subtitle = Čím mohou prvky tohoto projektu být: tolik druhů, kolik práce potřebuje, každý s barvou.
kinds-new = Nový druh
kinds-new-ellipsis = Nový druh…
kinds-change = Změnit druh
kinds-manage = Druhy tohoto projektu…
kinds-none-of-them = Žádný
kinds-none = Zatím žádné druhy. Druh je název a barva: postava, místo, událost, pramen, argument, cokoli práce potřebuje.
kinds-name = Název
kinds-name-taken = Druh s tímto názvem už existuje.
kinds-colour = Barva
kinds-colour-teal = Modrozelená
kinds-colour-amber = Jantarová
kinds-colour-violet = Fialová
kinds-colour-rose = Růžová
kinds-colour-green = Zelená
kinds-colour-blue = Modrá
kinds-colour-rust = Rezavá
kinds-colour-olive = Olivová
kinds-colour-slate = Břidlicová
kinds-colour-plum = Švestková
kinds-template = Text pro začátek
kinds-template-hint = Prvek bez textu, který dostane tento druh, začne těmito řádky, každý jako odstavec.
kinds-begins = Prvek tohoto druhu píše v
kinds-create = Vytvořit
kinds-elements = { $count ->
    [one] { $count } prvek
    [few] { $count } prvky
   *[other] { $count } prvků
}
kinds-delete-title = Smazat druh „{ $name }“?
kinds-delete-message = { $count ->
    [0] Žádný prvek ho nemá.
    [one] Jediný prvek, který ho má, bude bez druhu.
    [few] { $count } prvky, které ho mají, budou bez druhu.
   *[other] { $count } prvků, které ho mají, bude bez druhu.
}
