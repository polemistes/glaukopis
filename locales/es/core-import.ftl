# What the core says of references brought in from elsewhere, in English.
# See locales/README.md.

## Where the references came from, as the list of them says: "3 references in pasted text".

core-import-pasted = texto pegado
core-import-files = { $count ->
    [one] { $count } archivo
    [many] { $count } de archivos
   *[other] { $count } archivos
}

## Files of BibTeX and BibLaTeX.

core-import-file-not-found = No se encontró el archivo «{ $name }».
core-import-empty-entry = Línea { $line }: la entrada «{ $key }» está vacía y se dejó fuera.
# Where in a file a reference that has no key was found.
core-import-origin-line = línea { $line }
core-import-origin-key-line = { $key }, línea { $line }

## What went wrong as the references were taken in, each after the reference
## it concerns: Nagy 1979 “The Best of the Achaeans”.

core-import-title = «{ $title }»
core-import-merge-gone = { $reference }: la entrada con la que fusionar ya no está

## PDF files.

core-import-not-a-pdf = { $name } no es un PDF.
# The service is a name: Crossref, DataCite.
core-import-details-from = Los datos proceden de { $service }.
core-import-number-unknown = Se encontró un número en el archivo, pero las bases de datos no saben nada de él; los datos proceden del propio archivo y conviene comprobarlos.
core-import-databases-failed = No se pudo preguntar a las bases de datos ({ $error }); los datos proceden del propio archivo y conviene comprobarlos.

## Zotero.

core-import-zotero-my-library = Mi biblioteca
core-import-zotero-group = Grupo { $id }
core-import-zotero-the-library = la biblioteca { $id } de Zotero
core-import-zotero-own-library = la biblioteca propia del usuario en Zotero
core-import-zotero-the-collection = la colección { $key } de Zotero
core-import-zotero-unknown-base = No se encontró el archivo «{ $name }». Zotero lo enlaza desde una carpeta que elige él mismo, y que aquí no se conoce.
core-import-zotero-empty-item = El ítem { $key } de Zotero está vacío y se dejó fuera.
core-import-zotero-alone = { $count ->
    [one] { $count } archivo o nota está en Zotero sin ninguna referencia, y se dejó fuera.
    [many] { $count } de archivos y notas están en Zotero sin ninguna referencia, y se dejaron fuera.
   *[other] { $count } archivos y notas están en Zotero sin ninguna referencia, y se dejaron fuera.
}
# The role is Zotero's own name for it: "recipient", "reviewed author".
core-import-zotero-not-a-field = Zotero nombra a { $name } como { $role }, para lo que BibLaTeX no tiene campo. El nombre se dejó fuera.
core-import-zotero-collaborator = Zotero nombra a { $name } como { $role }, para lo que BibLaTeX no tiene campo. El nombre se ha puesto entre los colaboradores, y la función no se conserva.
core-import-zotero-collaborator-unnamed = Zotero nombra a { $name } en una función a la que no da nombre, y BibLaTeX no tiene campo para eso. El nombre se ha puesto entre los colaboradores.
core-import-zotero-left-out = El campo «{ $field }» de Zotero no tiene equivalente en BibLaTeX y se dejó fuera: { $value }

## Zotero's database.

core-import-zotero-no-database = una base de datos de Zotero ({ $file }) en { $path }
core-import-zotero-copying = al copiar { $path } a una carpeta temporal
core-import-zotero-locked = Zotero mantiene bloqueado { $path } mientras está abierto, así que no se pudo leer. Cierre Zotero e importe de nuevo
core-import-zotero-empty = el archivo está vacío
core-import-zotero-disturbed = Zotero estaba escribiendo en su base de datos mientras se leía. Si falta algo, cierre Zotero e importe de nuevo.
core-import-zotero-backup-read = No se pudo leer la base de datos de Zotero ({ $error }). Se leyó en su lugar su copia de seguridad, { $backup }: falta lo que se cambió en Zotero desde que se hizo la copia.
core-import-zotero-backup-read-locked = Zotero mantiene bloqueada su base de datos mientras está abierto, así que no se pudo leer. En su lugar se leyó su copia de seguridad, { $backup }: falta lo que se cambió en Zotero desde que se hizo la copia. Cierre Zotero e importe de nuevo para leer la propia base de datos.
core-import-zotero-not-a-database = { $path } no es una base de datos de Zotero.
core-import-zotero-unreadable = La base de datos de Zotero tiene una forma que aquí no se puede leer: { $what }. Si la escribió una versión antigua de Zotero, abrirla una vez en una versión actual la pone al día.
core-import-zotero-unreadable-version = La base de datos de Zotero tiene una forma que aquí no se puede leer (versión { $version } de la base de datos de Zotero): { $what }. Si la escribió una versión antigua de Zotero, abrirla una vez en una versión actual la pone al día.
core-import-zotero-no-table = falta la tabla «{ $table }»
core-import-zotero-no-column = la tabla «{ $table }» no tiene la columna «{ $column }»
# What is lacking where a table is not there: one of the six below.
core-import-zotero-no-optional = La base de datos de Zotero no tiene ninguna tabla «{ $table }» de la forma que aquí se conoce: { $consequence }.
core-import-zotero-no-bin = los ítems de la papelera de Zotero no se distinguen de los demás
core-import-zotero-no-collections = no se leyeron las colecciones
core-import-zotero-no-attachments = no se leyeron los archivos adjuntos
core-import-zotero-no-notes = no se leyeron las notas
core-import-zotero-no-keywords = no se leyeron las palabras clave
core-import-zotero-no-group-names = no se conocen los nombres de las bibliotecas de grupo

## PDF files, as they are read for a reference.

core-import-pdf-empty = El archivo «{ $name }» está vacío.
core-import-pdf-not-a-pdf = El archivo «{ $name }» no es un PDF.
core-import-pdf-not-started = No se pudo leer «{ $name }», porque no se pudo iniciar un proceso en que leerlo: { $message }
core-import-pdf-unreadable = No se pudo leer el archivo: está dañado, protegido con contraseña o es demasiado grande.
core-import-pdf-scan = El archivo no tiene capa de texto: es un documento escaneado.
core-import-pdf-from-file = Los datos proceden del propio archivo, no de un catálogo, y conviene comprobarlos.
core-import-pdf-from-metadata = No se encontró ningún DOI ni ISBN en el archivo; los datos proceden de los metadatos del propio archivo y conviene comprobarlos.
core-import-pdf-unknown = No se encontró ningún DOI ni ISBN en el archivo, y sus metadatos no dicen qué es: hay que completar los datos a mano.

## Tables, from files of text and of sheets.

core-import-table-too-large = El archivo ocupa { $size } MB. Una tabla se lee de un archivo de { $most } MB como máximo.
core-import-table-kinds = Las tablas se leen de CSV y de otros textos con los valores separados por comas, puntos y comas o tabuladores, y de las hojas de cálculo de LibreOffice (.ods) y Excel (.xlsx, .xls).
core-import-table-empty = No hay nada en el archivo.
# The rows are a number, or where the counting was given up, the message below.
core-import-table-rows = La tabla tiene { $rows } filas. Una tabla en un texto puede tener { $most } como máximo: no es una hoja de cálculo.
core-import-table-columns = La tabla tiene { $columns } columnas. Una tabla en un texto puede tener { $most } como máximo: no es una hoja de cálculo.
core-import-table-more-than = más de { $count }

## Files brought in, to become documents.

core-import-document-stopped = Se detuvo la lectura.
core-import-pdfs-stopped = Se dejó de averiguar qué son los archivos. No se añadió nada.
core-import-document-kind = «{ $file }» no es de un tipo que se pueda traer. Los que se pueden traer son Word (DOCX), OpenDocument (ODT), Markdown, HTML, LaTeX, RTF, EPUB, Org, reStructuredText, Typst y texto sin formato.
core-import-document-too-large = «{ $file }» ocupa más de 50 MB, que es más de lo que se puede traer.
core-import-document-too-deep = «{ $file }» está anidado a demasiada profundidad para traerlo: sus partes están unas dentro de otras más hondo de lo que se puede leer, unos cientos de niveles. Una página guardada de un sitio web se puede volver a guardar como HTML sencillo, o se puede copiar su texto en un documento nuevo.
# The kind is the kind of file: Word (DOCX), plain text.
core-import-document-unreadable = «{ $file }» no se pudo leer como { $kind }. Puede estar dañado, o ser de otro tipo del que dice su nombre. Pandoc, que lo lee, dijo: { $message }
core-import-document-pandoc-unreadable = no se pudo leer lo que Pandoc hizo de «{ $file }»: { $error }
# The title of a document made of a file that has none, nor a name.
core-import-document-untitled = Sin título
core-import-document-plain-text = texto sin formato
core-import-document-notebook = cuaderno de Jupyter

## What the one who brings a file in should know of it.

core-import-document-found = { $count ->
    [one] { $made ->
        [all] Se encontró { $count } cita que aún no está vinculada a ninguna de sus referencias, hecha por un gestor de referencias. Queda como el texto con que se escribió, y se puede repasar cuando se haya traído el archivo, y más tarde.
       *[none] Se encontró { $count } cita que aún no está vinculada a ninguna de sus referencias. Queda como el texto con que se escribió, y se puede repasar cuando se haya traído el archivo, y más tarde.
    }
    [many] { $made ->
        [all] Se encontraron { $count } de citas que aún no están vinculadas a sus referencias, todas hechas por un gestor de referencias. Quedan como el texto con que se escribieron, y se pueden repasar cuando se haya traído el archivo, y más tarde.
        [some] Se encontraron { $count } de citas que aún no están vinculadas a sus referencias, { $some } de ellas hechas por un gestor de referencias. Quedan como el texto con que se escribieron, y se pueden repasar cuando se haya traído el archivo, y más tarde.
       *[none] Se encontraron { $count } de citas que aún no están vinculadas a sus referencias. Quedan como el texto con que se escribieron, y se pueden repasar cuando se haya traído el archivo, y más tarde.
    }
   *[other] { $made ->
        [all] Se encontraron { $count } citas que aún no están vinculadas a sus referencias, todas hechas por un gestor de referencias. Quedan como el texto con que se escribieron, y se pueden repasar cuando se haya traído el archivo, y más tarde.
        [some] Se encontraron { $count } citas que aún no están vinculadas a sus referencias, { $some } de ellas hechas por un gestor de referencias. Quedan como el texto con que se escribieron, y se pueden repasar cuando se haya traído el archivo, y más tarde.
       *[none] Se encontraron { $count } citas que aún no están vinculadas a sus referencias. Quedan como el texto con que se escribieron, y se pueden repasar cuando se haya traído el archivo, y más tarde.
    }
}
core-import-document-endnote = { $count ->
    [one] { $count } cita hecha por EndNote se trae como el texto que muestra, y no está entre las citas sueltas: no se pudo leer lo que EndNote dice de las obras.
    [many] { $count } de citas hechas por EndNote se traen como el texto que muestran, y no están entre las citas sueltas: no se pudo leer lo que EndNote dice de las obras.
   *[other] { $count } citas hechas por EndNote se traen como el texto que muestran, y no están entre las citas sueltas: no se pudo leer lo que EndNote dice de las obras.
}
core-import-document-bookmarks = { $count ->
    [one] El archivo guarda { $count } cita en un marcador, y no se pudo leer lo que cita: es texto tal como está. Zotero las guarda de otro modo cuando así lo dicen las preferencias del documento.
    [many] El archivo guarda { $count } de citas en marcadores, y no se pudo leer lo que citan: son texto tal como están. Zotero las guarda de otro modo cuando así lo dicen las preferencias del documento.
   *[other] El archivo guarda { $count } citas en marcadores, y no se pudo leer lo que citan: son texto tal como están. Zotero las guarda de otro modo cuando así lo dicen las preferencias del documento.
}
core-import-document-bibliography = El archivo tiene una bibliografía, bajo «{ $heading }». Se trae como texto, igual que el resto. Glaukopis hace su propia bibliografía con lo que se cita.
core-import-document-bibliography-made = El archivo tiene una bibliografía, hecha por su gestor de referencias. Se trae como texto, igual que el resto. Glaukopis hace su propia bibliografía con lo que se cita.
core-import-document-tracked = El archivo tiene cambios registrados por el control de cambios. El texto se trae tal como queda al aceptarlos todos.
core-import-document-comments = El archivo tiene comentarios al margen, que se dejan fuera.
core-import-document-heading-notes = { $count ->
    [one] Una nota de un encabezado queda al principio del texto que hay bajo él: un encabezado no puede tener notas.
    [many] { $count } de notas de encabezados quedan al principio del texto que hay bajo cada uno: un encabezado no puede tener notas.
   *[other] { $count } notas de encabezados quedan al principio del texto que hay bajo cada uno: un encabezado no puede tener notas.
}
core-import-document-headings = { $count ->
    [one] { $count } encabezado dentro de una cita textual, una lista o una tabla se trae como párrafo en negrita.
    [many] { $count } de encabezados dentro de una cita textual, una lista o una tabla se traen como párrafos en negrita.
   *[other] { $count } encabezados dentro de una cita textual, una lista o una tabla se traen como párrafos en negrita.
}
core-import-document-rules = { $count ->
    [one] { $count } línea horizontal se deja fuera.
    [many] { $count } de líneas horizontales se dejan fuera.
   *[other] { $count } líneas horizontales se dejan fuera.
}
core-import-document-raw = { $count ->
    [one] { $count } fragmento de HTML o TeX en bruto se deja fuera.
    [many] { $count } de fragmentos de HTML o TeX en bruto se dejan fuera.
   *[other] { $count } fragmentos de HTML o TeX en bruto se dejan fuera.
}
core-import-document-pictures-wanting = { $count ->
    [one] { $count } imagen que el archivo contiene no está en el texto que se leyó, y se deja fuera. Puede estar en la cabecera o el pie de las páginas, o en un dibujo.
    [many] { $count } de imágenes que el archivo contiene no están en el texto que se leyó, y se dejan fuera. Pueden estar en la cabecera o el pie de las páginas, o en un dibujo.
   *[other] { $count } imágenes que el archivo contiene no están en el texto que se leyó, y se dejan fuera. Pueden estar en la cabecera o el pie de las páginas, o en un dibujo.
}

## A picture of a file brought in that is left out, and why.

core-import-document-picture-left-out = La imagen «{ $name }» se deja fuera: { $why }.
core-import-document-picture-kind = es de un tipo que no se lee ({ $kind })
core-import-document-picture-not-read = no es una imagen de un tipo que se lea
core-import-document-picture-unreadable = no se pudo leer
core-import-document-picture-network = está en la red, y de ahí no se descarga nada
core-import-document-picture-not-taken-out = no se pudo sacar del archivo
core-import-document-picture-outside = no está en el archivo, sino en otro lugar de este equipo, y de ahí no se toma
core-import-document-picture-outside-folder = está fuera de la carpeta del archivo traído, que solo toma los archivos de su propia carpeta y de las que contiene
core-import-document-picture-not-found = no se encontró donde el archivo traído dice que está
core-import-document-picture-too-large = ocupa más de 50 MB
core-import-document-picture-file-unreadable = no se pudo leer el archivo

## What a file brought in takes in from other files (LaTeX's \input, the includes
## of reStructuredText, Org, AsciiDoc and Typst), and what was left out.
## $name is the file as the file brought in names it.

core-import-document-include-outside = El archivo «{ $name }», que se incluye, está fuera de la carpeta del archivo traído y se dejó fuera: un archivo traído lee solo los archivos de su propia carpeta y de las que contiene.
core-import-document-include-not-found = El archivo «{ $name }», que se incluye, no se encontró en la carpeta del archivo traído y se dejó fuera.
core-import-document-include-network = «{ $name }», que se incluye, está en la red, y de ahí no se obtiene nada: se dejó fuera.
core-import-document-include-unreadable = El archivo «{ $name }», que se incluye, no se pudo leer como texto (UTF-8) y se dejó fuera.
core-import-document-include-circle = El archivo «{ $name }» se incluye a sí mismo, a través de los archivos que incluye; se leyó una sola vez.
core-import-document-include-too-deep = El archivo «{ $name }» se dejó fuera: los archivos incluidos incluyen a otros a más de { $count } niveles de profundidad.
core-import-document-include-too-large = El archivo «{ $name }» se dejó fuera: con los archivos incluidos ocuparía más de 50 MB.
# A Typst module imported as a whole (#import "file.typ" or #import "file.typ" as name).
core-import-document-include-module = El archivo de Typst «{ $name }» se importa entero, con un nombre propio, cosa que aquí no se lee; se dejó fuera. Lo que se importa de él por su nombre sí se lee.

## A file of text that is neither UTF-8 nor UTF-16, brought in as references, a document or a table.

# $name is the name of the file.
core-import-read-as-western = «{ $name }» no está escrito en UTF-8 ni en UTF-16, y se leyó como europeo occidental (Windows-1252). Puede que las letras de otros alfabetos hayan salido mal: para mayor seguridad, guarde el archivo como UTF-8 y tráigalo de nuevo.
