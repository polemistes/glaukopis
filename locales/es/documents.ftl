# Files that are brought in, each to become a tree of elements under
# the element in view (ADR 0012, 0037), in English. See locales/README.md.

documents-choose = Un documento que traer
documents-filter = Documentos
documents-filter-all = Todos los archivos
documents-title-element = Un documento dentro del elemento a la vista
documents-title-project = Un proyecto a partir de un documento
documents-reading = Leyendo { $file }…
documents-no-pandoc = Los documentos de este tipo los lee Pandoc, que no está instalado o no se encontró. En los ajustes se puede indicar dónde está.
documents-unread = No se pudo leer el archivo.
documents-title = Título
# What a document made of a file is called when the file has no title.
documents-untitled = Sin título

## The numbers written into its names, “3. The sea”, “Chapter 4: Spring”, and before its captions, “Figure 1:”: one check, off until it is checked, with a few of them under it, as they are written and as they will be. $count: how many names and captions have one.

## What the file holds, under the number of each.

documents-parts = { $count ->
    [one] Parte
    [many] Partes
   *[other] Partes
}
documents-words = { $count ->
    [one] Palabra
    [many] Palabras
   *[other] Palabras
}
documents-notes = { $count ->
    [one] Nota
    [many] Notas
   *[other] Notas
}
documents-figures = { $count ->
    [one] Figura
    [many] Figuras
   *[other] Figuras
}
documents-tables = { $count ->
    [one] Tabla
    [many] Tablas
   *[other] Tablas
}
documents-equations = { $count ->
    [one] Ecuación
    [many] Ecuaciones
   *[other] Ecuaciones
}

## How often the file cites works of the library, and works the library does not have.

documents-cited-in-library = Las obras de su biblioteca se citan { $cited ->
        [1] una vez
        [2] dos veces
       *[other] { $cited } veces
    }.
documents-cited-not-in-library = Las obras que no están en su biblioteca se citan { $missing ->
        [1] una vez
        [2] dos veces
       *[other] { $missing } veces
    }.
documents-cited-both = Las obras de su biblioteca se citan { $cited ->
        [1] una vez
        [2] dos veces
       *[other] { $cited } veces
    }, y las que no están en ella { $missing ->
        [1] una vez
        [2] dos veces
       *[other] { $missing } veces
    }.

## The citations that were found in it (ADR 0015).

documents-found = { $count ->
    [one] Se encontró una cita.
    [many] Se encontraron { $count } de citas.
   *[other] Se encontraron { $count } citas.
}
documents-found-made = { $count ->
    [one] Se encontró una cita, hecha por un programa que guarda referencias.
    [many] Se encontraron { $count } de citas, todas hechas por un programa que guarda referencias.
   *[other] Se encontraron { $count } citas, todas hechas por un programa que guarda referencias.
}
documents-found-some-made = { $count ->
    [one] Se encontró { $count } cita, { $made } de ellas hecha por un programa que guarda referencias.
    [many] Se encontraron { $count } de citas, { $made } de ellas hechas por un programa que guarda referencias.
   *[other] Se encontraron { $count } citas, { $made } de ellas hechas por un programa que guarda referencias.
}
documents-at-once = Convertir de inmediato en citas las hechas por Zotero de obras que están en su biblioteca
documents-go-through-element = Repasar las citas cuando se traiga el documento
documents-go-through-project = Repasar las citas cuando se haga el proyecto

## Making the elements.

# Over what the one who brings the file in should know of it.
documents-to-know = Conviene saber
documents-making = Trayendo el documento…
documents-make-element = Traerlo
documents-make-project = Hacer el proyecto
documents-failed = No se pudo traer el documento.

## What an element inherits as a document

# Under a setting an element does not make, which it takes from the element named, over it.
documents-inherited-from = Heredado de { $name }
