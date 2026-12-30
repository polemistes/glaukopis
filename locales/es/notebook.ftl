# Snippets, which was the notebook: what is collected outside all documents, each thing a snippet (record 0101).

## What is said of it, and of what arrives

notebook-title = Fragmentos
# Said where what waits to be taken in could not be made documents.
notebook-unreadable = No se pudo leer lo que llegó
# Said under notebook-unreadable of a text written in the window Quick document, by an earlier version or a later one: no document is made of it, and it is tried again at the next start.
notebook-note-unreadable = Un documento rápido contiene algo que esta versión de Glaukopis no puede leer. Se conserva, y no se cambia nada en él.
# Said under notebook-unreadable where a later version of Glaukopis has written in Snippets, in a form of the texts this version does not know.
notebook-later = Los fragmentos los escribió una versión posterior de Glaukopis. Actualice Glaukopis para abrirlos.
notebook-redo = Rehacer
notebook-name = Nombre
notebook-write = Escriba, o pegue lo que ha encontrado
# What came from outside has arrived: from the plugin for Firefox, the window a thing is written in by itself, a cut of the screen, a phone.
notebook-arrived = Añadido a la Bandeja de entrada
notebook-arrived-from = Añadido a la Bandeja de entrada: { $title }
notebook-arrived-many = { $count ->
    [one] Un documento añadido a la Bandeja de entrada
    [many] { $count } de documentos añadidos a la Bandeja de entrada
   *[other] { $count } documentos añadidos a la Bandeja de entrada
}

## A snippet and its text

# A file a snippet holds, as it stands in the snippet: opened by two presses.
notebook-file-open-named = Abrir { $name }
notebook-file-not-here = El archivo no está en este dispositivo

# Files that could not be taken in as snippets, said in one message.
notebook-files-not-taken = Algunos archivos no se pudieron incorporar

# Words selected in a file read in Glaukopis, or a part of a page marked, could not be made a document in the Inbox.
notebook-from-file-not-added = No se pudo añadir a la Bandeja de entrada

## Sources

# Where a photograph was taken, in degrees.
notebook-source-north = { $degrees }° N
notebook-source-south = { $degrees }° S
notebook-source-east = { $degrees }° E
notebook-source-west = { $degrees }° O

notebook-source-reference = Referencia
notebook-source-url = Dirección
notebook-source-page-title = Título
notebook-source-place = Lugar
notebook-source-words = Fuente
notebook-source-file-name = Nombre
notebook-source-file-changed = Último cambio
# Of a photograph: when it was taken, and where.
notebook-source-file-taken = Tomada
notebook-source-file-where = Dónde
notebook-source-element-project = Documento
notebook-source-element = Elemento
notebook-source-copied = Copiado

# The lists under a snippet: where it came from (its sources), and what else is known of it, each a name and a value.
notebook-from = Fuentes
notebook-about = Datos
# Of a web page: the day it was read.
notebook-source-read = Leída
# The way a snippet came: one of notebook-way-….
notebook-about-way = Vía
# Of a snippet imported from another program: the program.
notebook-about-program = Programa
notebook-about-device = Dispositivo
notebook-about-writer = Reunido por
# Of a thing shared on a phone: the app it came from.
notebook-about-app = Aplicación
# Of a part of the screen cut: a window that showed in it, the one in front first, each a line.
notebook-about-window = Ventana
# The title of such a window, and the program it is a window of, in brackets.
notebook-about-window-of = { $title } ({ $program })
notebook-about-camera = Cámara
# Of an image: its width and height in pixels.
notebook-about-pixels = Tamaño
# Of a photograph: which way the camera was held.
notebook-about-turned = Girada
notebook-about-caption = Leyenda
notebook-way-written = Escrito aquí
notebook-way-pasted = Pegado
notebook-way-file = Un archivo
notebook-way-selection = Selección en Firefox
notebook-way-area = Parte de una página en Firefox
notebook-way-image = Imagen en Firefox
notebook-way-page = Página en Firefox
notebook-way-window = Documento rápido
notebook-way-shared = Compartido en un teléfono
notebook-way-camera = Cámara de un teléfono
notebook-way-screen = Captura de la pantalla
notebook-way-read = Leído en un archivo
notebook-way-import = Importado

## Folders and tags (the folders are the boxes of the code: record 0159)

## The words read in pictures, and what is made of them

# Words read in the images of snippets, kept for finding.
notebook-read-text = Leer el texto
notebook-reading = { $count ->
    [one] Leyendo { $name }…
    [many] Leyendo { $name } ({ $done } de { $count })…
   *[other] Leyendo { $name } ({ $done } de { $count })…
}
notebook-reading-stop = Detener
notebook-read-done = { $count ->
    [one] Se leyó el texto de la imagen
    [many] Se leyó el texto de { $count } de imágenes
   *[other] Se leyó el texto de { $count } imágenes
}
notebook-read-failed = No se pudo leer el texto de { $name }
# A book from a stack: the words read in images made text snippets, and a PDF made of a stack's images.
notebook-make-text = Convertir en texto
# The name of a text snippet made of the words read in an image, by the image's name.
notebook-text-of-image = { $name } (texto)
notebook-made-text-none = No se leyó ninguna palabra en estas imágenes
notebook-make-pdf = Hacer un PDF
notebook-making-pdf = { $count ->
    [one] Haciendo un PDF de { $name }…
    [many] Haciendo un PDF de { $name } ({ $done } de { $count })…
   *[other] Haciendo un PDF de { $name } ({ $done } de { $count })…
}
notebook-pdf-made = { $count ->
    [one] Se hizo un PDF de una página
    [many] Se hizo un PDF de { $count } de páginas
   *[other] Se hizo un PDF de { $count } páginas
}
notebook-pdf-without-words = No tiene palabras bajo sus páginas: Tesseract, que las lee, no está instalado.
notebook-pdf-failed-pages = { $count ->
    [one] No se pudieron leer las palabras de una página.
    [many] No se pudieron leer las palabras de { $count } de páginas.
   *[other] No se pudieron leer las palabras de { $count } páginas.
}
notebook-pdf-failed = No se pudo hacer un PDF de { $name }

# A copy of the image without what the file says of itself (where and when a
# photograph was taken, with what, and by whom), which the snippet then shows.
notebook-without-details = Quitar los metadatos
notebook-without-details-nothing = No hay metadatos que quitar
notebook-without-details-failed = No se pudieron quitar los metadatos

## Notes from other programs

# What is read there are the other programs' notes; what is made of them are documents (notebook-import-done).
notebook-import-title = Importar notas
notebook-import-folder = Una carpeta…
notebook-import-file = Un archivo…
notebook-import-programs = Una carpeta de Obsidian, Joplin, Notion, Bear, Google Keep u OneNote, o de Markdown y texto; un archivo de Evernote (.enex) o de OneNote (.one), o un archivo de Markdown.
notebook-import-choose-folder = Elegir una carpeta de notas
notebook-import-choose-file = Elegir un archivo de notas
notebook-import-filter = Notas
notebook-import-kind = { $kind ->
    [obsidian] Notas de Obsidian
    [joplin] Notas de Joplin
    [notion] Notas de Notion
    [bear] Notas de Bear
    [evernote] Notas de Evernote
    [keep] Notas de Google Keep
    [onenote] Notas de OneNote
   *[markdown] Archivos de Markdown y de texto
}
notebook-import-count = { $count ->
    [one] Una nota
    [many] { $count } de notas
   *[other] { $count } notas
}
notebook-import-files = { $count ->
    [0] sin imágenes ni archivos
    [one] una imagen o archivo
    [many] { $count } de imágenes y archivos
   *[other] { $count } imágenes y archivos
}
notebook-import-none = No se encontraron notas aquí.
notebook-import-to-know = Notas
notebook-import-unread = Esto no se pudo leer como notas.
notebook-import-do = Importar
notebook-import-reading = Leyendo { $done } de { $count }: { $name }
# While a document is made of each note that was read.
notebook-import-making = Creando los documentos…
notebook-import-stop = Detener
notebook-import-done = { $count ->
    [one] Un documento importado en { $folder }
    [many] { $count } de documentos importados en { $folder }
   *[other] { $count } documentos importados en { $folder }
}
notebook-import-nothing = No se encontró nada que importar
notebook-import-problems = { $count ->
    [one] Una cosa no se pudo leer: { $first }
    [many] { $count } de cosas no se pudieron leer: { $first }
   *[other] { $count } cosas no se pudieron leer: { $first }
}

## The files of what was taken in, put among the library's

notebook-pane-picture-not-moved = No se pudo poner { $name } entre los archivos

## The window in which a thing is written by itself, Quick document (record 0109): what is written goes to the Inbox as a document

# The title of the window.
notebook-note-window-title = Documento rápido
notebook-note-window-placeholder = Escribir un documento rápido
notebook-note-window-send = A la Bandeja de entrada
notebook-note-window-add-file = Añadir un archivo…
# A button in the row of the window: takes away everything written in it, so that it is empty. Undo brings it back.
notebook-note-window-clear = Vaciar
notebook-note-window-not-sent = No se pudo poner en la Bandeja de entrada
# Said in a window that stays when what was written in it is sent: the field is empty again.
notebook-note-window-sent = Enviado a la Bandeja de entrada

## Ways in

# Said when a file that is neither text nor image, which came into Snippets, was put among the files of the library instead (Files, beside Snippets). The button Show beside it opens Files at the file.
notebook-ways-in-put = { $count ->
    [one] Se puso en Archivos
    [many] Se pusieron { $count } de archivos en Archivos
   *[other] Se pusieron { $count } archivos en Archivos
}
# Said when a file that came into Snippets and is neither text nor image could not be put in Files.
notebook-ways-in-not-put = No se pudo poner { $name } en Archivos

## The plugin

# What a page of the web said of itself, in the list About under a snippet taken from it by the plugin for Firefox: who wrote it.
notebook-about-author = Autor
# When the page was published, as the page wrote it.
notebook-about-published = Publicada
# The name of the website.
notebook-about-site = Sitio web
notebook-about-language = Idioma
notebook-about-doi = DOI
# Of words selected in Firefox: the address that leads back to the very words on the page.
notebook-about-back = Dirección de las palabras
# Of an image taken from a page in Firefox: the image's own address.
notebook-about-image = Dirección de la imagen

## The pages of a PDF made a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of a PDF; a dialog follows.
notebook-pages-to-inbox = Páginas a la Bandeja de entrada…
notebook-pages-title = Páginas de «{ $name }» a la Bandeja de entrada
# Under the title of the dialog.
notebook-pages-beside = Se crea un documento, con un elemento para cada página.
notebook-pages-range = Páginas
notebook-pages-counting = Contando las páginas…
# The choice of every page of the PDF, with how many it has.
notebook-pages-all = { $count ->
    [one] Todas, una página
    [many] Todas, { $count } de páginas
   *[other] Las { $count } páginas
}
# Before the first page of a range, and before the last: from 4 to 9.
notebook-pages-from = De
notebook-pages-to = a
notebook-pages-resolution = Resolución (ppp)
# Under the resolution.
notebook-pages-scans = Las páginas escaneadas conservan su imagen original.
notebook-pages-go = Crear el documento
# In the line at the foot of the window, while the pictures are made.
notebook-pages-working = Haciendo imágenes de las páginas de «{ $name }»…
notebook-pages-progress = Haciendo imágenes de las páginas de «{ $name }», página { $done } de { $count }
# What a snippet made of a page is called where the PDF gives the page no number in print.
notebook-page-named = Página { $number }
# The message when the document is made.
notebook-pages-made = { $count ->
    [one] Se creó un documento de una página
    [many] Se creó un documento de { $count } de páginas
   *[other] Se creó un documento de { $count } páginas
}
notebook-pages-left-out = { $count ->
    [one] Una página no se pudo dibujar.
    [many] { $count } de páginas no se pudieron dibujar.
   *[other] { $count } páginas no se pudieron dibujar.
}
notebook-pages-failed = No se pudo crear un documento con las páginas de «{ $name }»

## The image of a snippet edited (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of an image snippet and above its image: opens the image in the editor of images.
notebook-edit-image = Editar
# The message when the edited image has taken the place of the snippet's image, with Undo.
notebook-image-edited = La imagen se editó

# An image snippet split in two (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 4).
notebook-image-split = La imagen se dividió en dos

# The images of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 5).
# In the menu of a stack and of image snippets selected.
notebook-split-pages = Dividir las páginas…
notebook-split-pages-title = Dividir las páginas de «{ $name }»
notebook-split-pages-title-selected = Dividir las páginas de las imágenes seleccionadas
# What the pages are of, where the images were selected and are in no one stack.
notebook-split-selected = las imágenes seleccionadas
# How many of the images are to be split: "312 of 320 to be split".
notebook-split-pages-to-split = { $split } de { $count } por dividir
# The button that goes to the next image whose fold was not sure.
notebook-split-pages-unsure = { $count ->
    [one] Una dudosa
    [many] { $count } dudosas
   *[other] { $count } dudosas
}
notebook-split-pages-not-sure = No está claro dónde está el pliegue
notebook-split-pages-alike = El mismo lugar para todas
notebook-split-pages-order = Orden de las páginas
notebook-split-pages-left-first = Primero la página izquierda
notebook-split-pages-right-first = Primero la página derecha
notebook-split-pages-cut-away = Quitar del pliegue
notebook-split-pages-cut-none = Nada
notebook-split-pages-cut-little = Un poco
notebook-split-pages-cut-more = Más
notebook-split-pages-go = Dividir
# The mark in the corner of an image: pressed, it is to be split.
notebook-split-pages-mark = Dividir esta imagen
notebook-split-pages-large = Mostrar en grande
notebook-split-pages-back = Volver a todas las imágenes
notebook-split-pages-previous = La imagen anterior
notebook-split-pages-next = La imagen siguiente
notebook-split-pages-images = Las imágenes
# The line at the foot of the window while the folds are looked for, and while the images are split.
notebook-split-looking = Buscando los pliegues en «{ $name }», imagen { $done } de { $count }
notebook-split-working = Dividiendo las páginas de «{ $name }», imagen { $done } de { $count }
notebook-split-failed = No se pudieron dividir las páginas de «{ $name }»
# What the new stack is called: the old one's name with (pages) after it; for images selected, no stack.
notebook-split-pages-stack-named = { $name } (páginas)
notebook-split-pages-stack = Páginas
notebook-split-left-whole = { $count ->
    [one] Una imagen no se pudo dividir, y está ahí entera.
    [many] { $count } de imágenes no se pudieron dividir, y están ahí enteras.
   *[other] { $count } imágenes no se pudieron dividir, y están ahí enteras.
}

# Straightening each page of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 7).
notebook-split-pages-straighten = Enderezar cada página

# One edit to all the images of a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, later stage 8).
# The line at the foot of the window while the images are edited.
notebook-edit-all-working = Editando las imágenes de «{ $name }», imagen { $done } de { $count }
notebook-edit-all-failed = No se pudieron editar las imágenes de «{ $name }»
notebook-edit-all-done = { $count ->
    [one] Se editó una imagen
    [many] Se editaron { $count } de imágenes
   *[other] Se editaron { $count } imágenes
}
notebook-edit-all-left = { $count ->
    [one] Una imagen no se pudo editar, y está como estaba.
    [many] { $count } de imágenes no se pudieron editar, y están como estaban.
   *[other] { $count } imágenes no se pudieron editar, y están como estaban.
}

## Snippets converted into the Inbox, asked at the first start of a version that has no Snippets (`notebook/converting.ts`)

notebook-converting-title = Fragmentos pasa a ser la Bandeja de entrada
# $count is how many snippets and stacks there are.
notebook-converting-message = { $count ->
    [one] Lo que viene de fuera es ahora un documento, en la carpeta Bandeja de entrada. Con lo único que hay en Fragmentos se crea allí un documento.
    [many] Lo que viene de fuera es ahora un documento, en la carpeta Bandeja de entrada. Con los { $count } de fragmentos y pilas que hay en Fragmentos se crean allí documentos: con un fragmento, un documento; con una pila, un documento con sus fragmentos como elementos.
   *[other] Lo que viene de fuera es ahora un documento, en la carpeta Bandeja de entrada. Con los { $count } fragmentos y pilas que hay en Fragmentos se crean allí documentos: con un fragmento, un documento; con una pila, un documento con sus fragmentos como elementos.
}
notebook-converting-not-kept = No se conservan sus etiquetas, los textos iniciales, las asociaciones entre fragmentos ni el lugar que ocupaban en el tablero. Sí se conservan todos los textos, imágenes y fuentes.
notebook-converting-looking = Leyendo Fragmentos
notebook-converting-waiting = Esperando a sus otros equipos, para que nada se convierta dos veces
notebook-converting-go-on = Convertir sin esperar
notebook-converting-going = Convirtiendo Fragmentos: { $done } de { $count }
# Said after the converting, over a list of the names of the snippets and stacks that could not be made documents.
notebook-converting-failed-title = { $count ->
    [one] Una cosa de Fragmentos no se pudo convertir
    [many] { $count } de cosas de Fragmentos no se pudieron convertir
   *[other] { $count } cosas de Fragmentos no se pudieron convertir
}
notebook-converting-failed-message = Fragmentos se queda en este equipo como estaba.
