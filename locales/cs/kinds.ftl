# The writer's own labels of elements (a character, a place, an idea…), each with a name and a colour. They change nothing that is printed: what an element is in the document is said by Set as. The messages are named kinds, as the code names them.

kinds-kind = Štítek
# For those who hear it read: what an element is in the document, at its name. $name: the element's name; $part: Chapter, Abstract.
kinds-what-it-is = { $name }: { $part }
kinds-what-it-is-nothing = { $name }: podle místa ve stromu
kinds-title = Štítky
kinds-subtitle = Vaše vlastní štítky pro prvky tohoto dokumentu, každý s barvou. Na tom, co se tiskne, nic nemění.
kinds-new = Nový štítek
kinds-new-ellipsis = Nový štítek…
kinds-change = Změnit štítek
kinds-manage = Štítky tohoto dokumentu…
kinds-none-of-them = Žádný
kinds-none = Zatím žádné štítky. Štítek je vaše vlastní jméno a barva pro prvky: postava, místo, nápad.
kinds-name = Název
kinds-name-taken = Štítek s tímto názvem už existuje.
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
kinds-template-hint = Prvek bez textu, který dostane tento štítek, začne těmito řádky, každý jako odstavec.
kinds-begins = Druh odstavce
kinds-create = Vytvořit
kinds-elements = { $count ->
    [one] { $count } prvek
    [few] { $count } prvky
   *[other] { $count } prvků
}
kinds-delete-title = Smazat štítek „{ $name }“?
kinds-delete-message = { $count ->
    [0] Žádný prvek tento štítek nemá.
    [one] Jediný prvek s tímto štítkem nebude mít žádný.
    [few] { $count } prvky s tímto štítkem nebudou mít žádný.
   *[other] { $count } prvků s tímto štítkem nebude mít žádný.
}
