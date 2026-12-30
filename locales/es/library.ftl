# The library: the references, the form they are written in, and what
# brings them in, in English. The fields and types of the form are in
# fields.ftl. See locales/README.md.

## The form of a reference.

library-form-often-used = De uso frecuente
library-form-add-field = Añadir campo
library-form-citation-key = Clave de cita
# In the empty field of the citation key: what it is given if nothing is written.
library-form-key-made = se hace de autor y año
library-form-date-problem = Escriba la fecha como 1979, 1979-05 o 1979-05-12; un intervalo como 1979/1985.
library-form-remove-field = Quitar { $field }
# A button at a title: it is written in small letters but for its first word.
library-form-sentence = Mayúscula solo al principio

## The people of a reference, with the name of their field: “Author: family name”.

library-names-kept-whole = Un solo campo
library-names-prefix-suffix = Partícula y sufijo
library-names-move-up = Subir
library-names-move-down = Bajar
library-names-more = Más
library-names-name = Nombre
library-names-name-of = { $role }: nombre
library-names-family = Apellidos
library-names-family-of = { $role }: apellidos
library-names-given = Nombres de pila
library-names-given-of = { $role }: nombres de pila
library-names-prefix = Partícula
library-names-prefix-of = { $role }: partícula
library-names-suffix = Sufijo
library-names-suffix-of = { $role }: sufijo
# The button under a field of names. Its own words, not the field's label
# put in small letters, which is wrong in a language that writes nouns with
# a capital.
library-names-add = Añadir un nombre
library-names-add-of = { $role }: añadir un nombre

## Words for references, wherever they are shown.

library-untitled = Sin título
library-no-author = Sin autor
library-no-title = Sin título
library-in-library = Entre sus referencias

## Why a reference is taken for another: “the same DOI and the same file”.

library-reason-doi = el mismo DOI
library-reason-isbn = el mismo ISBN
library-reason-identical = datos idénticos
# How far the title, the author and the year agree: the same, like (titles
# that differ in a few letters or a subtitle, an author in common, years a
# year apart), or none (one of them says nothing of it).
library-reason-alike = { $title ->
    [same] { $author ->
        [same] { $year ->
            [same] el mismo título, autor y año
            [like] el mismo título y autor, con un año de diferencia
           *[none] el mismo título y autor, el año solo en una de las dos
        }
        [like] { $year ->
            [same] el mismo título y año, y un autor en común
            [like] el mismo título, un autor en común, un año de diferencia
           *[none] el mismo título, un autor en común, el año solo en una de las dos
        }
       *[none] { $year ->
            [same] el mismo título y año, el autor solo en una de las dos
            [like] el mismo título, un año de diferencia, el autor solo en una de las dos
           *[none] el mismo título, el autor y el año solo en una de las dos
        }
    }
   *[like] { $author ->
        [same] { $year ->
            [same] el mismo autor y año, y un título parecido
            [like] el mismo autor, un título parecido, un año de diferencia
           *[none] el mismo autor, un título parecido, el año solo en una de las dos
        }
        [like] { $year ->
            [same] el mismo año, un título parecido, un autor en común
            [like] un título parecido, un autor en común, un año de diferencia
           *[none] un título parecido, un autor en común, el año solo en una de las dos
        }
       *[none] { $year ->
            [same] el mismo año, un título parecido, el autor solo en una de las dos
            [like] un título parecido, un año de diferencia, el autor solo en una de las dos
           *[none] un título parecido, el autor y el año solo en una de las dos
        }
    }
}
library-reason-file = el mismo archivo
library-reason-name = se llama igual
library-reason-first-page = la primera página coincide
library-reason-folder = en una carpeta que se llama igual
library-reason-searched = de los servicios, por su título
library-reason-words = por las palabras buscadas
# Several reasons: those before the last, set apart by commas, and the last.
library-reasons = { $others } y { $last }

## The size of a file.

library-size-bytes = { $size } B
library-size-kilobytes = { $size } kB
library-size-megabytes = { $size } MB

## What may be in the library already, while a reference is written.

library-duplicate-certain = Ya tiene esta referencia.
library-duplicate-probable = Puede que ya tenga esta referencia.
library-duplicate-use = Usar esta

## Duplicates in the library.

library-duplicates-title = Duplicados
library-duplicates-count = { $count ->
    [one] { $count } referencia parece estar más de una vez
    [many] { $count } de referencias parecen estar más de una vez
   *[other] { $count } referencias parecen estar más de una vez
}
library-duplicates-none = Sin duplicados
    .text = Ninguna referencia parece estar más de una vez.
library-duplicates-no-more = No hay más duplicados
    .text = Las citas de las referencias que se fusionaron citan ahora las que se conservaron.
library-duplicates-how = Cuando varias referencias se hacen una, la que conserva recibe de las otras lo que le falta, y conserva lo suyo donde difieren. Sus archivos y colecciones se juntan, y lo que las cita pasa a citar la conservada.
library-duplicates-same = Iguales
library-duplicates-probably-same = Probablemente iguales
library-duplicates-keep-which = La que conservar
library-duplicates-kept = Conservada
library-duplicates-different = No son duplicados
library-duplicates-merge = Fusionar
library-duplicates-merging = Fusionando…
library-duplicates-failed = No se pudieron buscar duplicados en las referencias
library-duplicates-merge-failed = No se pudieron fusionar

## Importing references: what a file holds, against what the library has.

library-import = Importar
library-import-title = Importar referencias
# What is imported, and from where: a file, Zotero.
library-import-subtitle = { $count ->
    [one] { $count } referencia en { $source }
    [many] { $count } de referencias en { $source }
   *[other] { $count } referencias en { $source }
}
library-import-review = { $count ->
    [one] { $count } referencia que quizá ya tenga
    [many] { $count } de referencias que quizá ya tenga
   *[other] { $count } referencias que quizá ya tenga
}
library-import-new = { $count ->
    [one] { $count } referencia nueva
    [many] { $count } de referencias nuevas
   *[other] { $count } referencias nuevas
}
library-import-complete = { $count ->
    [one] { $count } referencia que ya tiene, y que recibe más datos
    [many] { $count } de referencias que ya tiene, y que reciben más datos
   *[other] { $count } referencias que ya tiene, y que reciben más datos
}
library-import-known = { $count ->
    [one] { $count } referencia que ya tiene
    [many] { $count } de referencias que ya tiene
   *[other] { $count } referencias que ya tiene
}
library-import-repeated = { $count ->
    [one] { $count } referencia repetida dentro de la importación
    [many] { $count } de referencias repetidas dentro de la importación
   *[other] { $count } referencias repetidas dentro de la importación
}
# The fields a reference of the library would be given: “Would gain: Publisher, Place”.
library-import-would-gain = Ganaría: { $fields }
library-import-gains-file = Archivo
library-import-gains-zotero = Clave de Zotero
library-import-what-to-do = Qué hacer
library-import-merge = La misma obra: completar la que tengo
library-import-skip = La misma obra: dejar la mía como está
library-import-add = Otra obra: añadirla
# One answer for every candidate in the same case: “For all 16 that are the same: …”.
library-import-all-certain = Para las { $count } que son la misma:
library-import-all-probable = Para las { $count } que probablemente son la misma:
library-import-all-merge = Completar las que tengo
library-import-all-skip = Dejar las mías como están
library-import-all-add = Añadirlas de todos modos
library-import-more = …y { $count } más.
library-import-unread = { $count ->
    [one] { $count } parte del archivo no se pudo leer
    [many] { $count } de partes del archivo no se pudieron leer
   *[other] { $count } partes del archivo no se pudieron leer
}
library-import-importing = Importando…
# How many are to be added, completed and left out: “3 to add, 1 to complete, 2 left out”.
library-import-counts = { $add } por añadir{ $merge ->
        [0] {""}
       *[other] , { $merge } por completar
    }{ $skip ->
        [0] {""}
       *[other] , { $skip } fuera
    }
library-import-failed = La importación falló.

## The library: the list of references, and what can be done with them.

library-references = Referencias
library-unread = No se pudieron leer las referencias
library-all-references = Todas las referencias
library-count = { $count ->
    [one] { $count } referencia
    [many] { $count } de referencias
   *[other] { $count } referencias
}
library-selected = { $count ->
    [one] { $count } referencia seleccionada
    [many] { $count } de referencias seleccionadas
   *[other] { $count } referencias seleccionadas
}
library-selected-of = { $count ->
    [one] { $selected } de { $count } referencia seleccionada
    [many] { $selected } de { $count } de referencias seleccionadas
   *[other] { $selected } de { $count } referencias seleccionadas
}
library-new-reference = Nueva referencia
library-search = Buscar
library-search-in = Buscar en { $name }
library-search-clear = Borrar la búsqueda
library-sort = Ordenar
library-sort-author = Por autor
library-sort-year = Por año
library-sort-title = Por título
library-sort-added = Por fecha de adición
library-sort-modified = Por fecha de cambio
# Which way the references are sorted, under what they are sorted by: the words fit what that is.
library-sort-a-z = De la A a la Z
library-sort-z-a = De la Z a la A
library-sort-newest = Primero las más recientes
library-sort-oldest = Primero las más antiguas

## The filters, beside the search: what kind of publication, who published it, and when.

library-filters = Filtrar
library-filters-on = { $count ->
    [one] Filtro: { $count } activo
    [many] Filtro: { $count } activos
   *[other] Filtro: { $count } activos
}
library-filter-kind = Tipo
library-filter-publisher = Editorial
library-filter-publisher-hint = Parte del nombre
library-filter-any-publisher = Cualquier editorial
library-filter-year = Año
library-filter-from = Desde
library-filter-to = Hasta
library-filter-clear = Quitar los filtros
library-filter-nothing-here = Nada que filtrar aquí.
# When the filters let nothing through.
library-nothing-passes = Ninguna referencia a la vista pasa los filtros.
library-import-export = Importar y exportar
library-paste = Pegar referencias…
library-add-pdfs = Añadir archivos PDF…
library-import-zotero = Importar de Zotero…
library-find-duplicates = Buscar duplicados…
library-map-library = Todas las referencias como elementos…
library-map-collection = «{ $name }» como elementos…
library-export-library = Exportar todas las referencias…
library-export-collection = Exportar «{ $name }»…
library-export-one = Exportar…
library-export-many = { $count ->
    [one] Exportar { $count } referencia…
    [many] Exportar { $count } de referencias…
   *[other] Exportar { $count } referencias…
}
library-export-title = Exportar referencias
# What a file of exported references is called, before it is given a name.
library-export-file-references = referencias
library-export-file-library = referencias
library-exported = { $count ->
    [one] { $count } referencia exportada
    [many] { $count } de referencias exportadas
   *[other] { $count } referencias exportadas
}
library-export-failed = La exportación falló
library-empty = Aún no hay referencias
    .text = Las referencias que añada aquí están disponibles en todos sus documentos. Empiece con una, o traiga las que ya tiene.
library-collection-empty = Aún no hay nada en esta colección
    .text = Arrastre referencias hasta aquí, o añada una nueva.
library-nothing-found = No se encontró nada
    .text = Ninguna referencia contiene todas estas palabras.
library-open-file = Abrir el archivo
library-file-open-failed = No se pudo abrir el archivo
library-add-to-collection = Añadir a una colección
library-remove-from = Quitar de «{ $name }»
# Copying references as the usual reference style writes them in a bibliography.
library-copy = Copiar
library-copy-key = Copiar la clave de cita
library-copied-key = Copiado «{ $key }»
library-copy-biblatex = Copiar como BibLaTeX
library-copied = Copiado
library-copy-failed = No se copió nada
# Said under "Nothing was copied": the reference style made nothing of what was to be copied.
library-copy-nothing-written = El estilo de citas no escribió nada.
library-delete-one-title = ¿Eliminar «{ $name }»?
library-delete-many-title = { $count ->
    [one] ¿Eliminar { $count } referencia?
    [many] ¿Eliminar { $count } de referencias?
   *[other] ¿Eliminar { $count } referencias?
}
# $projects is the number of documents that cite what is deleted, which keep copies of their own.
library-delete-one-message = La referencia se elimina, y sale de todas las colecciones.{ $projects ->
        [0] {""}
        [one] {" "}Se cita en un documento, que conserva una copia de ella.
        [many] {" "}Se cita en { $projects } de documentos, que conservan una copia de ella.
       *[other] {" "}Se cita en { $projects } documentos, que conservan una copia de ella.
    }
library-delete-many-message = Se eliminan, y salen de todas las colecciones.{ $projects ->
        [0] {""}
        [one] {" "}Un documento que cita algunas de ellas conserva una copia de esas.
        [many] {" "}{ $projects } de documentos que citan algunas de ellas conservan una copia de esas.
       *[other] {" "}{ $projects } documentos que citan algunas de ellas conservan una copia de esas.
    }
# Said after the message above, where what is deleted has files.
library-delete-files = { $files ->
        [one] Un archivo pertenece a lo que se elimina. Sigue entre sus archivos, a no ser que lo elimine también.
        [many] { $files } de archivos pertenecen a lo que se elimina. Siguen entre sus archivos, a no ser que los elimine también.
       *[other] { $files } archivos pertenecen a lo que se elimina. Siguen entre sus archivos, a no ser que los elimine también.
    } Un archivo que también es de otra referencia se queda de todos modos.
library-delete-keep-files = Eliminar y conservar los archivos
library-delete-failed = No se pudieron eliminar las referencias
library-not-done = Eso no se pudo hacer

## Collections.

library-collections = Colecciones
# The documents that cite a work, in its pane.
library-cited-in = Citada en
library-not-cited = No se cita en ningún documento.
library-cited-reading = Leyendo los documentos…
library-collections-hint = Las colecciones reúnen referencias para un tema o un trabajo. Una referencia puede estar en cuantas se quiera.
library-collection-new = Nueva colección
library-collection-new-inside = Nueva colección dentro
library-collection-new-under = Nueva colección en «{ $name }»
library-collection-move-to = Mover a
library-collection-name = Nombre de la colección
library-collection-name-failed = No se pudo dar nombre a la colección
library-collection-expand = Expandir
library-collection-collapse = Contraer
library-collection-to-top = Mover al nivel superior
library-collection-move-failed = No se pudo mover la colección
library-collection-added = { $count ->
    [one] { $count } referencia añadida a «{ $name }»
    [many] { $count } de referencias añadidas a «{ $name }»
   *[other] { $count } referencias añadidas a «{ $name }»
}
library-collection-already = Ya está en «{ $name }»
library-collection-delete = Eliminar la colección
library-collection-delete-title = ¿Eliminar la colección «{ $name }»?
# The number is that of the collections inside the one that is deleted.
library-collection-delete-message = { $inside ->
    [0] Las referencias en sí se quedan.
   *[other] Las colecciones que contiene se eliminan también. Las referencias en sí se quedan.
}
library-collection-delete-failed = No se pudo eliminar la colección
library-collection-count = { $count ->
    [one] { $count } colección
    [many] { $count } de colecciones
   *[other] { $count } colecciones
}

## The library, or a collection, as elements: a tree of elements at the top of a document, new or chosen.

library-map-title-library = Todas las referencias como elementos
library-map-title-collection = Una colección como elementos
# The name a document made of the whole library is given.
library-map-library-name = Referencias
library-map-name = Nombre
library-map-name-hint = El nombre del elemento de arriba, y de un documento nuevo creado para él.
library-map-into = En el documento
library-map-new-project = Un documento nuevo, con el mismo nombre
library-map-what-library = Las colecciones se vuelven elementos, anidados como están, y cada referencia un elemento bajo su colección, cuyo texto es una cita de ella. Las referencias que no están en ninguna colección van arriba.
library-map-what-collection = Las colecciones que contiene se vuelven elementos, anidados como están, y cada referencia un elemento bajo su colección, cuyo texto es una cita de ella.
# What they are made of, under the number of them.
library-map-collections = { $count ->
    [one] Colección
    [many] Colecciones
   *[other] Colecciones
}
library-map-references = { $count ->
    [one] Referencia
    [many] Referencias
   *[other] Referencias
}
library-map-nothing = No hay referencias con las que crear elementos.
library-map-make = Crear los elementos
library-map-making = Creando los elementos…
library-map-failed = No se pudieron crear los elementos.

## Bringing references in, from anywhere in the application.

library-files = { $count ->
    [one] { $count } archivo
    [many] { $count } de archivos
   *[other] { $count } archivos
}
library-open-failed = No se pudo abrir la referencia
library-known = { $count ->
    [one] Ya la tiene
    [many] Ya las tiene
   *[other] Ya las tiene
}
library-nothing-to-import = Nada que importar
library-none-found = No se encontraron referencias.
library-import-kinds = Las referencias se leen de archivos .bib, y se hacen de archivos PDF.
library-filter-bib = BibLaTeX y BibTeX
library-filter-all = Todos los archivos
library-files-read-failed = { $count ->
    [one] No se pudo leer el archivo
    [many] No se pudieron leer los archivos
   *[other] No se pudieron leer los archivos
}
library-text-read-failed = No se pudo leer el texto
library-add-pdfs-title = Añadir archivos PDF
library-pdfs-working = { $count ->
    [one] Averiguando qué es el archivo…
    [many] Averiguando qué son { $count } de archivos…
   *[other] Averiguando qué son { $count } archivos…
}
# While PDF files are found out about, one after another.
library-pdfs-progress = { $done } de { $count }: { $name }
library-stop = Detener
# What came of an import, as a list: “3 references added, 1 completed, 2 files stored”.
library-imported-added = { $count ->
    [one] { $count } referencia añadida
    [many] { $count } de referencias añadidas
   *[other] { $count } referencias añadidas
}
library-imported-completed = { $count ->
    [one] { $count } completada
    [many] { $count } completadas
   *[other] { $count } completadas
}
library-imported-skipped = { $count } que ya tenía
library-imported-files = { $count ->
    [one] { $count } archivo guardado
    [many] { $count } de archivos guardados
   *[other] { $count } archivos guardados
}
library-imported-nothing = No se cambió nada
library-paste-title = Pegar referencias
library-paste-subtitle = BibLaTeX o BibTeX, tantas entradas como quiera
library-paste-continue = Continuar
library-source-label = Código BibLaTeX

## Importing from Zotero.

library-zotero-title = Importar de Zotero
# The file is the database of Zotero, zotero.sqlite, shown as code.
library-zotero-not-found = No se encontró Zotero en este equipo, en los lugares donde suele guardar sus datos. Si los guarda en otro sitio, indique dónde: la carpeta que contiene { $file }.
library-zotero-lead = Lo que se importa se copia aquí, con sus archivos. Zotero solo se lee, y no se cambia nada en él; puede estar abierto mientras tanto.
library-zotero-look = Buscar Zotero en este equipo
library-zotero-choose = La carpeta de datos de Zotero
library-zotero-none-there = Ahí no hay ningún Zotero.
library-zotero-unread = No se pudo leer Zotero.
# Looking in the places where Zotero usually keeps its data failed; the reason is shown under it.
library-zotero-find-failed = No se pudo buscar en los lugares donde Zotero suele guardar sus datos. Si sabe dónde los guarda, indíquelo.
library-zotero-collections-unread = No se pudieron leer las colecciones, así que se importa todo: { $reason }
library-zotero-library = Biblioteca
# A library of Zotero, with the number of its references.
library-zotero-library-option = { $name } ({ $count })
library-zotero-my-library = Mi biblioteca
library-zotero-what = Qué importar
library-zotero-everything = Todo
library-zotero-with-files = Con los archivos adjuntos
library-zotero-with-notes = Con las notas, como anotaciones
library-zotero-elsewhere = Otro lugar…
library-zotero-show-where = Indicar dónde…
library-zotero-reading = Leyendo…
library-zotero-read = { $count ->
    [0] Leer
    [one] Leer { $count } referencia
    [many] Leer { $count } de referencias
   *[other] Leer { $count } referencias
}

## Writing a reference.

library-dialog-edit = Editar la referencia
library-dialog-add = Añadir una referencia
library-dialog-back = Volver al formulario
library-dialog-open-failed = No se pudo abrir la referencia.
library-dialog-save-failed = No se pudo guardar la referencia.
# The entry as BibLaTeX, as against the form.
library-source = Código
library-source-unread = No se pudo leer el código.

## A reference, beside the list.

library-pane-label = Referencia
library-pane-more = Más
library-pane-saved = Guardado
library-pane-editing = Editando…
library-pane-not-saved = Sin guardar
library-pane-unread = No se pudo leer la referencia.
library-pane-save-failed = No se pudieron guardar los cambios.
library-pane-files = Archivos
library-pane-attach = Adjuntar
library-pane-attach-title = Adjuntar archivos
library-pane-attach-failed = No se pudo adjuntar el archivo
library-pane-attach-many-title = ¿Adjuntar { $count } archivos a «{ $title }»?
library-pane-attach-many-message = Cada uno pasa a ser un archivo de esta referencia. Para asignar muchos archivos cada uno a su propia referencia, repáselos entre los archivos.
library-pane-attach-many = Adjuntar { $count } archivos
library-pane-add-files = Añadir desde Archivos…
library-pane-add-files-title = Añadir archivos a «{ $title }»
library-pane-unassign-all = Quitar los { $count } de esta referencia
library-pane-unassign-all-title = ¿Quitar los { $count } archivos de «{ $title }»?
library-pane-unassign-all-message = Siguen entre sus archivos, donde se pueden encontrar y asignar a otras referencias. Solo se eliminan desde allí.
library-pane-unassign-all-confirm = Quitar { $count } archivos
# Of a file that is attached, and not where it should be.
library-pane-missing = falta
library-pane-no-files = No hay archivos. Adjunte un PDF, o suelte uno aquí.
library-pane-detach-failed = No se pudo quitar el archivo
library-pane-unassign = Quitar de esta referencia
library-pane-unassign-title = ¿Quitar «{ $name }» de esta referencia?
library-pane-unassign-message = Sigue entre sus archivos, donde se puede encontrar y asignar a otra referencia. Solo se elimina desde allí.
library-pane-leave-collection = Quitar de { $name }
library-pane-duplicate = Duplicar
library-pane-edit-source = Editar el código…
library-pane-source-subtitle = BibLaTeX
library-pane-source-failed = No se pudo mostrar el código
library-pane-added = Añadida el { $date }
library-pane-added-changed = Añadida el { $added } · cambiada el { $changed }

## Looking up a reference.

library-lookup-placeholder = Consúltela: un DOI, un ISBN, o palabras del título y del autor
library-lookup-label = Consultar una referencia
library-lookup-failed = No se pudo consultar nada.
# Where the reference came from: a service such as Crossref.
library-lookup-filled = Completada con datos de { $source }.
library-lookup-filled-empty = Solo se rellenaron desde { $source } los campos que seguían vacíos, porque mientras tanto usted había escrito en los demás.
library-lookup-fill-all = Rellenar con todo lo que tiene
library-lookup-others = { $count ->
    [one] { $count } registro más
    [many] { $count } de registros más
   *[other] { $count } registros más
}
library-lookup-scope = Tipo
library-lookup-any = Cualquier cosa
library-lookup-books = Libros
library-lookup-articles = Artículos
library-lookup-none = No se encontró nada. Con menos palabras puede encontrarse más: el apellido del autor y una o dos palabras del título.
# What was asked for: a DOI, an ISBN, a number of arXiv or of PubMed.
library-lookup-unknown = No se sabe nada de este { $kind ->
        [doi] DOI
        [isbn] ISBN
        [arxiv] número de arXiv
       *[pmid] número de PubMed
    } donde se preguntó. La referencia se puede escribir a mano abajo.

## What the writer writes about a work.

library-notes = Notas
library-notes-yours = Sus notas
library-notes-on-work = Sus notas sobre esta obra
library-notes-read = Leer sus notas
library-notes-write = Escribir una nota
library-notes-write-on-work = Escribir una nota sobre esta obra
library-notes-not-in-library = Una referencia que no tiene
library-notes-this-project = En este documento
library-notes-all-projects = En todos los documentos
library-notes-keep-for-all = Guardarla para todos los documentos
library-notes-write-for-all = Escribir para todos los documentos
library-notes-carried = La referencia vino con el documento, y no está entre las suyas. Lo que se escribe aquí lo tienen todos los que tienen el documento.
library-notes-kept = Se guarda con la referencia. Acompaña a un documento que cite la obra.
library-notes-unread = No se pudieron leer sus notas
library-notes-unsaved = No se pudo guardar su nota

## The switch at the head of the library: its references, Snippets, which stands in the library's place too, and its files.

## The columns of the library, which can be dragged wider or narrower.

library-resize-detail = Cambiar el tamaño del panel

## Fewer words, stage 2 (agent "chrome")

# Importing a file of references: .bib, BibLaTeX or BibTeX.
library-import-bibtex = Importar Bib(La)TeX…

# The files of a reference in its pane (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
