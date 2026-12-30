# Searching: in the text of a document, in the edit box of an element, and
# through everything. See locales/README.md and docs/adr/0017.

## The bar over a text

search-find = Buscar
search-replace-with = Reemplazar por
search-replace = Reemplazar
search-replace-all = Reemplazar todo
search-previous = Anterior
search-next = Siguiente
search-close = Cerrar la búsqueda
search-show-replace = Reemplazar también
search-hide-replace = Solo buscar
# Which of those found is shown: "3 of 17".
search-count = { $current } de { $count }
search-found = { $count ->
    [one] Uno encontrado
    [many] { $count } encontrados
   *[other] { $count } encontrados
}
search-nothing = No se encontró nada
search-invalid = No es una expresión regular
search-replaced = { $count ->
    [0] Nada reemplazado
    [one] Uno reemplazado
    [many] { $count } reemplazados
   *[other] { $count } reemplazados
}

## The options

search-case = Distinguir mayúsculas
search-whole-words = Solo palabras enteras
search-accents = Ignorar los acentos
search-accents-sign = é=e
# The hint of the option: in a regular expression, \n and \p stand for the two breaks of a text.
search-regex = Una expresión regular: \n es un salto de línea dentro de un párrafo, \p un salto de párrafo
search-selection = Solo en el texto seleccionado
search-selection-none = Seleccione texto primero, para buscar solo en él
search-labels = También citas, fórmulas y remisiones
search-labels-outside = También citas, fórmulas y remisiones

## The search through everything

search-everything-field = Buscar en los documentos
search-last-project = El último documento
search-all-projects = Todos los documentos
search-reading = Leyendo { $name }…
search-no-projects = No hay documentos en los que buscar.
search-more = { $count ->
    [one] y uno más
    [many] y { $count } más
   *[other] y { $count } más
}
search-everything-found = { $count ->
    [one] Uno encontrado
    [many] { $count } encontrados
   *[other] { $count } encontrados
} { $projects ->
    [one] en un documento
    [many] en { $projects } de documentos
   *[other] en { $projects } documentos
}
# An association that has a name, with the elements at its ends and the sign of its arrow between: "Part 1 → Part 2", "Part 1 – Part 2" where it has none.
search-where-association = La asociación { $ends }
search-where-note = Nota sobre { $work }
# Said before what was found in a note.
search-in-note = nota
search-untitled = Sin título
search-could-not-read = No se pudo leer { $name }.
search-read-in-part = { $name } se leyó solo en parte, y se busca sin { $count ->
    [one] un cambio que no se pudo leer
    [many] { $count } de cambios que no se pudieron leer
   *[other] { $count } cambios que no se pudieron leer
}.
