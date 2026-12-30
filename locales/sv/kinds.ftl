# The writer's own labels of elements (a character, a place, an idea…), each with a name and a colour. They change nothing that is printed: what an element is in the document is said by Set as. The messages are named kinds, as the code names them.

kinds-kind = Etikett
# For those who hear it read: what an element is in the document, at its name. $name: the element's name; $part: Chapter, Abstract.
kinds-what-it-is = { $name }: { $part }
kinds-what-it-is-nothing = { $name }: som det står
kinds-title = Etiketter
kinds-subtitle = Egna etiketter för elementen i det här dokumentet, var och en med en färg. De ändrar inget som skrivs ut.
kinds-new = Ny etikett
kinds-new-ellipsis = Ny etikett…
kinds-change = Ändra etiketten
kinds-manage = Etiketterna i det här dokumentet…
kinds-none-of-them = Inget
kinds-none = Inga etiketter än. En etikett är ett eget namn och en färg för element: en person, en plats, en idé.
kinds-name = Namn
kinds-name-taken = Det finns redan en etikett med det namnet.
kinds-colour = Färg
kinds-colour-teal = Blågrön
kinds-colour-amber = Bärnsten
kinds-colour-violet = Violett
kinds-colour-rose = Rosa
kinds-colour-green = Grön
kinds-colour-blue = Blå
kinds-colour-rust = Rost
kinds-colour-olive = Oliv
kinds-colour-slate = Skiffer
kinds-colour-plum = Plommon
kinds-template = Starttext
kinds-template-hint = Ett element utan text som ges den här etiketten börjar med de här raderna, ett stycke var.
kinds-begins = Slag av stycke
kinds-create = Skapa
kinds-elements = { $count ->
    [one] { $count } element
   *[other] { $count } element
}
kinds-delete-title = Radera etiketten ”{ $name }”?
kinds-delete-message = { $count ->
    [0] Inget element har den här etiketten.
    [one] Det enda elementet med den här etiketten blir utan.
   *[other] De { $count } elementen med den här etiketten blir utan.
}
