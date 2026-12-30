# The writer's own labels of elements (a character, a place, an idea…), each with a name and a colour. They change nothing that is printed: what an element is in the document is said by Set as. The messages are named kinds, as the code names them.

kinds-kind = Tip
kinds-title = Tipuri de elemente
kinds-subtitle = Ce pot fi elementele acestui proiect: câte tipuri cere lucrarea, fiecare cu o culoare.
kinds-new = Tip nou
kinds-new-ellipsis = Tip nou…
kinds-change = Schimbă tipul
kinds-manage = Tipurile acestui proiect…
kinds-none-of-them = Niciunul
kinds-none = Niciun tip încă. Un tip este un nume și o culoare: personaj, loc, eveniment, sursă, argument, orice cere lucrarea.
kinds-name = Nume
kinds-name-taken = Există deja un tip cu acest nume.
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
kinds-template-hint = Un element fără text căruia i se dă acest tip începe cu aceste rânduri, câte un paragraf fiecare.
kinds-begins = Un element de acest tip scrie în
kinds-create = Creează
kinds-elements = { $count ->
    [one] { $count } element
    [few] { $count } elemente
   *[other] { $count } de elemente
}
kinds-delete-title = Ștergeți tipul „{ $name }”?
kinds-delete-message = { $count ->
    [0] Niciun element nu este de acest tip.
    [one] Singurul element care este de acest tip va fi fără tip.
    [few] Cele { $count } elemente care sunt de acest tip vor fi fără tip.
   *[other] Cele { $count } de elemente care sunt de acest tip vor fi fără tip.
}
