# The documents: the list of them, and what is done with them.

home-join = Unirse a un documento compartido
home-from-document = Importar un documento…
home-new = Nuevo documento

## The three forms of the page: the last used documents as cards, all of them as a list, all of them as a map around the owl

# Under the cards, when there are more documents than they show.
# The button that opens the menu of the page.
home-page-menu = Más
home-search = Buscar un documento
# The field of the list searches what is written, in all documents or the last; its glass has a menu of what is searched.
home-search-what = Buscar en
home-search-last = Buscar en el último documento
home-search-none = Ningún documento se llama así.
home-list-none = No hay documentos.

## Folders of documents

home-new-folder = Nueva carpeta
home-folder-rename-title = Renombrar la carpeta
home-folder-name-placeholder = Nombre de la carpeta
home-folder-name-missing = Dé un nombre a la carpeta.
home-menu-move = Mover a una carpeta
home-menu-out = Fuera de las carpetas
home-folder-open-at-start = Desplegada al inicio
home-folder-delete-title = ¿Eliminar la carpeta «{ $name }»?
home-folder-delete-message = Las carpetas y los documentos que contiene se conservan: suben a donde estaba la carpeta.
home-folder-delete-confirm = Eliminar la carpeta
home-folder-failed = Eso no se pudo hacer con la carpeta
home-moved-to = «{ $name }» se movió a { $folder }
home-moved-out = «{ $name }» ya no está en ninguna carpeta
home-move-failed = No se pudo mover el documento

## The pane at the left, which shows one of three lists

home-lists = Documentos, referencias y archivos
home-list-documents = Documentos
home-list-references = Referencias
home-list-files = Archivos
home-pane = La lista de documentos
# On the button that shows the pane at the left, or hides it.
home-pane-toggle = La lista
home-pane-between = Entre la lista y la vista
# On the chevron before an element of the open document, in the pane: what is under it is shown, or hidden.
# Why the document that is open cannot be renamed or deleted from its menu.
home-open-now = Está abierto ahora
# On the menu of a document, or of an element of one, in the pane: shows it in a second pane, beside the document that is open.
home-open-beside = Abrir al lado
home-enter-beside = Entrar al lado
home-enter = Entrar
home-open = Abrir
home-close = Cerrar
home-new-menu = Nuevo documento o carpeta, o unirse a uno o abrirlo
home-start-recent = Abiertos recientemente
home-fold = Plegar
home-unfold = Desplegar
# Under a document that is not open, in the pane, when what it holds could not be read.
home-tree-unreadable = No se pudo leer
# Under a document that is not open, in the pane, when it holds no elements yet.
home-tree-empty = Aún no contiene nada

## The owl map: the documents drawn around the owl, the folders as plain labels

# The button that shows all of the map at once.
# On a folder of the map: its documents are hidden, or shown.
# The map itself, as a list read aloud.
# The corner of a card that opens the document, and of a folder that shows it at the centre of the map.
# The corner of the folder at the centre: up to what holds it.
# The menus of the map and of a folder on it: a new one made here, its name written in place.
home-owl-new-project = Nuevo documento aquí
home-owl-new-folder = Nueva carpeta aquí

# The bar over the map, at a folder: what holds it.

## A map of the documents

home-map-menu = Un documento con todos los documentos…
home-map-title = Un documento con todos los documentos
home-map-about = Un documento nuevo: las carpetas como elementos, y bajo cada carpeta los documentos que contiene.
home-map-name-default = Documentos
home-map-what = Qué contiene el documento
home-map-names = Solo los nombres
home-map-names-hint = Un elemento por cada documento, con su descripción como texto.
home-map-everything = Con todo lo que contienen
home-map-everything-hint = Bajo cada documento todos sus elementos, con sus nombres y textos.
home-map-note = Las citas conservan sus referencias. Una remisión a una imagen, una tabla o una parte no apunta a nada en el documento nuevo, y los comentarios no se copian.
home-map-reading = Leyendo «{ $name }»…
home-map-working = Creando el documento…
home-map-make = Crear el documento
home-map-failed = No se pudo crear el documento

## When there are none yet

home-welcome = Le damos la bienvenida a Glaukopis
home-welcome-text = Un programa de escritura orientado a las ideas
home-begin = Empezar un documento

## A document in the list

# "ago" is how long ago it was: "3 hours ago", "yesterday", "12 March".
# The button that opens the menu of a document.
home-more-for = Más para { $name }
home-deleted-projects = { $count ->
    [one] { $count } documento eliminado
    [many] { $count } de documentos eliminados
   *[other] { $count } documentos eliminados
}

## The menu of a document

home-menu-rename = Renombrar…
home-menu-duplicate = Duplicar…
home-menu-history = Versiones anteriores…
home-menu-save-file = Exportar como archivo…
home-menu-save-org = Exportar como Org…

## Naming a document

home-rename-title = Renombrar el documento
home-duplicate-title = Duplicar el documento
home-name = Nombre
home-name-placeholder = Nombre
home-name-missing = Dé un nombre al documento.
home-create = Crear
home-duplicate = Duplicar
# The name a copy of a document is given, until it is given another.
home-copy-name = { $name }, copia
home-failed = Eso no funcionó.

## Deleting a document

home-delete-title = ¿Eliminar «{ $name }»?
home-delete-message = El documento se mueve a la papelera de Glaukopis, de la que se puede recuperar. Sus referencias no se tocan.
# On the phone, which keeps no trash of its own: the trash is on the computers.
home-delete-message-phone = El documento se mueve a la papelera de Glaukopis de sus equipos, de la que se puede recuperar.
home-delete-owner = El documento se mueve a la papelera de Glaukopis, de la que se puede recuperar. Sigue en el servidor y con aquellos con quienes lo comparte; para quitarlo del servidor, ábralo y deje de compartirlo primero.
home-delete-member = El documento se mueve a la papelera de Glaukopis, de la que se puede recuperar. Los demás conservan el suyo.
home-delete-confirm = Eliminar el documento
home-deleted = «{ $name }» se movió a la papelera
home-delete-failed = No se pudo eliminar el documento

## The trash

home-trash-title = Documentos eliminados
home-trash-none = No hay ninguno.
home-deleted-ago = Eliminado { $ago }
home-restore = Recuperar
home-restored = «{ $name }» vuelve a estar entre los documentos
home-restore-failed = No se pudo recuperar el documento
home-purge = Eliminar definitivamente
home-purge-title = ¿Eliminar «{ $name }» definitivamente?
home-purge-message = Después de esto, lo que contiene el documento no se puede recuperar. Sus referencias no se tocan.
home-purge-failed = No se pudo eliminar el documento

## Earlier versions of a document

home-history-title = Versiones anteriores
home-history-about = De «{ $name }». Una versión se abre como documento propio; este se queda como está.
home-history-none = Aún no se ha guardado ninguna. Se guarda una versión de vez en cuando mientras trabaja: a menudo para lo reciente, más de tarde en tarde para lo antiguo.
home-history-open = Abrir una copia
# The name of the document an earlier version is opened as; "day" is the day it was kept.
home-history-copy-name = { $name }, a { $day }
home-history-unread = No se pudieron leer las versiones anteriores
home-history-open-failed = No se pudo abrir esa versión

## A document as one file

home-file-open = Importar un archivo de Glaukopis…
home-file-open-title = Importar un archivo de Glaukopis
# The kind of file, in the dialog that asks for one.
home-file-filter = Documento de Glaukopis
home-file-save-title = Exportar el documento como archivo
home-file-saved = «{ $name }» se exportó como archivo
# Asked before a document is exported as a file or as Org, where it has sources, what is known of its elements, or pictures (record 0148).
home-whence-title = Exportar «{ $name }»
home-whence = Incluir fuentes y metadatos
home-whence-export = Exportar
home-file-save-failed = No se pudo exportar el documento como archivo
home-file-open-failed = No se pudo importar el archivo de documento
home-file-opened = «{ $name }» se creó a partir del archivo
home-file-opened-added = «{ $name }» se creó a partir del archivo. { $count ->
    [one] Se añadió una obra
    [many] Se añadieron { $count } de obras
   *[other] Se añadieron { $count } obras
} a sus referencias.
home-file-problems = { $count ->
    [one] Una obra no se pudo incorporar a sus referencias. Se cita como estaba en el archivo.
    [many] { $count } de obras no se pudieron incorporar a sus referencias. Se citan como estaban en el archivo.
   *[other] { $count } obras no se pudieron incorporar a sus referencias. Se citan como estaban en el archivo.
}
# The dialog that asks what is to be done with the works a document file cites.
home-file-references-title = Obras citadas
home-file-references-about = Antes de crear «{ $name }»: tiene estas obras entre sus referencias, pero no como están en el archivo.
home-file-in-file = En el archivo
home-file-same-id = Difiere de su referencia
home-file-merged = Entre sus referencias, fusionada con esta
home-file-what-to-do = Acción
home-file-keep-library = Conservar la suya
home-file-take-file = Tomar la del archivo
home-file-keep-both = Conservar ambas
home-file-cite-library = Citar la suya
home-file-add-another = Añadir la del archivo como otra obra
home-file-same = { $count ->
    [one] Una obra está entre sus referencias como está en el archivo.
    [many] { $count } de obras están entre sus referencias como están en el archivo.
   *[other] { $count } obras están entre sus referencias como están en el archivo.
}
home-file-added = { $count ->
    [one] Una obra no está entre sus referencias, y se añade a ellas.
    [many] { $count } de obras no están entre sus referencias, y se añaden a ellas.
   *[other] { $count } obras no están entre sus referencias, y se añaden a ellas.
}
home-file-make = Crear el documento

## A document as Org: its readable copy in a folder, and a new document made of an Org file

home-org-open = Importar un archivo Org…
home-org-open-title = Importar un archivo Org
# The kind of file, in the dialog that asks for one.
home-org-filter = Archivo Org
home-org-open-failed = No se pudo importar el archivo Org
# Said after an Org file was imported that cites works by keys that none of the references has.
home-org-loose = { $count ->
    [one] Tiene una cita suelta.
    [many] Tiene { $count } de citas sueltas.
   *[other] Tiene { $count } citas sueltas.
}
home-org-save-title = Elegir la carpeta en que exportar el documento como Org
# Asked where the folder has files of the same names; $files: project.org, references.bib.
home-org-replace-title = ¿Reemplazar { $files }?
home-org-replace-message = La carpeta ya tiene esto, y se perderá.
home-org-replace = Reemplazar
home-org-saved = «{ $name }» se exportó como Org
home-org-save-failed = No se pudo exportar el documento como Org

## Changes of the home undone and done again
home-redo = Rehacer
# What was undone, as the message of the change said it.
home-undone = Deshecho: { $what }
home-undo-failed = Eso no se pudo deshacer

## What a change of the home says, with a way back
home-renamed = «{ $old }» se llama ahora «{ $name }»
home-project-made = Se creó «{ $name }»
home-folder-made = Se creó la carpeta «{ $name }»
home-moved-many-to = { $count ->
    [one] Se movió { $count } documento o carpeta a { $folder }
    [many] Se movieron { $count } de documentos o carpetas a { $folder }
   *[other] Se movieron { $count } documentos o carpetas a { $folder }
}
home-moved-many-out = { $count ->
    [one] { $count } documento o carpeta ya no está en ninguna carpeta
    [many] { $count } de documentos o carpetas ya no están en ninguna carpeta
   *[other] { $count } documentos o carpetas ya no están en ninguna carpeta
}
home-folder-deleted = Se eliminó la carpeta «{ $name }»; lo que contenía subió
home-deleted-many = { $count ->
    [one] Se eliminó { $count } documento o carpeta
    [many] Se eliminaron { $count } de documentos o carpetas
   *[other] Se eliminaron { $count } documentos o carpetas
}
home-not-in-trash = El documento ya no está en la papelera.
home-folders-delete-title = { $count ->
    [one] ¿Eliminar { $count } carpeta?
    [many] ¿Eliminar { $count } de carpetas?
   *[other] ¿Eliminar { $count } carpetas?
}
home-folders-delete-message = Las carpetas y los documentos que contienen se conservan: suben a donde estaban las carpetas.
home-folders-delete-confirm = Eliminar las carpetas
home-delete-many-title = { $count ->
    [one] ¿Eliminar { $count } documento?
    [many] ¿Eliminar { $count } de documentos?
   *[other] ¿Eliminar { $count } documentos?
}
home-delete-many-message = Los documentos se mueven a la papelera de Glaukopis, de la que se pueden recuperar. Sus referencias no se tocan.
home-delete-many-message-phone = Los documentos se mueven a la papelera de Glaukopis de sus equipos, de la que se pueden recuperar.
home-delete-many-shared = Los documentos se mueven a la papelera de Glaukopis, de la que se pueden recuperar. Los que comparte siguen en el servidor y con los demás.
home-delete-many-confirm = Eliminar los documentos

## The path over a side (stage 4 of the list, the path and the window as it was left)

# In the menu of all documents, under a folder with nothing in it.

## Stage 3 of the sides, the panes and the bars (agent "bars")
home-share = Compartir…

## Mind maps of other programs: Freeplane, FreeMind and XMind opened as documents, and documents saved as them and as OPML (agent "mindmaps")
home-mindmap-open = Importar un mapa mental…
home-mindmap-open-title = Importar un mapa mental
home-mindmap-filter = Mapa mental (Freeplane, FreeMind, XMind)
home-mindmap-open-failed = No se pudo importar el mapa mental
home-menu-save-mindmap = Exportar como mapa mental…
home-mindmap-save-title = Exportar el documento como mapa mental
home-mindmap-filter-freeplane = Freeplane y FreeMind
home-mindmap-filter-xmind = XMind
home-mindmap-filter-opml = OPML
home-mindmap-saved = «{ $name }» se exportó como mapa mental
home-mindmap-save-failed = No se pudo exportar el documento como mapa mental
home-mindmap-not-a-map = «{ $name }» no es un mapa mental de Freeplane, FreeMind o XMind.
# Said over the lines below, after a mind map was opened.
home-mindmap-left-out = Parte de lo que contiene el mapa mental no tiene cabida en un documento, y se dejó fuera:
# Said over the lines below, after a document was saved as a mind map.
home-mindmap-left-out-saving = Parte de lo que contiene el documento no tiene cabida en un mapa mental, y se dejó fuera:
home-mindmap-left-out-images = { $count ->
    [one] Una imagen
    [many] { $count } de imágenes
   *[other] { $count } imágenes
}
home-mindmap-left-out-pictures = { $count ->
    [one] Una imagen de un texto; se conservó su leyenda
    [many] { $count } de imágenes de textos; se conservaron sus leyendas
   *[other] { $count } imágenes de textos; se conservaron sus leyendas
}
home-mindmap-left-out-clouds = { $count ->
    [one] Una nube
    [many] { $count } de nubes
   *[other] { $count } nubes
}
home-mindmap-left-out-summaries = { $count ->
    [one] Un resumen
    [many] { $count } de resúmenes
   *[other] { $count } resúmenes
}
home-mindmap-left-out-boundaries = { $count ->
    [one] Un contorno
    [many] { $count } de contornos
   *[other] { $count } contornos
}
home-mindmap-left-out-hyperlinks = { $count ->
    [one] Un enlace a una página web o a un archivo
    [many] { $count } de enlaces a páginas web o a archivos
   *[other] { $count } enlaces a páginas web o a archivos
}
home-mindmap-left-out-icons = { $count ->
    [one] Un icono o marcador que Glaukopis no conoce
    [many] { $count } de iconos o marcadores que Glaukopis no conoce
   *[other] { $count } iconos o marcadores que Glaukopis no conoce
}
# "Kind", "Time" and "Left out" are the names of the attributes Glaukopis reads and writes, in every language.
home-mindmap-left-out-attributes = { $count ->
    [one] Un atributo distinto de Kind, Time y Left out
    [many] { $count } de atributos distintos de Kind, Time y Left out
   *[other] { $count } atributos distintos de Kind, Time y Left out
}
home-mindmap-left-out-labels = { $count ->
    [one] Una etiqueta después de la primera, que pasó a ser la parte
    [many] { $count } de etiquetas después de la primera, que pasó a ser la parte
   *[other] { $count } etiquetas después de la primera, que pasó a ser la parte
}
home-mindmap-left-out-times = { $count ->
    [one] Una datación que no se pudo leer
    [many] { $count } de dataciones que no se pudieron leer
   *[other] { $count } dataciones que no se pudieron leer
}
home-mindmap-left-out-associations = { $count ->
    [one] Una asociación con un tema que no está
    [many] { $count } de asociaciones con temas que no están
   *[other] { $count } asociaciones con temas que no están
}
home-mindmap-left-out-references = { $count ->
    [one] Una remisión a una imagen, una tabla o una parte, que allí no tiene a qué apuntar
    [many] { $count } de remisiones a imágenes, tablas o partes, que allí no tienen a qué apuntar
   *[other] { $count } remisiones a imágenes, tablas o partes, que allí no tienen a qué apuntar
}

## Favourite documents (plan: the data folder, more than one window, favourites and the copied space)

home-favourites = Favoritos
# How the documents of the list are sorted, in a menu at a button at its head: what they are sorted by, then which way.
home-sort = Ordenar
home-sort-name = Por nombre
home-sort-changed = Por fecha de cambio
home-sort-a-z = De la A a la Z
home-sort-z-a = De la Z a la A
home-sort-newest = Primero los más recientes
home-sort-oldest = Primero los más antiguos
home-favourite-add = Añadir a favoritos
home-favourite-remove = Quitar de favoritos

## More than one window (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

home-new-window = Nueva ventana
home-open-window = Abrir en una ventana nueva

## A document, or elements of one, dropped on the row of another document or of one of its elements

# Asked before a whole document is moved into another. $name is the document dragged, $into the document it was dropped in.
home-into-title = ¿Mover «{ $name }» a «{ $into }»?
home-into-message = Pasa a ser un elemento allí, con todo lo que tiene debajo, y deja de ser un documento propio. El documento va a la papelera, de la que se puede recuperar.
home-into-confirm = Mover
# Said where a shared document was dragged into another: it is not moved.
home-into-shared-title = «{ $name }» no se puede mover a otro documento
home-into-shared-message = Está compartido, y otros escriben en él. Mantenga pulsada la tecla Ctrl mientras arrastra para copiarlo.
# Said after it was done, with Undo. $name is a document or an element, $into a document.
home-moved-into = «{ $name }» se movió a «{ $into }»
home-copied-into = «{ $name }» se copió en «{ $into }»
home-moved-many-into = { $count } elementos se movieron a «{ $into }»
home-copied-many-into = { $count } elementos se copiaron en «{ $into }»

## The Inbox: the folder that is always there, in which what comes from outside is put as documents

home-inbox = Bandeja de entrada
# In the menu of the Inbox and of each folder in it, ticked on the one that receives what comes from outside.
home-receive-here = Recibir aquí
# On the row of the folder that receives.
home-receives = Recibe
# Said after elements were dropped on a folder, with Undo: each is a document of its own there.
home-document-of = «{ $name }» es ahora un documento en { $folder }
home-documents-of = Se crearon { $count } documentos en { $folder }
# In the menu of a folder: files of this computer are made documents in it, text and images; any other file goes to Files.
home-add-files = Añadir archivos…
# The title of the system's dialog in which the files are chosen.
home-add-files-title = Añadir archivos
# In the menu of the Inbox: the notes of another program, each made a document.
home-import-notes = Importar notas…
