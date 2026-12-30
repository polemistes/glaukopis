# Citations that were found in a text written elsewhere, and the panel at
# the side in which they are gone through (ADR 0015), in English. See
# locales/README.md.

## The panel.

found-title = Citas sueltas
# On the tab of the panel, beside the other tabs: short.
found-tab = Citas sueltas
found-between = Cambiar el tamaño del panel
found-taken-years = Paréntesis con un año dentro
found-taken-named = Notas que nombran una de sus referencias
found-taken-notes = Todas las notas
found-asking = Buscando en sus referencias…
found-make-certain = { $count ->
    [one] Convertir en cita la que es segura
    [many] Convertir en citas las { $count } que son seguras
   *[other] Convertir en citas las { $count } que son seguras
}
found-made = { $count ->
    [one] Se hizo una cita
    [many] Se hicieron { $count } de citas
   *[other] Se hicieron { $count } citas
}
found-made-undo = Ctrl+Z las deshace, en un solo paso.
found-library-failed = No se pudo buscar en sus referencias.
found-nothing = Nada que repasar
found-nothing-looked = En el texto a la vista no queda ninguna cita suelta, ni texto que solo lo parezca.
found-nothing-looked-more = En el texto a la vista no queda ninguna cita suelta, ni texto que solo lo parezca. Arriba se puede tomar más por citas.
found-nothing-not-looked = En el texto a la vista no queda ninguna cita suelta hecha por un programa, ni ninguna etiqueta. El texto que solo parece una cita se busca cuando arriba se dice qué se toma por cita: paréntesis con un año dentro, o notas.
found-list-label = Citas sueltas
found-untitled = Sin título
found-in-a-note = En una nota
# The element of the document a citation stands in.
found-in = En «{ $element }»
found-in-note-of = En una nota de «{ $element }»
# Set small and high after the words a note stands after.
found-note-mark = nota
found-position = { $index } de { $count }
found-previous = Anterior
found-next = Siguiente
found-list-show = Mostrar la lista
found-list-hide = Ocultar la lista
found-later = Más tarde
found-leave = Dejarla como texto
found-make = Convertirla en cita

## How sure the library is of what it proposes.

found-sure-certain = Coincidencia segura
found-sure-likely = Coincidencia probable
found-sure-possible = Coincidencia posible
found-sure-none = Sin coincidencias

## By what a citation was found.

found-by-zotero = Hecha por Zotero
found-by-mendeley = Mendeley
found-by-key = Clave de cita
found-by-form = Parece una cita

## The citation that is to be made.

found-the-citation = La cita
found-no-works = No nombra ninguna obra. Añada una, o déjela como el texto que es.
found-add-work = Añadir una obra
found-author-in-text = Autor en el texto: Nagy (1979)
found-pick-work = La obra que se cita: autor, título, año
found-pick-add = Añadir una obra a la cita
found-too-little = El archivo dice demasiado poco de esta obra para hacer una referencia
found-reference-failed = No se pudo hacer la referencia

## A citation that stands in a note.

found-in-note = Está en una nota
found-note-becomes = La nota se convierte en cita
# What the note says besides its works, which becomes the words before them, after them, or both.
found-note-around = Lo demás que dice la nota va antes y después de sus obras{ $has ->
        [before] : «{ $before }» antes
        [after] : «{ $after }» después
       *[both] : «{ $before }» antes, «{ $after }» después
    }. El estilo de las referencias la pone en la línea o en una nota.
found-note-style = El estilo de las referencias la pone en la línea o en una nota.
found-citation-in-note = La cita queda en la nota
    .hint = La nota sigue siendo una nota, con lo demás que dice.
found-for-all = Así para todas las que sigan
found-note-not = No está en una nota.
# What else the note holds, by the name of what it is in the text.
found-note-holds = La nota contiene { $what ->
        [math] una fórmula
        [crossref] una remisión
        [citation] una cita
        [hard_break] una segunda línea
       *[other] algo que no es texto
    }, que las palabras de antes y después de una obra no pueden contener.
found-note-another = La nota contiene otra cita suelta, que se perdería en las palabras de después de esta.

## Why what was asked could not be done.

found-trouble-gone = Ya no está en el texto.
found-trouble-changed = El texto ha cambiado aquí desde que se propuso, y se ha vuelto a mirar.
found-trouble-cannot = Aquí no se puede hacer una cita de ella.

## One work of a citation, as the text says it is.

# Those who made it: “Nagy and Lord”, “Nagy et al.”
found-people-two = { $first } y { $second }
found-people-more = { $first } et al.
found-work-a-work = Una obra
found-work-looking = Se busca { $work } entre sus referencias…
found-work-no-tag = { $work } es una etiqueta que no tiene ninguna de sus referencias.
found-work-not-found = { $work } no se encontró entre sus referencias.
found-work-chosen = Elegida por usted
# The writer chose this reference for another citation of the same work, and this one followed.
found-work-followed = Como eligió para la misma obra
found-work-certain = Segura
found-work-likely = Probable
found-work-possible = Posible
# What the text says the work is.
found-work-for = para «{ $work }»
found-work-others = Otras coincidencias
found-work-or = O
found-work-may-be = Puede ser
found-work-another = Otra…
found-work-find = Buscarla…
found-work-add = Añadirla a sus referencias

## Fewer words, stage 2 (agent "chrome")

# Over the switches of what is taken for citations in plain text.
found-plain-text = Citas en texto sin formato
