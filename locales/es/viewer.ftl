# A file of the library shown in a side of the window: its pages, its bar, and what can go wrong.

viewer-file = Archivo
# The page in view, of how many: "Page 3 of 271".
viewer-page-of = Página { $page } de { $count }
# The number the page has in print, where it differs from its count: shown after the count, small.
viewer-printed = ({ $label })
viewer-go-to-page = Ir a la página
viewer-fit-width = Ajustar al ancho
viewer-zoom-percent = { $percent } %
viewer-not-drawn = No se pudo dibujar esta página: { $why }
viewer-not-found = El archivo ya no está entre sus archivos.
viewer-locked = El archivo pide una contraseña, y no se puede mostrar.
viewer-not-shown = Este tipo de archivo no se puede mostrar aquí: ábralo en otro programa.
viewer-loading = Abriendo el archivo…
# The zoom of an image, fitted: all of it seen, however small that makes it.
viewer-fit-image = Ajustar a la vista
# The field in which a zoom is written, in percent.
viewer-zoom-field = Zoom, en porcentaje
viewer-zoom-choose = Elegir un zoom
viewer-files-menu = Archivos
viewer-files-search = Buscar un archivo
viewer-tree-empty = Aún no hay nada aquí

# A simple image editor (docs/plans/a-simple-image-editor.md): the button in the bar, the row under it, and what it says.
viewer-edit = Editar
viewer-edit-turn-left = Girar a la izquierda
viewer-edit-turn-right = Girar a la derecha
viewer-edit-flip-sideways = Voltear en horizontal
viewer-edit-flip-over = Voltear en vertical
viewer-edit-crop = Recortar
viewer-edit-brightness = Brillo
viewer-edit-contrast = Contraste
viewer-edit-saturation = Saturación
# How much of a colour the image has, 100 being as it is.
viewer-edit-percent = { $percent } %
# Puts one slider back at 100 %.
viewer-edit-as-it-was = Restablecer
viewer-edit-start-again = Empezar de nuevo
viewer-edit-keep = Conservar como archivo nuevo
# Where the image edited is the picture of an element, which the edited image takes the place of.
viewer-edit-keep-in-place = Conservar
# The size the crop cuts to, of the size of the whole: "Cut to 800 × 600 of 1600 × 1200".
viewer-edit-cut-to = Recortada a { $width } × { $height } de { $fullWidth } × { $fullHeight }
viewer-edit-leave-title = ¿Salir sin conservar?
viewer-edit-leave = Salir
viewer-edit-kept = Conservada como { $name }
viewer-edit-not-kept = No se pudo conservar la imagen editada
viewer-edit-not-opened = No se pudo abrir la imagen para editarla
viewer-edit-too-large-title = Demasiado grande para editarla
viewer-edit-too-large-message = La imagen ocupa más de { $most } MB, que es lo más que puede ocupar una imagen. En su lugar se puede hacer una copia más pequeña y editarla.
viewer-edit-make-smaller = Hacer una copia más pequeña

# Sources in tabs, bookmarks in a file (docs/plans/sources-in-tabs-bookmarks-and-the-scrolling-of-pages.md).
viewer-tabs = Pestañas
viewer-tab-add = Añadir un archivo…
viewer-tab-add-title = Añadir archivos a las pestañas
viewer-tab-menu = El menú de la pestaña
viewer-tab-close = Cerrar la pestaña
viewer-tab-close-others = Cerrar las demás pestañas
viewer-tab-again = Abrir otra vez en una pestaña nueva
viewer-tab-in-library = Mostrar en Archivos
viewer-tab-gone = Ya no está entre sus archivos
viewer-tabs-none = Aún no hay archivos aquí
# The tooltip of the document's name in the cell of a file side.
viewer-sources-of = Las pestañas de { $name }
viewer-places = Marcadores e índice
viewer-bookmark-here = Añadir marcador
viewer-bookmarks = Marcadores
viewer-bookmarks-none = Aún no hay marcadores
# The default name of a bookmark, and the small page said beside one.
viewer-bookmark-page = Página { $label }
viewer-bookmark-name = El nombre del marcador
viewer-bookmark-rename = Renombrar
viewer-bookmark-remove = Quitar
viewer-bookmark-not-kept = No se pudieron guardar los marcadores
viewer-contents = Índice
viewer-contents-none = Sin índice

# The tabs opened, files by their references, a file read in the library (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
viewer-back = Atrás

# Printing (docs/plans/printing.md, record 0075).
# The button in the bar of a file, and in the dialog of its pages, that prints.
viewer-print = Imprimir…
# The dialog that asks which pages of a PDF to print, before they are drawn.
viewer-print-pages = Páginas que imprimir
viewer-print-all = { $count ->
    [one] La única página
    [many] Todas, { $count } de páginas
   *[other] Las { $count } páginas
}
# "From [3] to [10]": the words around two fields of page numbers.
viewer-print-from = De
viewer-print-to = a
# Told while the pages are drawn for printing, before the system's dialog opens.
viewer-print-drawing = { $count ->
    [one] Dibujando una página para imprimir…
    [many] Dibujando { $count } de páginas para imprimir…
   *[other] Dibujando { $count } páginas para imprimir…
}
viewer-print-stop = Detener
viewer-print-failed = No se pudieron dibujar las páginas para imprimirlas

# The button in the bar: words selected are a new document in the Inbox; with none, a part of the page is marked with the pointer.
viewer-to-notebook = A la Bandeja de entrada
# The pages while a part of one is being marked.
viewer-mark-part = Marcar una parte de la página
# The menu at the button, where the file belongs to more than one reference.
viewer-to-notebook-which = ¿Qué referencia?

# An image split in two (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 4).
viewer-edit-split = Dividir
viewer-edit-split-line = Línea de división
viewer-edit-split-order = Orden de las páginas
viewer-edit-split-left-first = Primero la página izquierda
viewer-edit-split-right-first = Primero la página derecha
viewer-edit-cut-away = Quitar del pliegue
viewer-edit-cut-none = Nada
viewer-edit-cut-little = Un poco
viewer-edit-cut-more = Más
viewer-edit-keep-split = Conservar como dos archivos
# Where the image split is the picture of an element, which the two take the place of, each an element.
viewer-edit-keep-split-in-place = Conservar como dos imágenes
viewer-edit-split-kept = La imagen se dividió en dos archivos

# Straightening a crooked scan (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 7).
viewer-edit-straighten = Enderezar
viewer-edit-angle = { $degrees }°
viewer-edit-straighten-find = Buscar
viewer-edit-no-lines = No se encontraron líneas de texto

# One edit kept for all the pictures that stand under one element (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, later stage 8): said where the element is not named (pictures-keep-all-under names it).
viewer-edit-keep-all = Conservar para todas
