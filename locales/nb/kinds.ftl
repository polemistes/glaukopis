# The writer's own labels of elements (a character, a place, an idea…), each with a name and a colour. They change nothing that is printed: what an element is in the document is said by Set as. The messages are named kinds, as the code names them.

kinds-kind = Merkelapp
# For those who hear it read: what an element is in the document, at its name. $name: the element's name; $part: Chapter, Abstract.
kinds-what-it-is = { $name }: { $part }
kinds-what-it-is-nothing = { $name }: slik det står
kinds-title = Merkelapper
kinds-subtitle = Egne merkelapper for elementene i dette dokumentet, hver med en farge. De endrer ikke noe som skrives ut.
kinds-new = Ny merkelapp
kinds-new-ellipsis = Ny merkelapp …
kinds-change = Endre merkelappen
kinds-manage = Merkelappene i dette dokumentet …
kinds-none-of-them = Ingen
kinds-none = Ingen merkelapper ennå. En merkelapp er et navn og en farge du selv gir til elementer: en person, et sted, en idé.
kinds-name = Navn
kinds-name-taken = Det finnes alt en merkelapp med det navnet.
kinds-colour = Farge
kinds-colour-teal = Blågrønn
kinds-colour-amber = Rav
kinds-colour-violet = Fiolett
kinds-colour-rose = Rosa
kinds-colour-green = Grønn
kinds-colour-blue = Blå
kinds-colour-rust = Rust
kinds-colour-olive = Oliven
kinds-colour-slate = Skifer
kinds-colour-plum = Plomme
kinds-template = Starttekst
kinds-template-hint = Et element uten tekst som får denne merkelappen, begynner med disse linjene, hver som et eget avsnitt.
kinds-begins = Avsnittstype
kinds-create = Opprett
kinds-elements = { $count ->
    [one] { $count } element
   *[other] { $count } elementer
}
kinds-delete-title = Slette merkelappen «{ $name }»?
kinds-delete-message = { $count ->
    [0] Ingen elementer har denne merkelappen.
    [one] Det ene elementet med denne merkelappen blir uten.
   *[other] De { $count } elementene med denne merkelappen blir uten.
}
