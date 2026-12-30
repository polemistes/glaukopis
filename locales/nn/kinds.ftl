# The writer's own labels of elements (a character, a place, an idea…), each with a name and a colour. They change nothing that is printed: what an element is in the document is said by Set as. The messages are named kinds, as the code names them.

kinds-kind = Merkelapp
# For those who hear it read: what an element is in the document, at its name. $name: the element's name; $part: Chapter, Abstract.
kinds-what-it-is = { $name }: { $part }
kinds-what-it-is-nothing = { $name }: slik det står
kinds-title = Merkelappar
kinds-subtitle = Eigne merkelappar for elementa i dette dokumentet, kvar med ein farge. Dei endrar ikkje noko som blir skrive ut.
kinds-new = Ny merkelapp
kinds-new-ellipsis = Ny merkelapp …
kinds-change = Endre merkelappen
kinds-manage = Merkelappane i dette dokumentet …
kinds-none-of-them = Ingen
kinds-none = Ingen merkelappar enno. Ein merkelapp er eit namn og ein farge du sjølv gir til element: ein person, ein stad, ein idé.
kinds-name = Namn
kinds-name-taken = Det finst alt ein merkelapp med det namnet.
kinds-colour = Farge
kinds-colour-teal = Blågrøn
kinds-colour-amber = Rav
kinds-colour-violet = Fiolett
kinds-colour-rose = Rosa
kinds-colour-green = Grøn
kinds-colour-blue = Blå
kinds-colour-rust = Rust
kinds-colour-olive = Oliven
kinds-colour-slate = Skifer
kinds-colour-plum = Plomme
kinds-template = Starttekst
kinds-template-hint = Eit element utan tekst som får denne merkelappen, byrjar med desse linjene, kvar som eit eige avsnitt.
kinds-begins = Slag avsnitt
kinds-create = Opprett
kinds-elements = { $count ->
    [one] { $count } element
   *[other] { $count } element
}
kinds-delete-title = Slette merkelappen «{ $name }»?
kinds-delete-message = { $count ->
    [0] Ingen element har denne merkelappen.
    [one] Det eine elementet med denne merkelappen blir utan.
   *[other] Dei { $count } elementa med denne merkelappen blir utan.
}
