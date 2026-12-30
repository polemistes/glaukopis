# The checklist of a document (ADR 0038): what the template requires and
# the tree says, as remarks in the window of the document.

checklist-words = { $count ->
    [one] { $count } palabra; el tipo de documento admite { $limit }.
    [many] { $count } de palabras; el tipo de documento admite { $limit }.
   *[other] { $count } palabras; el tipo de documento admite { $limit }.
}
# Where the document type counts the notes in its limit.
checklist-words-with-notes = { $count ->
    [one] { $count } palabra, notas incluidas; el tipo de documento admite { $limit }.
    [many] { $count } de palabras, notas incluidas; el tipo de documento admite { $limit }.
   *[other] { $count } palabras, notas incluidas; el tipo de documento admite { $limit }.
}
checklist-abstract-words = { $count ->
    [one] El resumen tiene { $count } palabra; el tipo de documento admite { $limit }.
    [many] El resumen tiene { $count } de palabras; el tipo de documento admite { $limit }.
   *[other] El resumen tiene { $count } palabras; el tipo de documento admite { $limit }.
}
checklist-keywords = { $count ->
    [one] { $count } palabra clave; el tipo de documento admite { $limit }.
    [many] { $count } de palabras clave; el tipo de documento admite { $limit }.
   *[other] { $count } palabras clave; el tipo de documento admite { $limit }.
}
checklist-unplaced = { $count ->
    [one] El tipo de documento no hace cubierta: no se imprime un elemento que es parte de la cubierta.
    [many] El tipo de documento no hace cubierta: no se imprimen { $count } de elementos que son partes de la cubierta.
   *[other] El tipo de documento no hace cubierta: no se imprimen { $count } elementos que son partes de la cubierta.
}

## What the type asks of the front page.

checklist-anonymous = El tipo de documento pide un documento anónimo. Active Anonimizar en Propiedades del documento, en Datos.

## The order of the tree: what is said of the parts, and never mended.

# Works are cited in the text, and no element that is the part Bibliography stands under the document.
checklist-no-bibliography = Se citan obras, y el documento no tiene bibliografía. Ponga una con Insertar.
# The parts the document has, in the order its type has them: "Title block · Abstract · The text · Bibliography".
checklist-order = El tipo de documento tiene estas partes en este orden: { $parts }.
