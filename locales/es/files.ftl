# The files of the library, images among them: in folders of their own,
# each file belonging to no reference, to one or to several. The view stands
# in the library's place.

files-title = Archivos
files-all = Todos los archivos
files-file = Archivo
files-unread = No se pudieron leer los archivos
files-count = { $count ->
    [one] { $count } archivo
    [many] { $count } de archivos
   *[other] { $count } archivos
}
files-shown-of = { $shown } de { $count ->
    [one] { $count } archivo
    [many] { $count } de archivos
   *[other] { $count } archivos
}
files-selected-of = { $selected ->
    [one] { $selected } seleccionado de { $count }
    [many] { $selected } seleccionados de { $count }
   *[other] { $selected } seleccionados de { $count }
}
files-selected = { $count ->
    [one] { $count } archivo seleccionado
    [many] { $count } de archivos seleccionados
   *[other] { $count } archivos seleccionados
}

## The types of files (a type, never a kind: kind is a paragraph's and a run of words').

files-kind = Tipo de archivo
files-kind-pdf = PDF
files-kind-picture = Imagen
files-kind-document = Archivo de texto
files-kind-font = Fuente
files-kind-other = Otro archivo

## Taking in.

files-add = Añadir archivos…
files-add-title = Añadir archivos
files-add-folder = Añadir una carpeta…
files-add-folder-title = Añadir una carpeta
files-more = Más formas de añadir
files-taking-in = { $count ->
    [one] Añadiendo un archivo…
    [many] Añadiendo { $count } de archivos y carpetas…
   *[other] Añadiendo { $count } archivos y carpetas…
}
files-taking-in-progress = Añadiendo { $done } de { $count }: { $name }
files-taken-in = { $count ->
    [one] Un archivo añadido
    [many] { $count } de archivos añadidos
   *[other] { $count } archivos añadidos
}
files-same = { $count ->
    [one] { $count } ya estaba
    [many] { $count } ya estaban
   *[other] { $count } ya estaban
}
files-folders-made = { $count ->
    [one] una carpeta creada
    [many] { $count } de carpetas creadas
   *[other] { $count } carpetas creadas
}
files-problems = { $count ->
    [one] uno no se pudo leer
    [many] { $count } no se pudieron leer
   *[other] { $count } no se pudieron leer
}
files-taken-none = No se añadió nada
files-take-in-failed = No se pudieron añadir los archivos

## Empty, searched and filtered.

files-empty = Aún no hay archivos
files-empty-text = Añada archivos o una carpeta, o suéltelos aquí. Se guardan archivos de todos los tipos, y una carpeta conserva las carpetas que contiene.
files-folder-empty = No hay nada en esta carpeta
files-folder-empty-text = Suelte archivos aquí, o arrástrelos hasta aquí desde otra carpeta.
files-search = Buscar en los archivos
files-search-in = Buscar en { $name }
files-search-clear = Borrar la búsqueda
files-nothing-found = No se encontró nada
files-nothing-found-text = Ningún archivo tiene esas palabras en su nombre ni en su referencia.
files-nothing-passes = Ningún archivo de aquí pasa los filtros.
files-filters = Filtrar
files-filters-on = { $count ->
    [one] Filtro: uno activado
    [many] Filtro: { $count } activados
   *[other] Filtro: { $count } activados
}
files-filter-kind = Tipo
files-filter-all = Todos los tipos
files-filter-pdf = PDF
files-filter-picture = Imágenes
files-filter-document = Archivos de texto
files-filter-font = Fuentes
files-filter-other = Otros archivos
files-filter-unassigned = Solo sin asignar
files-filter-search-all = Buscar en todas las carpetas
# A row of a type over the folders, with no file of it.
files-type-empty = No hay archivos de este tipo
files-filter-clear = Quitar los filtros
files-sort = Ordenar
files-sort-name = Por nombre
files-sort-reference = Por referencia
files-sort-added = Por fecha de adición
files-sort-size = Por tamaño
# Which way the files are sorted, in the menu of Sort under what they are sorted by: the words fit what that is.
files-sort-a-z = De la A a la Z
files-sort-z-a = De la Z a la A
files-sort-newest = Primero los más recientes
files-sort-oldest = Primero los más antiguos
files-sort-largest = Primero los más grandes
files-sort-smallest = Primero los más pequeños
files-sort-pdfs-first = Primero los PDF
files-sort-others-first = Primero los demás archivos

## The list.

files-no-reference = Sin referencia
files-missing = falta
files-reveal = Mostrar en el gestor de archivos
files-move = Mover…
files-move-to = Mover a
files-move-failed = No se pudo mover el archivo
files-at-top = Nivel superior

## Folders.

files-folders = Carpetas
files-folders-hint = Las carpetas mantienen los archivos en orden: un lugar para cada archivo. Una carpeta que se añade conserva las carpetas que contiene.
files-folder-new = Nueva carpeta
files-folder-new-in = Nueva carpeta en { $name }
files-folder-new-inside = Nueva carpeta dentro
files-folder-name = Nombre de la carpeta
files-folder-name-failed = No se pudo dar nombre a la carpeta
files-folder-move-to = Mover a
files-folder-to-top = Al nivel superior
files-folder-move-failed = No se pudo mover la carpeta
files-folder-expand = Abrir
files-folder-collapse = Cerrar
files-folder-delete = Eliminar la carpeta
files-folder-delete-title = ¿Eliminar la carpeta «{ $name }»?
files-folder-delete-empty = La carpeta está vacía.
files-folder-delete-subfolders = { $count ->
    [one] La carpeta contiene una subcarpeta. ¿Qué se hace con ella?
    [many] La carpeta contiene { $count } de subcarpetas. ¿Qué se hace con ellas?
   *[other] La carpeta contiene { $count } subcarpetas. ¿Qué se hace con ellas?
}
files-folder-move-up = Subir un nivel
files-folder-delete-all-under = Eliminar todas las carpetas que hay bajo esta
files-folder-delete-files = { $count ->
    [one] La carpeta contiene un archivo. ¿Qué se hace con él?
    [many] La carpeta contiene { $count } de archivos. ¿Qué se hace con ellos?
   *[other] La carpeta contiene { $count } archivos. ¿Qué se hace con ellos?
}
files-folder-delete-files-under = { $count ->
    [one] La carpeta y las que hay bajo ella contienen un archivo. ¿Qué se hace con él?
    [many] La carpeta y las que hay bajo ella contienen { $count } de archivos. ¿Qué se hace con ellos?
   *[other] La carpeta y las que hay bajo ella contienen { $count } archivos. ¿Qué se hace con ellos?
}
# Said after the question above, where files to be deleted belong to references.
files-folder-delete-files-assigned = { $count ->
    [one] Uno de ellos pertenece a una referencia, que lo perdería.
    [many] { $count } de ellos pertenecen a referencias, que los perderían.
   *[other] { $count } de ellos pertenecen a referencias, que los perderían.
}
files-folder-files-to-parent = Poner en la carpeta superior
files-folder-files-delete = Eliminar
files-folder-delete-failed = No se pudo eliminar la carpeta

## The pane of a file.

files-name = Nombre
files-references = Referencias
files-unassigned = Sin asignar: el archivo no pertenece a ninguna referencia.
files-assign = Asignar a una referencia…
files-assign-title = Asignar «{ $name }» a una referencia
files-assign-failed = No se pudo asignar el archivo
files-unassign = Quitar de «{ $name }»
files-unassign-failed = No se pudo quitar el archivo de la referencia
files-about = Datos del archivo
files-size = Tamaño del archivo
files-pages = Páginas
# $text is one of the three below.
files-pdf-pages = { $count ->
    [one] { $count } página · { $text }
    [many] { $count } de páginas · { $text }
   *[other] { $count } páginas · { $text }
}
files-pdf-has-text = con texto
files-pdf-no-text = sin texto
# Shown as the pages of a PDF that could not be looked at; the reason is what the reading said.
files-pdf-unread = no se pudo leer: { $reason }
files-pdf-some-text = { $count ->
    [one] una página sin texto
    [many] { $count } de páginas sin texto
   *[other] { $count } páginas sin texto
}
files-added = Añadido
files-origin = Procedencia
files-searchable = Hacer buscable…
files-read-into = Importar su texto…
files-read-text = Leer el texto…
# A copy of an image without what the file says of itself: where and when a
# photograph was taken, with what, and by whom.
files-without-details = Copiar sin metadatos
files-without-details-done = Conservada como { $name }
files-without-details-nothing = No hay metadatos que quitar
files-without-details-failed = No se pudieron quitar los metadatos
files-bring-in = Traer como elementos…
files-rename-failed = No se pudo renombrar el archivo

## Removing.

files-remove = Quitar
files-remove-title = ¿Quitar «{ $name }»?
files-remove-message = El archivo se elimina.
files-remove-message-assigned = { $count ->
    [one] El archivo pertenece a { $names }, que lo pierde. Se elimina.
    [many] El archivo pertenece a { $count } de referencias, { $names }, que lo pierden. Se elimina.
   *[other] El archivo pertenece a { $count } referencias, { $names }, que lo pierden. Se elimina.
}
files-remove-many-title = ¿Quitar { $count } archivos?
files-remove-many-message = Los archivos se eliminan.
files-remove-many-assigned = { $count ->
    [one] Uno de ellos pertenece a una referencia, que lo pierde. Se eliminan.
    [many] { $count } de ellos pertenecen a referencias, que los pierden. Se eliminan.
   *[other] { $count } de ellos pertenecen a referencias, que los pierden. Se eliminan.
}
files-remove-failed = No se pudo quitar el archivo
# Said in the question where removing the files leaves folders empty; folders empty before are not counted.
files-remove-folders-left = { $count ->
    [one] Con ello queda vacía una carpeta.
    [many] Con ello quedan vacías { $count } de carpetas.
   *[other] Con ello quedan vacías { $count } carpetas.
}
files-remove-with-folders = Quitar, con las carpetas vacías
files-remove-keep-folders = Quitar y conservar las carpetas
files-removing = Quitando { $count } archivos…
files-removed = { $count ->
    [0] Ningún archivo quitado
    [one] Un archivo quitado
    [many] { $count } de archivos quitados
   *[other] { $count } archivos quitados
}
files-removed-folders = { $count ->
    [one] una carpeta vacía con ellos
    [many] { $count } de carpetas vacías con ellos
   *[other] { $count } carpetas vacías con ellos
}
# When references are deleted: their files go too, unless another reference has them.
files-remove-with-files = Eliminar con los archivos

## Choosing a reference.

files-choose-reference = Elegir una referencia
files-choose-search = Buscar por autor, título o año
files-choose-references = Referencias
files-choose-none = Ninguna referencia tiene esas palabras.
files-choose-empty = Aún no tiene referencias.
files-choose-more = … y { $count } más: búsquelas para encontrarlas
files-choose-files = Archivos
files-choose-files-search = Buscar por nombre, o por la obra a la que pertenece un archivo
files-choose-files-none = Ningún archivo coincide
files-choose-add = { $count ->
    [0] Añadir archivos
    [one] Añadir un archivo
    [many] Añadir { $count } de archivos
   *[other] Añadir { $count } archivos
}
files-added-to = { $count ->
    [one] Un archivo añadido a «{ $title }»
    [many] { $count } de archivos añadidos a «{ $title }»
   *[other] { $count } archivos añadidos a «{ $title }»
}
files-choose-new = Nueva referencia…
files-choose = Elegir

## Nothing selected.

files-none-selected = Ningún archivo seleccionado
files-none-selected-text = Seleccione un archivo para ver sus datos.
# $name is the folder in view, or “All files”.
files-tally = { $name }: { $count ->
    [one] un archivo
    [many] { $count } de archivos
   *[other] { $count } archivos
}, { $unassigned } sin referencia

## The going-through: files given to their references.

files-go-through-head = Asignar archivos a referencias…
files-go-through-chosen = { $count ->
    [one] Repasarlo…
    [many] Repasar estos { $count }…
   *[other] Repasar estos { $count }…
}
files-go-through-nothing = Todos los archivos de aquí pertenecen a una referencia
files-folder-go-through = Repasar los archivos sin asignar…
# The bar at the head of the files, while files of the folder in view belong to no reference.
files-unassigned-here = { $count ->
    [one] Un archivo de aquí no pertenece a ninguna referencia.
    [many] { $count } de archivos de aquí no pertenecen a ninguna referencia.
   *[other] { $count } archivos de aquí no pertenecen a ninguna referencia.
}
files-unassigned-go = Repasarlos…
files-unassigned-hide = Ocultar esto
files-going-title = Asignar archivos a referencias
files-going-subtitle = { $count ->
    [one] Un archivo
    [many] { $count } de archivos
   *[other] { $count } archivos
}
files-going-finding = { $count ->
    [one] Averiguando qué es el archivo…
    [many] Averiguando qué son los { $count } de archivos…
   *[other] Averiguando qué son los { $count } archivos…
}
files-going-progress = { $done } de { $count }: { $name }
files-going-finding-hint = En cada archivo se busca un identificador y un título, se lee su nombre, y su primera página se compara con sus referencias. Lo que se averigua se conserva mientras la aplicación está abierta.
files-going-stop = Detener
files-going-failed = No se pudo averiguar qué son los archivos
files-going-all-certain = { $count ->
    [one] El encontrado con certeza:
    [many] Los { $count } encontrados con certeza:
   *[other] Los { $count } encontrados con certeza:
}
files-going-all-probable = { $count ->
    [one] El encontrado como probable:
    [many] Los { $count } encontrados como probables:
   *[other] Los { $count } encontrados como probables:
}
files-going-all-new = { $count ->
    [one] El nuevo, de los servicios:
    [many] Los { $count } nuevos, de los servicios:
   *[other] Los { $count } nuevos, de los servicios:
}
files-going-all-nothing = { $count ->
    [one] El que no dio resultados:
    [many] Los { $count } que no dieron resultados:
   *[other] Los { $count } que no dieron resultados:
}
files-going-this-new = Nueva referencia
files-going-show-all = Mostrar los { $count }
files-going-what = Referencia para { $name }
files-going-this = Esta
files-going-other = Otra…
files-going-new = Nueva referencia…
files-going-later = Más tarde
files-going-certain = seguro
files-going-probable = probable
files-going-which = Referencia propuesta
# $origin is where the description comes from: a service, or the file.
files-going-lookup = Una referencia nueva · de { $origin }
files-going-nothing = No se encontró nada
files-going-chosen = Elegida
files-going-made-here = Creada aquí
files-going-none = No se pudo repasar ninguno de los archivos.
# The files the going-through did not reach, as when it was stopped: they keep no reference, and the bar offers them again.
files-going-not-reached = { $count ->
    [one] Un archivo no se miró. Se queda como está, para otra vez.
    [many] { $count } de archivos no se miraron. Se quedan como están, para otra vez.
   *[other] { $count } archivos no se miraron. Se quedan como están, para otra vez.
}
files-going-counts = { $assign } por asignar, { $later } para más tarde
files-going-done = { $count ->
    [0] Nada que asignar
    [one] Asignar un archivo a su referencia
    [many] Asignar { $count } de archivos a sus referencias
   *[other] Asignar { $count } archivos a sus referencias
}
files-going-applying = Asignando los archivos a sus referencias…
files-going-source = Los archivos
files-going-assigned = { $count ->
    [0] Ningún archivo asignado
    [one] Un archivo asignado
    [many] { $count } de archivos asignados
   *[other] { $count } archivos asignados
}
files-going-made = { $count ->
    [one] una referencia nueva
    [many] { $count } de referencias nuevas
   *[other] { $count } referencias nuevas
}
files-going-later-count = { $count } para más tarde
files-going-undo = Deshacer
files-going-undone = { $count ->
    [0] Ningún archivo retirado
    [one] Un archivo retirado
    [many] { $count } de archivos retirados
   *[other] { $count } archivos retirados
}
files-going-undone-made = { $count ->
    [one] una referencia nueva quitada
    [many] { $count } de referencias nuevas quitadas
   *[other] { $count } referencias nuevas quitadas
}
# In the menu of the head of the files, while the last going-through can be undone.
files-undo-last = { $count ->
    [one] Deshacer: un archivo asignado a su referencia
    [many] Deshacer: { $count } de archivos asignados a sus referencias
   *[other] Deshacer: { $count } archivos asignados a sus referencias
}

## Exporting.

files-export-folder-title = Elegir la carpeta en que exportar
files-export-title = { $count ->
    [one] Exportar un archivo
    [many] Exportar { $count } de archivos
   *[other] Exportar { $count } archivos
}
files-export-all-what = Cada archivo se escribe en la carpeta que elija a continuación, con el nombre de su referencia, Autor Año - Título, o con el suyo propio si no la tiene; las carpetas que tiene aquí pasan a ser carpetas dentro de ella.
files-export-folder-what = Los archivos de la carpeta se escriben en la que elija a continuación, con los nombres de sus referencias, o con los suyos propios si no las tienen; las carpetas que hay bajo ella pasan a ser carpetas dentro de la elegida.
files-export-files-what = { $count ->
    [one] El archivo se escribe en la carpeta que elija a continuación, con el nombre de su referencia, o con el suyo propio si no la tiene.
    [many] Los archivos se escriben en la carpeta que elija a continuación, con los nombres de sus referencias, o con los suyos propios si no las tienen.
   *[other] Los archivos se escriben en la carpeta que elija a continuación, con los nombres de sus referencias, o con los suyos propios si no las tienen.
}
files-export-bib = Con un references.bib
files-export-bib-hint = Las obras a las que pertenecen los archivos, cada una con sus archivos donde se escriben, de modo que Zotero o JabRef lean la carpeta entera.
files-export-go = Elegir la carpeta…
files-exporting = { $count ->
    [one] Exportando un archivo…
    [many] Exportando { $count } de archivos…
   *[other] Exportando { $count } archivos…
}
files-exporting-progress = Exportando { $done } de { $count }: { $name }
files-exported = { $count ->
    [0] Ningún archivo exportado
    [one] Un archivo exportado
    [many] { $count } de archivos exportados
   *[other] { $count } archivos exportados
}
files-exported-folders = { $count ->
    [one] una carpeta
    [many] { $count } de carpetas
   *[other] { $count } carpetas
}
files-exported-bib = con un references.bib
files-exported-stopped = { $count ->
    [one] se detuvo con { $count } pendiente
    [many] se detuvo con { $count } pendientes
   *[other] se detuvo con { $count } pendientes
}
files-exported-show = Mostrar
files-export-failed = No se pudieron exportar los archivos
files-reveal-failed = No se pudo mostrar la carpeta
files-export = Exportar…
files-export-chosen = Exportar estos { $count }…
files-export-all = Exportar todos los archivos…

## A file shown in a side of the window (2026-10-26).

files-show = Añadir a las pestañas de un documento…
files-open-elsewhere = Abrir en otro programa

## The pane of a file in order (record 0161).

# Shows a PDF or an image on the side of the details.
files-view-file = Ver
files-rename = Renombrar
# The tooltip of the file's name at the head of its pane.
files-rename-hint = Pulse dos veces, o F2, para renombrar
# Where a program was chosen for files of the type: "Open in GIMP".
files-open-in = Abrir en { $program }
files-open-with = Abrir con…
# The title of the window in which the program is chosen as a file.
files-open-with-title = Abrir «{ $name }» con
# What the window offers to choose, on macOS.
files-open-with-programs = Aplicaciones
# Where a program was chosen for the type: another, or the one the system has.
files-open-with-other = Otro programa…
files-open-with-system = Predeterminado del sistema

# One place for files: images are files of the library (ADR 0070).
files-add-images = Añadir imágenes…
# After images were taken in to stand in texts; $name is the first of them.
files-images-taken-in = { $count ->
    [one] «{ $name }» está entre los archivos
    [many] { $count } de imágenes están entre los archivos
   *[other] { $count } imágenes están entre los archivos
}

# One place for files, the view (ADR 0070).
files-view = Vista
files-as-list = Lista
files-as-grid = Miniaturas
files-size-small = Pequeñas
files-size-medium = Medianas
files-size-large = Grandes
files-include-subfolders = Incluir subcarpetas
files-sort-kind = Por tipo
# Where a file is used, where it belongs to no reference: as an image in a text.
files-column-used = Se usa en
files-used-figure = Una imagen en { $project }
files-used-figures = Una imagen en { $count } documentos
files-used-font = Una fuente en { $project }
files-used-fonts = Una fuente en { $count } documentos
# The profile of a printing press, a file a printer sent, carried by documents that are exported for that press.
files-used-profile = Un perfil de imprenta en { $project }
files-used-profiles = Un perfil de imprenta en { $count } documentos
files-used-nowhere = Aún no se usa
files-pixels-label = Resolución
files-pixels = { $width } × { $height }
# Of an image, for those who cannot see it.
files-alt = Descripción
files-preview-none = No hay vista previa para este tipo de archivo
# Before the name of the file a copy was made from, to stand in a text, by editing or to be smaller; the name is a link.
files-made-from = Hecho a partir de
# Said when a file that is an image in documents is to be removed.
files-remove-used = { $count ->
    [one] Es una imagen de un documento, que no mostrará nada en su lugar.
    [many] Es una imagen de { $count } de documentos, que no mostrarán nada en su lugar.
   *[other] Es una imagen de { $count } documentos, que no mostrarán nada en su lugar.
}
# Said when a font that documents are set in is to be removed.
files-remove-used-font = { $count ->
    [one] Un documento está compuesto con ella, y tendrá otro aspecto donde la fuente no esté instalada.
    [many] { $count } de documentos están compuestos con ella, y tendrán otro aspecto donde la fuente no esté instalada.
   *[other] { $count } documentos están compuestos con ella, y tendrán otro aspecto donde la fuente no esté instalada.
}
# Said when the profile of a press is to be removed, which documents are exported for.
files-remove-used-profile = { $count ->
    [one] Es el perfil de la imprenta para la que se exporta un documento, y sin él no se puede hacer.
    [many] Es el perfil de la imprenta para la que se exportan { $count } de documentos, y sin él no se puede hacer.
   *[other] Es el perfil de la imprenta para la que se exportan { $count } documentos, y sin él no se puede hacer.
}

# The same three, said where several files are to be removed.
files-remove-many-used = { $count ->
    [one] Entre ellos hay imágenes de un documento, que no mostrará nada en su lugar.
    [many] Entre ellos hay imágenes de { $count } de documentos, que no mostrarán nada en su lugar.
   *[other] Entre ellos hay imágenes de { $count } documentos, que no mostrarán nada en su lugar.
}
files-remove-many-used-font = { $count ->
    [one] Un documento está compuesto con una de las fuentes que hay entre ellos, y tendrá otro aspecto donde la fuente no esté instalada.
    [many] { $count } de documentos están compuestos con fuentes que hay entre ellos, y tendrán otro aspecto donde las fuentes no estén instaladas.
   *[other] { $count } documentos están compuestos con fuentes que hay entre ellos, y tendrán otro aspecto donde las fuentes no estén instaladas.
}
files-remove-many-used-profile = { $count ->
    [one] Entre ellos está el perfil de la imprenta para la que se exporta un documento, y sin él no se puede hacer.
    [many] Entre ellos hay perfiles de las imprentas para las que se exportan { $count } de documentos, y sin ellos no se puede hacer.
   *[other] Entre ellos hay perfiles de las imprentas para las que se exportan { $count } documentos, y sin ellos no se puede hacer.
}

# A simple image editor (docs/plans/a-simple-image-editor.md): the copies made from a file, as links.
files-copies = Copias hechas a partir de este archivo

# Files by their references, named on request, and a menu of documents for the tabs.
files-tabs-no-project = No hay ningún documento al que añadirlo
files-added-to-tabs = Añadido a las pestañas de { $project }
files-already-in-tabs = Ya está en las pestañas de { $project }
files-show-tabs = Mostrar
files-name-by-reference = Nombrar según la referencia
files-name-by-references = Nombrar según sus referencias
files-named = { $count ->
    [one] Un archivo nombrado según su referencia
    [many] { $count } de archivos nombrados según sus referencias
   *[other] { $count } archivos nombrados según sus referencias
}
files-named-kept = { $count ->
    [one] Un archivo sin referencia conservó su nombre
    [many] { $count } de archivos sin referencia conservaron sus nombres
   *[other] { $count } archivos sin referencia conservaron sus nombres
}
files-named-none = Los nombres ya eran los de sus referencias

## A file of the store taken out of Glaukopis from wherever it is seen (2026-11-26).

# On the clipboard as a file, which a file manager or another program pastes; a picture as a picture too.
files-copy = Copiar
files-copy-chosen = Copiar estos { $count }
# Of image snippets selected, their pictures.
files-copy-images = { $count ->
    [one] Copiar la imagen
    [many] Copiar los { $count } de imágenes
   *[other] Copiar las { $count } imágenes
}
files-copied = { $count ->
    [one] Copiado
    [many] { $count } de archivos copiados
   *[other] { $count } archivos copiados
}
files-copy-failed = No se pudo copiar el archivo

## A PDF made smaller by its images (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 2).

# In the menu of a PDF; a dialog follows.
files-make-smaller = Reducir…
files-smaller-title = Reducir «{ $name }»
# Under the title of the dialog.
files-smaller-beside = Se crea un archivo nuevo al lado.
files-smaller-resolution = Resolución (ppp)
# Of the resolution and of the colour: the images as they are.
files-smaller-as-it-is = Sin cambios
# How good the JPEG of each image is made.
files-smaller-quality = Calidad
files-smaller-high = Alta
files-smaller-medium = Media
files-smaller-low = Baja
files-smaller-colour = Color
files-smaller-grey = Gris
files-smaller-black-white = Blanco y negro
# What it will come to, found on a few of its images: the size now, and the size after.
files-smaller-about = Aproximadamente { $before } → { $after }
files-smaller-trying = Probando…
files-smaller-no-images = No tiene imágenes.
files-smaller-none = Nada quedaría más pequeño.
files-smaller-go = Reducir
# In the line at the foot of the window, while it is made.
files-smaller-working = Reduciendo «{ $name }»…
files-smaller-progress = Reduciendo «{ $name }», imagen { $done } de { $count }
# The message when it is made: the size before, and the size after.
files-smaller-made = Reducido: { $before } → { $after }
files-smaller-left = { $count ->
    [one] Una imagen se dejó como estaba
    [many] { $count } de imágenes se dejaron como estaban
   *[other] { $count } imágenes se dejaron como estaban
}
files-smaller-nothing = No había nada que reducir en «{ $name }»
files-smaller-failed = No se pudo reducir «{ $name }»

## The reference of one file, and the services searched by title (record 0156).

files-find = Buscar su referencia…
files-find-title = La referencia de «{ $name }»
files-find-finding = Buscando la referencia…
files-find-read = Leído en el archivo
files-find-read-title = Título
files-find-read-people = Personas
files-find-read-year = Año
files-find-read-number = Número
files-find-read-nothing = No se pudo leer nada en él.
files-find-proposals = Propuestas
files-find-words = Buscar
files-find-search = Buscar
files-find-stop = Detener
files-find-this = Esta
files-find-other = Otra referencia…
files-find-new = Nueva referencia
files-find-given = Asignado a { $reference }
files-find-failed = No se pudo encontrar la referencia
files-find-give-failed = No se pudo asignar el archivo a la referencia
files-proposed-searched = Una referencia nueva · de { $source }, por su título
files-proposed-words = Una referencia nueva · de { $source }, por las palabras buscadas
files-proposed-sent = Se buscó: { $words }
files-going-search-titles = Buscar por título donde no se encuentre ningún número
files-going-searching = Buscando por título…

## A copy of a PDF without what is chosen (record 0157; stage 2 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# In the menu of a PDF, beside Make smaller… (Unclutter file, record 0169); a window follows that lists what the file holds besides its pages.
files-unclutter = Limpiar el archivo…
# The same, for several PDFs at once.
files-unclutter-many = Limpiar los archivos…
files-without-title = Una copia de «{ $name }» sin…
# Under the title of the window.
files-without-beside = Se crea un archivo nuevo al lado.
files-without-reading = Leyendo…
files-without-nothing = No contiene nada que se pueda quitar.
# The kinds of things a PDF holds besides its pages, each with a box.
files-without-kind-comments = Comentarios y marcas
files-without-kind-repeated = Imágenes repetidas
files-without-kind-links = Enlaces
files-without-kind-bookmarks = Marcadores
files-without-kind-attached = Archivos adjuntos
files-without-kind-forms = Formularios
files-without-kind-scripts = Scripts
files-without-kind-thumbnails = Miniaturas
files-without-kind-about = Metadatos
files-without-kind-programs = Datos de aplicaciones
files-without-kind-unseen = Capa de texto oculta
# How many of each kind there are.
files-without-count-comments = { $count ->
    [one] 1 comentario
    [many] { $count } de comentarios
   *[other] { $count } comentarios
}
files-without-count-links = { $count ->
    [one] 1 enlace
    [many] { $count } de enlaces
   *[other] { $count } enlaces
}
files-without-count-bookmarks = { $count ->
    [one] 1 marcador
    [many] { $count } de marcadores
   *[other] { $count } marcadores
}
files-without-count-attached = { $count ->
    [one] 1 archivo
    [many] { $count } de archivos
   *[other] { $count } archivos
}
files-without-count-forms = { $count ->
    [one] 1 campo
    [many] { $count } de campos
   *[other] { $count } campos
}
files-without-count-scripts = { $count ->
    [one] 1 script
    [many] { $count } de scripts
   *[other] { $count } scripts
}
files-without-count-thumbnails = { $count ->
    [one] en 1 página
    [many] en { $count } de páginas
   *[other] en { $count } páginas
}
files-without-count-programs = { $count ->
    [one] en 1 lugar
    [many] en { $count } de lugares
   *[other] en { $count } lugares
}
files-without-count-unseen = { $count ->
    [one] en 1 página
    [many] en { $count } de páginas
   *[other] en { $count } páginas
}
# Of a picture repeated: on how many pages it is drawn.
files-without-on-pages = { $count ->
    [one] en 1 página
    [many] en { $count } de páginas
   *[other] en { $count } páginas
}
# What stands for a picture repeated: its size in pixels.
files-without-picture-alt = Una imagen de { $width } × { $height }
files-without-signed = El PDF está firmado; la copia no.
files-without-filled = Los valores rellenados se quitan con los formularios.
# What the copy comes to: the size now, and the size after.
files-without-comes-to = Aproximadamente { $before } → { $after }
files-without-go = Hacer la copia
# In the line at the foot of the window, while it is made.
files-without-working = Haciendo una copia de «{ $name }»…
files-without-progress = Haciendo una copia de «{ $name }», página { $done } de { $count }
# The message when it is made: the size before, and the size after.
files-without-made = Copia hecha: { $before } → { $after }
files-without-failed = No se pudo hacer ninguna copia de «{ $name }»

## Many PDFs made smaller or copied together (record 0158; stage 4 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# Under the title of both windows for many.
files-many-beside = Cada archivo nuevo se crea al lado de su PDF. No se quita ninguno.
files-many-stop = Detener
# Said where the estimates or the reading were stopped before the end.
files-many-stopped = Se detuvo tras { $done } de { $count }
# A fold of the list: the files that could not be read.
files-many-failed = { $count ->
    [one] 1 archivo no se pudo leer
    [many] { $count } de archivos no se pudieron leer
   *[other] { $count } archivos no se pudieron leer
}
# After Undo: the files made of many removed again.
files-many-undone = { $count ->
    [one] Se quitó el archivo creado
    [many] Se quitaron los { $count } de archivos creados
   *[other] Se quitaron los { $count } archivos creados
}
files-many-undo-failed = No se pudieron quitar los archivos creados
files-smaller-many-title = Reducir { $count } PDF
# While what each comes to is found, one file after another.
files-smaller-many-trying = Probando { $done } de { $count }: { $name }
# What one file comes to: its size now, and about what it will be.
files-smaller-many-row = { $before } → aprox. { $after }
files-smaller-many-no-images = Sin imágenes
files-smaller-many-not-tried = Sin probar
# A fold of the list: the files that would be less than a tenth smaller.
files-smaller-many-little = { $count ->
    [one] 1 archivo con poco que ganar
    [many] { $count } de archivos con poco que ganar
   *[other] { $count } archivos con poco que ganar
}
# Under the list: the files ticked, what they are together, and about what they come to.
files-smaller-many-sum = { $count ->
    [one] 1 archivo, { $before } → aprox. { $after }
    [many] { $count } de archivos, { $before } → aprox. { $after }
   *[other] { $count } archivos, { $before } → aprox. { $after }
}
files-smaller-many-go = Reducir ({ $count })
files-smaller-many-unread = No se pudo averiguar en cuánto quedarían los archivos
# In the line at the foot of the window, while they are made.
files-smaller-many-working = Reduciendo { $count } PDF…
files-smaller-many-progress = Reduciendo, { $done } de { $count }: { $name }
# The message when they are made: how many, and their sizes together before and after.
files-smaller-many-made = { $count ->
    [one] 1 archivo reducido: { $before } → { $after }
    [many] { $count } de archivos reducidos: { $before } → { $after }
   *[other] { $count } archivos reducidos: { $before } → { $after }
}
files-smaller-many-left = { $count ->
    [one] 1 no quedaba más pequeño y no tiene archivo nuevo
    [many] { $count } no quedaban más pequeños y no tienen archivo nuevo
   *[other] { $count } no quedaban más pequeños y no tienen archivo nuevo
}
files-smaller-many-not-made = { $count ->
    [one] 1 no se pudo reducir
    [many] { $count } no se pudieron reducir
   *[other] { $count } no se pudieron reducir
}
files-smaller-many-nothing = No se pudo reducir nada
files-smaller-many-failed = No se pudieron reducir los archivos
files-without-many-title = Copias de { $count } PDF sin…
# While what each file holds is read, one file after another.
files-without-many-reading = Leyendo { $done } de { $count }: { $name }
# After how many of a kind there are, over many files: in how many files.
files-without-in-files = { $count ->
    [one] en 1 archivo
    [many] en { $count } de archivos
   *[other] en { $count } archivos
}
# Under the pictures repeated, where more files have them than are shown.
files-without-many-more = { $count ->
    [one] 1 archivo más
    [many] { $count } de archivos más
   *[other] { $count } archivos más
}
files-without-many-signed = { $count ->
    [one] 1 archivo está firmado; su copia no.
    [many] { $count } de archivos están firmados; sus copias no.
   *[other] { $count } archivos están firmados; sus copias no.
}
files-without-many-filled = { $count ->
    [one] Lo rellenado se quita con el formulario, en 1 archivo.
    [many] Lo rellenado se quita con el formulario, en { $count } de archivos.
   *[other] Lo rellenado se quita con el formulario, en { $count } archivos.
}
# What the copies come to: how many files hold something chosen, their sizes now, and about what they will be.
files-without-many-comes-to = { $count ->
    [one] 1 archivo, { $before } → aprox. { $after }
    [many] { $count } de archivos, { $before } → aprox. { $after }
   *[other] { $count } archivos, { $before } → aprox. { $after }
}
files-without-many-go = Hacer las copias ({ $count })
files-without-many-unread = No se pudo leer lo que contienen los archivos
# In the line at the foot of the window, while they are made.
files-without-many-working = Haciendo { $count } copias…
files-without-many-progress = Haciendo una copia, { $done } de { $count }: { $name }
# The message when they are made: how many, and their sizes together before and after.
files-without-many-made = { $count ->
    [one] 1 copia hecha: { $before } → { $after }
    [many] { $count } de copias hechas: { $before } → { $after }
   *[other] { $count } copias hechas: { $before } → { $after }
}
files-without-many-not-made = { $count ->
    [one] 1 copia no se pudo hacer
    [many] { $count } de copias no se pudieron hacer
   *[other] { $count } copias no se pudieron hacer
}
files-without-many-nothing = No se pudo hacer ninguna copia
files-without-many-failed = No se pudieron hacer las copias

# The columns of the list of files (record 0168): the headings, the menu that chooses them, and the sort by folder.
files-column-folder = Carpeta
files-column-name = Nombre del archivo
files-column-size = Tamaño
files-column-reference = Referencia
files-column-added = Fecha de adición
files-column-kind = Tipo
files-columns = Columnas
files-sort-folder = Por carpeta

# Unclutter file (record 0169): a kind unfolded lists what it holds, thing by thing, and a thing on a page shows the page.
files-thing-show = Mostrar los elementos
files-thing-hide = Ocultar los elementos
files-thing-show-page = Mostrar en la página
files-thing-page = Página { $page }
files-thing-more = { $count ->
    [one] y 1 más
    [many] y { $count } más
   *[other] y { $count } más
}
files-thing-none = No se pudo leer nada de ello.
files-thing-untitled = Sin nombre
files-thing-empty = Vacío
# The kinds of comments and markings.
files-thing-note = Nota
files-thing-highlight = Resaltado
files-thing-underline = Subrayado
files-thing-struckOut = Tachado
files-thing-text = Texto en la página
files-thing-line = Línea
files-thing-shape = Forma
files-thing-drawing = Dibujo
files-thing-stamp = Sello
files-thing-marking = Marca
# Where a link leads.
files-thing-to-page = A la página { $page }
files-thing-to-named = A «{ $name }» en el archivo
files-thing-to-file = Al archivo { $name }
files-thing-to-nowhere = Destino desconocido
# Where a script runs.
files-thing-runs-opening = Al abrir el archivo
files-thing-runs-name = Con el nombre «{ $name }»
files-thing-runs-field = En el campo «{ $name }»
files-thing-runs-page = Al abrir o cerrar la página { $page }
files-thing-runs-marking = En una marca de la página { $page }
files-thing-runs-document = Al cerrar, guardar o imprimir el archivo
files-thing-runs-other = En otro lugar del archivo
