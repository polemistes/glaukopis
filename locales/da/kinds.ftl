# The writer's own labels of elements (a character, a place, an idea…), each with a name and a colour. They change nothing that is printed: what an element is in the document is said by Set as. The messages are named kinds, as the code names them.

kinds-kind = Etiket
# For those who hear it read: what an element is in the document, at its name. $name: the element's name; $part: Chapter, Abstract.
kinds-what-it-is = { $name }: { $part }
kinds-what-it-is-nothing = { $name }: som det står
kinds-title = Etiketter
kinds-subtitle = Dine egne etiketter til elementerne i dette dokument, hver med en farve. De ændrer intet af det, der udskrives.
kinds-new = Ny etiket
kinds-new-ellipsis = Ny etiket…
kinds-change = Ændr etiketten
kinds-manage = Dette dokuments etiketter…
kinds-none-of-them = Ingen
kinds-none = Ingen etiketter endnu. En etiket er et navn og en farve, du selv giver elementer: en person, et sted, en idé.
kinds-name = Navn
kinds-name-taken = Der er allerede en etiket med det navn.
kinds-colour = Farve
kinds-colour-teal = Blågrøn
kinds-colour-amber = Rav
kinds-colour-violet = Violet
kinds-colour-rose = Rosa
kinds-colour-green = Grøn
kinds-colour-blue = Blå
kinds-colour-rust = Rust
kinds-colour-olive = Oliven
kinds-colour-slate = Skifer
kinds-colour-plum = Blomme
kinds-template = Tekst at begynde med
kinds-template-hint = Et element uden tekst, der får denne etiket, begynder med disse linjer, et afsnit hver.
kinds-begins = Afsnittets art
kinds-create = Opret
kinds-elements = { $count ->
    [one] { $count } element
   *[other] { $count } elementer
}
kinds-delete-title = Slet etiketten »{ $name }«?
kinds-delete-message = { $count ->
    [0] Intet element har denne etiket.
    [one] Det ene element med denne etiket får ingen.
   *[other] De { $count } elementer med denne etiket får ingen.
}
