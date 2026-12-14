# Typer av elementer: det skribenten kaller dem (person, sted, kilde …), hver med en farge.

kinds-kind = Del
kinds-what-it-is = { $name }: { $part }
kinds-what-it-is-nothing = { $name }: ingen del
kinds-title = Elementenes deler
kinds-subtitle = Hva elementene i dette dokumentet kan være: så mange egne deler som arbeidet trenger, hver med en farge.
kinds-new = Ny del
kinds-new-ellipsis = Ny del …
kinds-change = Endre delen
kinds-manage = Delene i dette dokumentet …
kinds-none-of-them = Ingen
kinds-none = Ingen egne deler ennå. En del er hva et element er i dokumentet: et kapittel, en scene, et sammendrag, et vedlegg, eller en egen med navn og farge.
kinds-name = Navn
kinds-name-placeholder = Kapittel, scene, person …
kinds-name-taken = Det finnes alt en del med det navnet.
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
kinds-template = Tekst å begynne med
kinds-template-placeholder = Utseende
    Vil
    Frykter
kinds-template-hint = Et element uten tekst som gjøres til denne delen, begynner med disse linjene, ett avsnitt hver.
kinds-begins = Et element som er denne delen, skrives i
kinds-begins-hint = Teksten begynner i dette slaget avsnitt, der elementet ennå ikke har noen
kinds-create = Opprett
kinds-elements = { $count ->
    [one] { $count } element
   *[other] { $count } elementer
}
kinds-delete-title = Slette delen «{ $name }»?
kinds-delete-message = { $count ->
    [0] Ingen elementer er denne delen.
    [one] Det ene elementet som er denne delen, blir uten del.
   *[other] De { $count } elementene som er denne delen, blir uten del.
}
kinds-based-on = I dokumentet
kinds-based-on-none = Ikke noe særskilt
kinds-based-on-hint = Hva et element som er denne delen, er når det skrives ut: et sammendrag, et vedlegg, en egen side. Et som ikke er noe særskilt, skrives ut som et vanlig avsnitt.
