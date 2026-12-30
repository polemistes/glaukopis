# The writer's own labels of elements (a character, a place, an idea…), each with a name and a colour. They change nothing that is printed: what an element is in the document is said by Set as. The messages are named kinds, as the code names them.

kinds-kind = Etichetta
# For those who hear it read: what an element is in the document, at its name. $name: the element's name; $part: Chapter, Abstract.
kinds-what-it-is = { $name }: { $part }
kinds-what-it-is-nothing = { $name }: così com'è
kinds-title = Etichette
kinds-subtitle = Etichette tue per gli elementi di questo documento, ciascuna con un colore. Non cambiano nulla di ciò che è stampato.
kinds-new = Nuova etichetta
kinds-new-ellipsis = Nuova etichetta…
kinds-change = Cambia l'etichetta
kinds-manage = Etichette di questo documento…
kinds-none-of-them = Nessuno
kinds-none = Ancora nessuna etichetta. Un'etichetta è un nome e un colore tuoi per gli elementi: un personaggio, un luogo, un'idea.
kinds-name = Nome
kinds-name-taken = C'è già un'etichetta con quel nome.
kinds-colour = Colore
kinds-colour-teal = Verde acqua
kinds-colour-amber = Ambra
kinds-colour-violet = Viola
kinds-colour-rose = Rosa
kinds-colour-green = Verde
kinds-colour-blue = Blu
kinds-colour-rust = Ruggine
kinds-colour-olive = Oliva
kinds-colour-slate = Ardesia
kinds-colour-plum = Prugna
kinds-template = Testo iniziale
kinds-template-hint = Un elemento senza testo a cui si dà questa etichetta comincia con queste righe, un paragrafo ciascuna.
kinds-begins = Tipo di paragrafo
kinds-create = Crea
kinds-elements = { $count ->
    [one] { $count } elemento
    [many] { $count } elementi
   *[other] { $count } elementi
}
kinds-delete-title = Eliminare l'etichetta «{ $name }»?
kinds-delete-message = { $count ->
    [0] Nessun elemento ha questa etichetta.
    [one] L'unico elemento con questa etichetta non ne avrà nessuna.
    [many] I { $count } elementi con questa etichetta non ne avranno nessuna.
   *[other] I { $count } elementi con questa etichetta non ne avranno nessuna.
}
