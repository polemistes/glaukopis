# The writer's own labels of elements (a character, a place, an idea…), each with a name and a colour. They change nothing that is printed: what an element is in the document is said by Set as. The messages are named kinds, as the code names them.

kinds-kind = Etichetă
# For those who hear it read: what an element is in the document, at its name. $name: the element's name; $part: Chapter, Abstract.
kinds-what-it-is = { $name }: { $part }
kinds-what-it-is-nothing = { $name }: cum stă
kinds-title = Etichete
kinds-subtitle = Etichete proprii pentru elementele acestui document, fiecare cu o culoare. Nu schimbă nimic din ce se tipărește.
kinds-new = Etichetă nouă
kinds-new-ellipsis = Etichetă nouă…
kinds-change = Schimbă eticheta
kinds-manage = Etichetele acestui document…
kinds-none-of-them = Niciunul
kinds-none = Nicio etichetă încă. O etichetă este un nume și o culoare proprii pentru elemente: un personaj, un loc, o idee.
kinds-name = Nume
kinds-name-taken = Există deja o etichetă cu acest nume.
kinds-colour = Culoare
kinds-colour-teal = Turcoaz
kinds-colour-amber = Chihlimbar
kinds-colour-violet = Violet
kinds-colour-rose = Roz
kinds-colour-green = Verde
kinds-colour-blue = Albastru
kinds-colour-rust = Ruginiu
kinds-colour-olive = Oliv
kinds-colour-slate = Ardezie
kinds-colour-plum = Prună
kinds-template = Text de început
kinds-template-hint = Un element fără text căruia i se dă această etichetă începe cu aceste rânduri, câte un paragraf fiecare.
kinds-begins = Fel de paragraf
kinds-create = Creează
kinds-elements = { $count ->
    [one] { $count } element
    [few] { $count } elemente
   *[other] { $count } de elemente
}
kinds-delete-title = Ștergeți eticheta „{ $name }”?
kinds-delete-message = { $count ->
    [0] Niciun element nu are această etichetă.
    [one] Singurul element cu această etichetă va rămâne fără.
    [few] Cele { $count } elemente cu această etichetă vor rămâne fără.
   *[other] Cele { $count } de elemente cu această etichetă vor rămâne fără.
}
