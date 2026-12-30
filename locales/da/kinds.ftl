# The writer's own labels of elements (a character, a place, an idea…), each with a name and a colour. They change nothing that is printed: what an element is in the document is said by Set as. The messages are named kinds, as the code names them.

kinds-kind = Art
kinds-title = Arter af elementer
kinds-subtitle = Hvad elementerne i dette projekt kan være: så mange arter, som arbejdet behøver, hver med en farve.
kinds-new = Ny art
kinds-new-ellipsis = Ny art…
kinds-change = Ændr arten
kinds-manage = Dette projekts arter…
kinds-none-of-them = Ingen
kinds-none = Ingen arter endnu. En art er et navn og en farve: person, sted, begivenhed, kilde, argument, hvad arbejdet behøver.
kinds-name = Navn
kinds-name-taken = Der er allerede en art med det navn.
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
kinds-template-hint = Et element uden tekst, der får denne art, begynder med disse linjer, et afsnit hver.
kinds-begins = Et element af denne art skriver i
kinds-create = Opret
kinds-elements = { $count ->
    [one] { $count } element
   *[other] { $count } elementer
}
kinds-delete-title = Slet arten »{ $name }«?
kinds-delete-message = { $count ->
    [0] Intet element er af den.
    [one] Det ene element, der er af den, bliver uden art.
   *[other] De { $count } elementer, der er af den, bliver uden art.
}
