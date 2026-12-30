# Files that are brought in, each to become a tree of elements under
# the element in view (ADR 0012, 0037), in English. See locales/README.md.

documents-choose = Un archivo que traer
documents-filter = Archivos de texto
documents-filter-all = Todos los archivos
# Over the window, where a file is brought into an element: by its name, and where it has none.
documents-title-into = Importar en «{ $name }»
documents-title-element = Importar en este elemento
documents-title-project = Importar un documento
documents-reading = Leyendo { $file }…
documents-no-pandoc = Los archivos de este tipo los lee Pandoc, que no está instalado o no se encontró. En los ajustes se puede indicar dónde está.
documents-unread = No se pudo leer el archivo.
documents-title = Título
# What a document made of a file is called when the file has no title.
documents-untitled = Sin título

# The type that a new document, or one made of a file, is to have, over the field where it is chosen; and the type that one has, first in the panel beside its pages.
documents-type = Tipo de documento
# Under it, where the type has levels: a row for each depth of headings in the file, 1 the outermost, before what those headings become, Chapter.
documents-heading-depth = Encabezado { $depth }

## The numbers written into its names, “3. The sea”, “Chapter 4: Spring”, and before its captions, “Figure 1:”: one check, off until it is checked, with a few of them under it, as they are written and as they will be. $count: how many names and captions have one.

documents-numbers = Quitar los números ({ $count })
# In place of the name that is left, where the name was nothing but its number: “Chapter 4 → no name”.
documents-numbers-no-name = sin nombre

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
    [one] Imagen
    [many] Imágenes
   *[other] Imágenes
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

documents-cited-in-library = Las obras que están entre sus referencias se citan { $cited ->
        [1] una vez
        [2] dos veces
       *[other] { $cited } veces
    }.
documents-cited-not-in-library = Las obras que no están entre sus referencias se citan { $missing ->
        [1] una vez
        [2] dos veces
       *[other] { $missing } veces
    }.
documents-cited-both = Las obras que están entre sus referencias se citan { $cited ->
        [1] una vez
        [2] dos veces
       *[other] { $cited } veces
    }, y las que no están entre ellas { $missing ->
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
    [one] Se encontró una cita, hecha por un gestor de referencias.
    [many] Se encontraron { $count } de citas, todas hechas por un gestor de referencias.
   *[other] Se encontraron { $count } citas, todas hechas por un gestor de referencias.
}
documents-found-some-made = { $count ->
    [one] Se encontró { $count } cita, { $made } de ellas hecha por un gestor de referencias.
    [many] Se encontraron { $count } de citas, { $made } de ellas hechas por un gestor de referencias.
   *[other] Se encontraron { $count } citas, { $made } de ellas hechas por un gestor de referencias.
}
documents-at-once = Convertir las citas de Zotero de obras que están entre sus referencias
documents-go-through-element = Repasar las citas cuando se traiga el archivo
documents-go-through-project = Repasar las citas cuando se cree el documento

## Making the elements.

# Over what the one who brings the file in should know of it.
documents-to-know = Notas
documents-making = Trayendo el archivo…
documents-make-element = Importar
documents-make-project = Crear el documento
documents-failed = No se pudo traer el archivo.

## What an element inherits as a document

# Under a setting an element does not make, which it takes from the element named, over it.
documents-inherited-from = Heredado de { $name }
