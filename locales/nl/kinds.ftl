# The writer's own labels of elements (a character, a place, an idea…), each with a name and a colour. They change nothing that is printed: what an element is in the document is said by Set as. The messages are named kinds, as the code names them.

kinds-kind = Label
# For those who hear it read: what an element is in the document, at its name. $name: the element's name; $part: Chapter, Abstract.
kinds-what-it-is = { $name }: { $part }
kinds-what-it-is-nothing = { $name }: zoals het staat
kinds-title = Labels
kinds-subtitle = Eigen labels voor de elementen van dit document, elk met een kleur. Ze veranderen niets aan wat wordt afgedrukt.
kinds-new = Nieuw label
kinds-new-ellipsis = Nieuw label…
kinds-change = Het label wijzigen
kinds-manage = Labels van dit document…
kinds-none-of-them = Geen
kinds-none = Nog geen labels. Een label is een eigen naam en kleur voor elementen: een personage, een plaats, een idee.
kinds-name = Naam
kinds-name-taken = Er is al een label met die naam.
kinds-colour = Kleur
kinds-colour-teal = Blauwgroen
kinds-colour-amber = Amber
kinds-colour-violet = Violet
kinds-colour-rose = Roze
kinds-colour-green = Groen
kinds-colour-blue = Blauw
kinds-colour-rust = Roest
kinds-colour-olive = Olijf
kinds-colour-slate = Leigrijs
kinds-colour-plum = Pruim
kinds-template = Begintekst
kinds-template-hint = Een element zonder tekst dat dit label krijgt, begint met deze regels, elk als een alinea.
kinds-begins = Soort alinea
kinds-create = Aanmaken
kinds-elements = { $count ->
    [one] { $count } element
   *[other] { $count } elementen
}
kinds-delete-title = Het label ‘{ $name }’ wissen?
kinds-delete-message = { $count ->
    [0] Geen element heeft dit label.
    [one] Het ene element met dit label krijgt er geen.
   *[other] De { $count } elementen met dit label krijgen er geen.
}
