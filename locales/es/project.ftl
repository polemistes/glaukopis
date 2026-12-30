# A document: its view, the bar over it, what is done to elements, and
# the panels at the side with the references and the pictures.

project-list-unreadable = No se pudieron leer los documentos

## The view of a document

project-open-failed = No se pudo abrir el documento
# Shown under the words above when nothing more is known of why.
project-open-failed-detail = No se pudo abrir el documento.
# Said in the place of a document that is not opened because a later version of Glaukopis has written in it, in a form of the texts this version does not know.
project-later = Este documento lo escribió una versión posterior de Glaukopis. Actualice Glaukopis para abrirlo.
# Said where a document has images or tables with captions as an earlier version wrote them.
project-earlier = Este documento está como lo escribió una versión anterior de Glaukopis, y no se ha convertido, así que no se puede abrir. No se ha cambiado nada en él.
# The same on a phone, which converts nothing.
project-earlier-phone = Este documento lo escribió una versión anterior de Glaukopis. Ábralo primero en un equipo.
# Asked at the start, before anything else is shown, where documents made by an earlier version of Glaukopis are on the computer: they are converted to this version, or the program is left with nothing changed. "Convert" and "Quit" are the two buttons of the question.
project-shaping-title = Documentos de una versión anterior
project-shaping-message = { $count ->
    [one] Un documento se creó con una versión anterior de Glaukopis. Ahora se convierte a esta versión, y se conserva como estaba entre sus versiones anteriores.
    [many] { $count } de documentos se crearon con una versión anterior de Glaukopis. Ahora se convierten a esta versión, y cada uno se conserva como estaba entre sus versiones anteriores.
   *[other] { $count } documentos se crearon con una versión anterior de Glaukopis. Ahora se convierten a esta versión, y cada uno se conserva como estaba entre sus versiones anteriores.
}
project-shaping-convert = Convertir
project-shaping-quit = Salir
# Said in the otherwise empty window at the start, while the documents are read to see whether any was made by an earlier version.
project-shaping-looking = Examinando los documentos
# Said in the otherwise empty window while the documents are converted: how many are done, of how many.
project-shaping-converting = Convirtiendo los documentos: { $done } de { $count }
# Said in the otherwise empty window before the documents are converted, where the writer has more computers that are synchronized: what they have sent is fetched first. Beside it stands "Convert without waiting".
project-shaping-waiting = Esperando a sus otros equipos, para que no quede fuera nada de lo que han enviado
# Said after the converting, over a list of the names of the documents that could not be converted. "Try again" and "Go on" are the two buttons.
project-shaping-failed-title = { $count ->
    [one] Un documento no se pudo convertir
    [many] { $count } de documentos no se pudieron convertir
   *[other] { $count } documentos no se pudieron convertir
}
project-shaping-failed-message = { $count ->
    [one] Se conserva como estaba, y se intenta de nuevo al abrirlo.
    [many] Se conservan como estaban, y con cada uno se intenta de nuevo al abrirlo.
   *[other] Se conservan como estaban, y con cada uno se intenta de nuevo al abrirlo.
}
project-shaping-go-on = Continuar
project-fetching = Obteniendo el documento
project-fetching-on-the-way = Viene de camino desde el servidor.
project-not-saved = Sin guardar
# Said where a document that is shown no longer cannot be written to the disk.
project-kept-open = No se pudieron guardar los últimos cambios de «{ $name }». Sigue abierto hasta que se guarden.
project-redo = Rehacer
project-view-this = Vista de este documento
project-diagram = Diagrama
project-text = Texto
project-one-at-a-time = Uno a la vez
project-side-by-side = Vista dividida
# The menu of the Split view button: what the second side shows.
project-beside-this = Este elemento, como diagrama y texto
project-beside-element = Otro elemento…
project-beside-project = Otro documento…
project-beside-element-title = Al lado: elija un elemento
project-beside-show = Mostrar al lado
project-beside-title = Al lado: elija un documento
project-close-side = Cerrar la vista
project-references = Referencias
project-pictures = Imágenes
project-side-tabs = Lo que muestra el panel del documento
project-between-maps = Entre los dos lados
project-between-pictures = Entre los lados y las imágenes
project-between-references = Entre los lados y el panel del documento

## When the sharing ends from the other side

project-unshared = El documento ya no está compartido
project-unshared-this = Este documento ya no está compartido
project-left-out = Ya no está entre los colaboradores
project-unshared-unfetched = No se había obtenido, así que no hay nada de él en este equipo.
project-unshared-not-removed = El documento no se había obtenido, y no se pudo quitar de la lista de documentos
project-unshared-kept = Quien lo compartía lo ha quitado del servidor. Conserva el documento como está ahora, y puede seguir trabajando en él por su cuenta.
project-left-out-kept = Conserva el documento como está ahora, y puede seguir trabajando en él por su cuenta. Lo que los demás escriban a partir de ahora no le llega.
project-understood = Entendido

## Files dropped on the document

project-drop-picture = Suelte una imagen sobre el elemento al que pertenece
project-cited-in = { $count ->
    [one] La referencia se cita en «{ $name }»
    [many] { $count } de referencias se citan en «{ $name }»
   *[other] { $count } referencias se citan en «{ $name }»
}
# As above, where the element has no name.
project-cited-in-element = { $count ->
    [one] La referencia se cita en «el elemento»
    [many] { $count } de referencias se citan en «el elemento»
   *[other] { $count } referencias se citan en «el elemento»
}

## The bar over a document: where one is, and what is done with the element in view

# The name of an element that has none.
project-untitled = Sin título
project-where = Dónde está
# The tooltip of the crumb of the parent of the element in view, in the path over a side.
project-up-hint = Subir a «{ $name }» · Alt+Mayús+Arriba
# Up to the element over the one in view: the arrow before the path over a side, the item in the menu of the element in view, and the small round button by it in the diagram.
project-leave-map = Subir a «{ $name }»
# The owl before the name of the document itself, in the first pane: up to all the documents.
# The sign of a document, read aloud, where it is shared.
project-badge-shared = { $name }, compartido por usted
project-badge-joined = { $name }, al que se ha unido
# Said over the other pane while elements of one document are dragged over it.
project-copy-to-project = Copiar a «{ $name }»
project-move-to-project = Mover a «{ $name }»
project-document-into = Traer un archivo dentro…
# Where an element came from: its sources and what is known of it, from its menu (record 0142).
project-from = Procedencia…
project-from-title = Procedencia de «{ $name }»
project-copied-to = Copiado a «{ $name }»
project-moved-to = Movido a «{ $name }»
project-other-projects = Otros documentos
project-send-failed = No se pudo escribir en «{ $project }». Aquí no se ha cambiado nada.
project-send-no-element = El elemento ya no está en ese documento.

## What is done to elements, in the diagram and in the text

project-write-text = Escribir su texto
project-associate = Asociar con…
project-leave-out = No se imprime
# Of an element that is in no running text, and is printed where a box on the pages shows it: in its menu, and where it stands.
project-only-in-boxes = Solo en marcos
# Whether the element's name is printed as a heading: as the document says (by the level in Look), or said of the element.
project-printed = Nombre como encabezado
project-printed-usual = Como dice el documento
project-printed-yes = Se muestra
project-printed-no = No se muestra
# What an element is set as in its document, in place of what it is by where it stands: a level (Part, Chapter) or an other part (Preface).
project-set-as = Componer como
# Of the top of a project: a part is put in under it.
project-insert-part = Parte
project-set-as-stands = Como está
project-set-as-levels = Niveles
project-set-as-others = Otras partes
project-set-as-more = Más…
project-set-as-own = Una parte propia…
project-set-as-own-title = Una parte propia
project-set-as-own-called = Nombre
project-set-as-own-create = Crear
# Whether the name of an element has a number before it, as 2.1: as the document has it (by its type), or said of the element.
project-number = Número
project-number-usual = Como lo tiene el documento
project-number-yes = Con número
project-number-no = Sin número
# Copying or moving elements to the document itself, to one of its trees, or to another document.
project-copy-to = Copiar a
project-cut = Cortar
project-join = Unir
project-joined = { $count } elementos unidos
project-cut-not-removed = Lo cortado se pegó, pero no se pudo quitar del documento del que venía
project-copy = Copiar
# Pasting what was copied under the element the menu is of.
project-paste-under = Pegar debajo
project-move-to = Mover a
# Opening a dialog with the tree of the document, to choose where the elements go: first in Copy to and Move to.
project-choose-where = Elegir dónde…
# The title of the dialog that chooses where elements are copied to: the name of the one copied, or how many.
project-pick-copy-title = { $count ->
    [one] Copiar «{ $name }» a
    [many] Copiar { $count } de elementos a
   *[other] Copiar { $count } elementos a
}
project-pick-move-title = { $count ->
    [one] Mover «{ $name }» a
    [many] Mover { $count } de elementos a
   *[other] Mover { $count } elementos a
}
# The buttons of the dialog, saying what will be done with the element chosen.
project-pick-copy = Copiar aquí
project-pick-move = Mover aquí
project-pick-find = Buscar un elemento por su nombre
project-pick-none = Ningún elemento se llama así
# Why an element cannot be chosen, when it is hovered.
project-pick-itself = Un elemento no puede ir dentro de sí mismo, ni de lo que tiene debajo
project-tidy-branch = Ordenar esta rama
project-place-automatically = Colocar automáticamente
project-itself-stays = El documento en sí se queda
project-itself-stays-detail = Elimine el documento desde la lista.
# One element was deleted, with the elements that were under it.
project-deleted = { $under ->
    [0] Se eliminó «{ $name }»
    [one] Se eliminó «{ $name }», con { $under } elemento debajo
    [many] Se eliminó «{ $name }», con { $under } de elementos debajo
   *[other] Se eliminó «{ $name }», con { $under } elementos debajo
}
project-deleted-many = { $count ->
    [one] { $count } elemento eliminado
    [many] { $count } de elementos eliminados
   *[other] { $count } elementos eliminados
}

project-delete-busy-title = Alguien está escribiendo aquí
# $names: those who are at what would be deleted, as a list.
project-delete-busy-message = { $names } { $count ->
    [one] está
    [many] están
   *[other] están
} trabajando en lo que se eliminaría. Lo que se está escribiendo ahí ahora se perdería con ello, y no se puede recuperar.
project-delete-busy-confirm = Eliminar de todos modos

## An element, open for writing, and as it is shown when the pointer rests on it

project-element = Elemento
project-name-placeholder = Nombre
project-write-here = Escriba aquí. Teclee @ para citar.
project-words = { $count ->
    [one] { $count } palabra
    [many] { $count } de palabras
   *[other] { $count } palabras
}
project-read-on = Doble clic para seguir leyendo
project-left-out-of-document = No se imprime

## The panels at the side: the references and the pictures

# The two choices of the references: those the document cites anywhere in it, or every one of the library.
project-references-cited = Citadas
# The two choices of the images: those the texts of the document show, or every one of the library.
project-pictures-used = Usadas
# The second choice of both lists.
project-all = Todas
project-nothing-found = No se encontró nada
project-edit-reference = Editar la referencia…
# The label of the plus that opens the menu of adding references: a new one, or from files and text.
project-add-references = Añadir referencias
project-which-references = Qué referencias
project-search-references = Buscar referencias
project-library-empty = Aún no hay referencias
project-library-empty-hint = Añada una referencia, o importe las que tiene.
project-no-references = Aún no hay referencias
project-no-references-hint = Lo que cite mientras escribe aparece aquí. Para citar, elija Citar sobre el texto, o teclee @.
project-cited-in-heading = Citada en
project-not-cited = No se cita en este documento.
project-references-drag = Arrastre una referencia a un texto para citarla ahí, o sobre un elemento para citarla al final de su texto.
# The count is of the references the document cites that the library lacks.
project-references-foreign = { $count ->
    [one] { $count } de este documento no está entre sus referencias.
    [many] { $count } de este documento no están entre sus referencias.
   *[other] { $count } de este documento no están entre sus referencias.
}
project-open-picture = Abrir…
project-put-into-text = Ponerla en el texto
project-add-pictures = Añadir imágenes de archivos
project-which-pictures = Qué imágenes
project-search-pictures = Buscar imágenes
project-a-picture = Una imagen
project-not-on-computer = No está en este equipo
# An image whose file has no Description (files.ftl): its caption, which stands in the text, is another thing.
project-nothing-said = Sin descripción
project-no-pictures = Aún no hay imágenes
project-no-pictures-hint = Aquí se enumeran las imágenes de los textos del documento. Todas las imágenes que hay entre sus archivos están en Todas.
project-pictures-drag = Arrastre una imagen a un texto para ponerla ahí, o sobre un elemento para ponerla al final de su texto.
# The count is of the images that are used and are not among the files of this computer.
project-pictures-absent-project = { $count ->
    [one] { $count } de este documento no está en este equipo.
    [many] { $count } de este documento no están en este equipo.
   *[other] { $count } de este documento no están en este equipo.
}

## Shared by the diagram and the text

# A count of elements that stands alone, as a label of what is dragged.
project-elements = { $count ->
    [one] { $count } elemento
    [many] { $count } de elementos
   *[other] { $count } elementos
}
# One of the others who work on a shared document is at an element.
project-other-here = { $name } está aquí
project-link-placeholder = Palabras
project-link-label = Palabras de la asociación
# The menu of an association, in the diagram and in the margin of the text.
project-link-arrow = Flecha
project-link-arrow-none = Ninguna
# An arrow that points at the element named.
project-link-arrow-to = Hacia «{ $name }»
project-link-arrow-both = En ambos sentidos
project-link-colour = Color
project-link-colour-none = Ninguno

## A copy and its original.
copy-title = La copia y su original
copy-from = Copiado de «{ $name }»
copy-original-changed = El original ha cambiado desde que se copió, o desde la última vez que se vio.
copy-original-same = El original está como cuando se copió.
copy-original-unknown = No se sabe si el original ha cambiado desde que se copió: la copia se hizo antes de que eso se guardara.
copy-original-gone = El original ya no está.
copy-how-shown = Abajo, tachado, lo que solo tiene el original, y marcado, lo que solo tiene esta copia.
copy-alike = Sus nombres y textos son iguales. Pueden diferir en lo que no son palabras: citas, imágenes, marcas.
copy-only-original = Solo en el original
copy-only-copy = Solo en esta copia
copy-go = Ir al original
copy-seen = Conservar esta copia como está
copy-take = Tomar el nombre y el texto del original
copy-changed-mark = El original ha cambiado desde que esto se copió
copy-compare = Comparar con el original…
copy-copied-from = Copiado de «{ $name }»
copy-copied-from-changed = Copiado de «{ $name }», que ha cambiado desde entonces

## How far the writing of an element has come, as its writer says.
status = Estado
status-idea = Idea
status-draft = Borrador
status-done = Terminado
status-none = Sin estado
# Of an element, where its status is shown: "Draft · 340 words".
status-of = { $status } · { $count ->
    [one] { $count } palabra
    [many] { $count } de palabras
   *[other] { $count } palabras
}
status-count-idea = { $count ->
    [one] { $count } idea
    [many] { $count } de ideas
   *[other] { $count } ideas
}
status-count-draft = { $count ->
    [one] { $count } borrador
    [many] { $count } de borradores
   *[other] { $count } borradores
}
status-count-done = { $count ->
    [one] { $count } terminado
    [many] { $count } de terminados
   *[other] { $count } terminados
}
# The words of the drafts and of what is done, in a document.
status-words-written = { $count ->
    [one] { $count } palabra escrita
    [many] { $count } de palabras escritas
   *[other] { $count } palabras escritas
}
status-progress = Avance

## The path over each side, and the sides (stage 4 of the list, the path and the window as it was left)
# The chevron at the start of a path, which opens the menu of all documents.
# The crumb … in a path too long for its cell, whose menu has the crumbs hidden behind it.
project-path-hidden = Más de la ruta
project-switch-sides = Intercambiar los lados

## Stage 3 of the sides, the panes and the bars (agent "bars")
project-bar-document = Documento
project-badge-offline = no se puede conectar con el servidor
project-badge-refused = el servidor no admite los últimos cambios

## Export and print from the bar of a side (record 0091)
# The buttons in the bar of a side that print and export its document, whether the typesetting pane is open or not.
project-bar-print = Imprimir…
project-bar-export = Exportar…
# Beside Print… in More: the document printed as a booklet, the pages two to a sheet, folded and stapled.
project-bar-print-booklet = Imprimir como cuadernillo…
# Told at once when a document is printed with the typesetting pane closed, while the pages are set.
project-print-setting = Componiendo las páginas…

## Fewer words, stage 2 (agent "chrome")

project-add-child = Añadir un subelemento
project-add-sibling = Añadir un elemento del mismo nivel
project-delete-promote = Eliminar y subir de nivel los subelementos
# An element deleted, and what is under its name kept: the text at the end of what stands before it,
# the sub-elements one level up.
project-delete-keep-text = Eliminar y conservar el texto
project-delete-keep-all = Eliminar y conservar el texto y los subelementos
project-delete-with = Eliminar con los subelementos

## A file shown in a side of the window (2026-10-26).

project-show-file = Mostrar el archivo
# Where a work has several files: one item for each, by its name.
project-show-file-named = Mostrar «{ $name }»
# Over the document pane while the side that has the focus shows a file: the document is that of the other side.
project-document-of-other = El documento del otro lado

# One place for files (ADR 0070): what the list of all the images says where there are none.
project-library-no-images = No hay imágenes entre sus archivos
project-library-no-images-hint = Añada imágenes de archivos, o suéltelas sobre un texto.

# The tabs opened (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
project-beside-tabs = Las pestañas del documento
project-beside-surface = Un tablero

# An element that is typeset by itself, with pages of its own.
# In the menu of an element; checked on one that is, where choosing it turns it off, and grey at the top, which always is.
project-make-document = Compuesto desde aquí
# In the same menu: what is written in a new box on the pages goes in this element. Checked where it does.
project-new-texts-here = Textos nuevos aquí
# The sign of such an element, in the path, the list and the diagram.
project-the-document = Compuesto desde aquí
