# The view Pages: a document as it is printed, read beside its diagram and its
# text. Its bar, what there is to know of its pages, and what is said where they
# cannot be made.
# See locales/README.md.

# The third view of a document, after Diagram and Text: the document divided into pages.
pages-title = Páginas
# A page, as it is told to those who cannot see it.
pages-page = Página { $number }
# After the field with the number of the page in view: "12 of 340".
pages-of = de { $count }
# The field with the number of the page in view, in which another can be written.
pages-go-to = Ir a una página
pages-not-made = No se pudieron hacer las páginas

## How the pages are shown.

pages-zoom = Zoom
# The size of the pages against their size on paper.
pages-percent = { $percent } %
pages-larger = Ampliar
pages-smaller = Reducir
pages-fit-width = Ajustar al ancho
# As large as a page can be with all of it seen.
pages-whole = Página entera
# One page under another, against two beside each other as in an open book.
pages-one = Una página
pages-two = Dos páginas
# A switch over the pages: a thin line is shown round every box on them, also round one with nothing in it. On the screen alone; nothing of it is printed.
pages-borders = Mostrar los bordes de todos los marcos

## The pages in a window of their own, on a second screen say. It belongs to the
## window it was opened from, and shows the document that stands there.

# A button over the pages: they are shown in a window of their own, and no longer here.
pages-window = Abrir en una ventana nueva
# A button in that window: it closes, and the pages are again where they were taken out, in the window it belongs to.
pages-window-back = Volver a la ventana principal
# The title of that window, $name the name of the document.
pages-window-title = Páginas · { $name }
pages-window-failed = No se pudieron mostrar las páginas en una ventana propia

## What there is to know of the pages: a sign in the bar, with a list.

pages-trouble = { $count ->
    [one] { $count } observación
    [many] { $count } de observaciones
   *[other] { $count } observaciones
}
# The file of a picture is not there; its place on the page is left grey. Pressed, it goes to the page.
pages-picture-gone = Página { $page }: la imagen «{ $name }» no está
# The same, of a picture that has no name.
pages-picture-gone-nameless = Página { $page }: el archivo de una imagen no está
# A box on a page has more text than it has room for. The box is called by what it contains, or else by its name in the design of the page.
pages-too-much = Página { $page }: hay más de lo que cabe en «{ $box }»
# The same, of a box that has no name.
pages-too-much-nameless = Página { $page }: hay más de lo que cabe en un marco
# Before the pages are printed: from this page on the running text has no box on any page, and is not printed.
pages-no-box = Página { $page }: el texto no tiene marco a partir de aquí, y el resto no se imprime
# A font that the document is set in is neither on the computer nor in the document; $instead is the font the pages have in its place.
pages-font-gone = La fuente «{ $font }» no está: en su lugar se usa { $instead }
# A font lacks some of the letters in the text. $letters are those letters, with spaces between them, $others the fonts they are printed in.
pages-font-letters = «{ $font }» no tiene { $letters }: se componen en { $others }
# A button that opens a menu of fonts: all letters of the script, “Greek”, are to be set in the one that is chosen.
pages-font-for-script = Fuente para { $script }
# Who made the font has said in it that it must not be handed on. Its file is put in the document, as that of other fonts is, only where the writer says so: asked in a message, and at this line.
pages-font-restricted = Quien hizo «{ $font }» la ha marcado como no redistribuible. Si se guarda en este documento, su archivo llega a todos los que reciban el documento; puede que usted tenga permiso para ello.
# The same, where the writer said that the document is to keep it all the same.
pages-font-restricted-kept = Quien hizo «{ $font }» la ha marcado como no redistribuible: se guarda en este documento, como usted dijo
# The writer said that the file of a font is not to be put in the document. On a computer where the font is not installed, the pages are set in another.
pages-font-left-out = «{ $font }» no se guarda en este documento: donde no esté instalada, se usa otra
# The file of a font is larger than 50 MB; it is put in the document all the same, until the writer leaves it out. $size is in megabytes.
pages-font-large = «{ $font }» ocupa { $size } MB: guardada en este documento, lo agranda en la misma medida
# The document is shared through a server ($host) that takes no file larger than $most megabytes, and the file of the font is larger: the others the document is shared with do not get it.
pages-font-server = «{ $font }» ocupa { $size } MB, y { $host } no admite archivos de más de { $most } MB: los demás no la reciben
# Buttons: the file of the font is to be put in the document, or not.
pages-font-keep = Guardarla
pages-font-leave-out = Dejarla fuera
pages-works-gone = { $count ->
    [one] { $count } obra citada no se encontró, ni entre sus referencias ni en el documento.
    [many] { $count } de obras citadas no se encontraron, ni entre sus referencias ni en el documento.
   *[other] { $count } obras citadas no se encontraron, ni entre sus referencias ni en el documento.
}

## What is taken of a page by clicking it. The panel beside the pages has the way in
## to it, "Page 3 > Text box > Paragraph > Line", and its name, and under that what it
## is like: "Size 10.5 pt". One word each, or two.

# The margins at the sides of a page, where no two pages face each other; else they are the inner and the outer.
pages-margin-left = Margen izquierdo
pages-margin-right = Margen derecho
# The part of a page that the running text stands in.
pages-box-text = Marco de texto
pages-box-image = Marco de imagen
# One that waits for an element of the document.
pages-box-element = Marco de elemento
# One with nothing in it.
pages-box = Marco
# Two places in two texts that are to stand on the same page, or on two that face each other.
pages-tie = Vínculo
# Over the pages, after Tie is pressed for a word: the next word pressed in another text is tied to it.
pages-tie-press = Pulse una palabra de otro texto
# Gives up tying the word, after Tie was pressed.
pages-tie-give-up = No vincular
# In the panel of a tie: where its two words are to stand.
pages-tie-holds = Se mantiene
pages-tie-same = En la misma página
pages-tie-facing = En páginas enfrentadas
# Said of a tie whose two words do not stand where it says, in its panel and in the list of what was adjusted: the other text has no box on the pages where one word stands, or another tie asks for what cannot be at the same time.
pages-tie-unheld = No se mantiene
pages-tie-unheld-box = El otro texto no tiene marco en estas páginas.
pages-tie-unheld-ties = Otro vínculo pide algo que no puede darse a la vez.
# The two pages that a tie's words stand on, in its panel.
pages-pages-two = Páginas { $first } y { $second }
# What can be done with a line: the page ends after this line, and the text goes on on the next.
pages-page-ends = La página termina aquí
    .also = salto de página, página nueva, página siguiente
# The first row of the panel for a paragraph: which kind it is of, as the menu over the text has them.
pages-kind = Tipo
    .also = estilo, cita textual, verso, lista
pages-thing-paragraph = Párrafo
pages-thing-heading = Encabezado
pages-thing-note = Nota
pages-thing-picture = Imagen
pages-thing-formula = Ecuación
pages-thing-table = Tabla
# One of the fields of a table, with what is in it.
pages-cell = Celda
# How the number, the name, and the first paragraph after the name of every element of a level look, as the path calls them: $level is what the level is called, as Chapter.
pages-level-number = { $level }, número
pages-level-name = { $level }, nombre
pages-level-after = { $level }, primer párrafo
pages-level-text = { $level }, texto
# The style that every name is based on, taken under All names in the panel Levels.
pages-all-names = Todos los nombres
pages-level-entry = { $level }, entrada del índice
# A few words of the writer's that stand in the margin beside a line.
pages-thing-margin = Nota al margen
# What the program makes, as it is called on the path: a line of the table of contents, with a name and the number of its page;
pages-made-contents = Entrada del índice
# one of the list of figures, and of that of tables;
pages-made-figure = Figura de la lista
pages-made-table = Tabla de la lista
# a book or an article as it stands in the bibliography;
pages-made-work = Obra de la bibliografía
# and the lines of the title page, and what else is made of the details of the document.
pages-made-title = Título
pages-made-subtitle = Subtítulo
pages-made-authors = Autores
pages-made-affiliation = Afiliación
pages-made-roles = Editores y traductores
pages-made-date = Fecha
pages-made-half-title = Anteportada
pages-made-keywords = Palabras clave
# A line of a paragraph.
pages-line = Línea
pages-word = Palabra
# The space between two words.
pages-space = Espacio

# The family of the letters, before its name: "Font Libertinus Serif".
pages-font = Fuente
# How large the letters, a page, a box or an image is.
pages-size = Tamaño
pages-line-spacing = Interlineado
# Beside the size of a text that was made smaller to have room in its box: "Shrunk to 62 %".
pages-shrunk = Reducido al
# How an element is numbered, at its name: after it stands an example, as "1.1" or "Chapter I".
pages-number = Número
# It has no number.
pages-number-none = Ninguno
# Over the number of a name on the pages, which can be dragged off it to stand in a box by itself.
pages-number-off = Arrastre el número fuera del nombre
# What can be done with the number of an element that stands in a box by itself: it stands with its name again.
pages-back-to-name = Volver junto al nombre
    .also = número, juntos
# Of a page, a box, an image, a table, and of the space between two words.
pages-width = Ancho
# The spaces between the words of a line, against what is best: one of the three after it.
pages-spaces = Espacios
pages-tight = Estrechos
pages-normal = Normales
pages-open = Abiertos
# Before what a box has in it: "Contains Notes". An element stands there by its name.
pages-carries = Contiene
pages-carries-text = Texto
pages-carries-notes = Notas
# The name of the element whose pages these are, as at the top of its first page.
pages-carries-name = Nombre
pages-carries-number = Número de página
pages-carries-nothing = Nada

## What a box contains, chosen in its panel: "Contains [The aurora]", from a
## list of the elements of the document; whether its name is printed as a
## heading; the style of its text.

# Of a box, in the list of what it can contain: the text that is not in a box of its own, which then goes on in this one.
pages-contains-text = Texto principal
# In the same list, first in it: an element is made for the box, and one goes to it to write.
pages-contains-new-text = Texto nuevo
# The same with an image, which is asked for.
pages-contains-new-image = Imagen nueva…
pages-contains-find = Buscar un elemento
pages-contains-none-found = No hay tal elemento
# Beside the name of an element, the page where it has a box: "p. 4", in the list of documents and in that of a box. $page: the number as the page has it.
pages-contains-on = p. { $page }
# The same where it goes on through boxes on several pages.
pages-contains-from-to = pp. { $first }–{ $last }
# At a box with a text: whether the program adds pages like its own, with all that is on it, for as long as that has more to come: it does not, one after this page, or together with the page that faces it.
pages-add-pages = Añadir páginas
    .also = repetir, otra vez, cada, más páginas, página de texto
pages-add-pages-off = No
pages-add-pages-one = Esta página
pages-add-pages-two = Ambas páginas
# Where a page of the writer's own stands, or a box that one page alone has: with a place in the text, so that it moves on as more is written before it, or always as that page of the document.
pages-page-is = Página
    .also = seguir, fija, mover, quedarse, texto
pages-page-follows = Sigue al texto
pages-page-stays = Siempre esta página
# A switch, after the name of an element, as a chapter: the pages it stands on are its own, and not those of every element like it.
pages-own-pages = Páginas propias
    .also = apertura, primera, capítulo, sección
# The design of the first of them, by the name of the element.
pages-own-first = { $name }, primera página
# Among what is said of the whole document: the element that what is written in a new box goes in, chosen from a list.
pages-new-texts-in = Textos nuevos en
    .also = lugar, elementos, árbol, debajo, marcos
# In its place where none is chosen yet: it is asked the first time that something is made for a box.
pages-new-texts-unsaid = Sin elegir
# In the window that asks for it: an element that is made for them, whose name can be written over. The name that it has from the start is after that.
pages-new-texts-new = Elemento nuevo
pages-new-texts-name = Nombre del elemento nuevo
pages-loose-elements = Elementos sueltos
# To put a box in the middle of its page.
pages-centre = Centrar en la página
    .also = medio, horizontalmente, verticalmente, alinear
pages-centre-across = En horizontal
pages-centre-down = En vertical
# In a box on the pages that waits for something to be dragged into it, which is not printed.
pages-waits-image = Arrastre una imagen aquí
pages-waits-element = Arrastre un elemento aquí
pages-style-new = Nuevo estilo…
# Over the list of all styles: which kind of paragraph a paragraph is of where nothing else is said.
pages-ordinary = Párrafo corriente
    .also = predeterminado, normal, cuerpo
pages-style-new-name = Nombre del nuevo estilo
pages-style-of-type = Estilos del tipo de documento
# In the list of all styles of a document: the number or the sign before something ("Note, number", "List, bullet"), a paragraph that
# stands right after another ("Verse after Speaker"), and something so deep ("List, level 2"); and what words are set in.
pages-style-sign = { $style }, número
pages-style-bullet = { $style }, viñeta
pages-style-after = { $style } tras { $after }
pages-style-depth = { $style }, nivel { $depth }
pages-style-lead = Primeras palabras
pages-style-endnote = Nota final
pages-style-notes-title = Encabezado sobre las notas
pages-style-notes-name = Encabezado entre las notas
pages-style-running = Cabecera y pie
# The line that a box prints itself where its text goes on on another page, or comes from one: "Continued on page 5".
pages-style-continued = Continuación
pages-style-note-call = Número de nota en el texto
pages-style-todo-done = Por hacer, hecho
# How the numbers of numberings look, in a margin and above, and in the text.
pages-style-number-margin = Número en el margen
pages-style-number-text = Número en el texto
# The authors of an element as they stand in its entry in a contents.
pages-style-entry-authors = Autores en el índice

# $length: a number as the language writes it.
pages-mm = { $length } mm
pages-pt = { $length } pt
pages-mm-both = { $width } × { $height } mm

## Adjusting what is taken. After what is adjusted and how it is now stand two
## buttons, a minus and a plus with a word each, that ask for a little less or
## a little more: "Size 10.5 pt  - Smaller  + Larger".

# Of letters, of an image, and of the space between two words.
pages-smaller-it = Menor
pages-larger-it = Mayor
# Of the spaces between the words of a line, and of how far apart the lines are.
pages-tighter = Juntar
pages-looser = Separar

# A button with a pin: what is adjusted is kept as it is, whatever else is
# changed about it. Pressed, it says that it is so, and pressed again it is not.
pages-fix = Fijar
pages-fixed = Fijado
# A small button with an arrow back: takes away what was said here by hand, so
# that it is again as the document has it.
pages-let-go = Restablecer

## A button at words that lead somewhere, as "Figure 2" or a line of the
## contents. Where they lead to an address of the web, the button says that.

pages-go-to-page = Ir a la página { $number }
# The same, where it is on the page one is at.
pages-go-there = Ir allí

## What is taken of a page, dragged: a box to another place or size, a picture
## out of its text to a place of its own, and how near text may come.

# Beside a box while it is dragged to another place: how far its left side is
# from the left margin, and its top from the top margin. $across and $down are
# lengths, as "12 mm".
pages-moving-place = { $across } desde la izquierda, { $down } desde arriba
# Where an image, a table or an equation of a text stands: in line, where it was written, or on the page at the top of the text, at the bottom, or wherever it was let go.
pages-position = Posición
    .also = mover, lugar, ancla, fija, pie
pages-position-line = En la línea
pages-position-top = Arriba
pages-position-foot = Abajo
pages-position-free = Libre
# Of one that is not in line, on which page it is: "On the page of [Text before]", the page that has the text before it, or the first of the text after it.
pages-page-of = En la página de
pages-text-before = El texto anterior
pages-text-after = El texto siguiente
# The text goes round it; where it has a shape of its own, round that or round a square.
pages-text-round = Alrededor
# Of a box: the text of another box is printed over it, or it hides that text.
pages-text-over = Se imprime encima
pages-text-under = Queda oculto debajo

## Where an adjustment holds: a menu after a line, shown by the name of what is chosen.

# At this paragraph, line, word, space, image, table or column and no other.
pages-only-here = Solo aquí
pages-only-this-page = Esta página
# Of a box: on this page and on all like it that come after.
pages-from-here-on = De aquí en adelante
# In an element and all that stands in it, $name: In “The tides”.
pages-in = En «{ $name }»
# All of the same kind in the document. $style is what the kind is called in the lists of kinds: Every Byline.
pages-every = Cada { $style }
# The same of the kind that is called Text: all others have what they say nothing of from it.
pages-every-text = Todo el texto
# The same of a kind that is called as several already: All Foreign words.
pages-every-several = Todo «{ $style }»
# The same of words that are given a mark, by the name of that: All words in Italic.
pages-every-word = Todas las palabras en { $style }
# The names of all elements of a level, their numbers, and their entries in the contents: Every Chapter heading.
pages-every-heading = El encabezado de cada { $level }
pages-every-number = El número de cada { $level }
pages-every-entry = La entrada del índice de cada { $level }
# The same where the document has no levels: of every name, or of every one that is so deep, 1 being the first.
pages-every-any-heading = Cada encabezado
pages-every-any-heading-depth = Cada encabezado de nivel { $depth }
pages-every-heading-number = El número de cada encabezado
pages-every-heading-number-depth = El número de cada encabezado de nivel { $depth }
# Of a paragraph: all of its kind that stand right after such as it stands after; $style is what those are called: After Quotation.
pages-after = Tras { $style }
# The same after the heading of an element: of a level, After Chapter heading, or of any.
pages-after-heading = Tras el encabezado de { $level }
pages-after-any-heading = Tras un encabezado
# Of an image, a table and a formula: all of them in the document.
pages-all-images = Todas las imágenes
pages-all-tables = Todas las tablas
pages-all-formulas = Todas las ecuaciones
pages-all-pages = Todas las páginas
# Where the document has pages of several designs: all of the same design as this one, by what that is called; and where it has no name.
pages-every-page-of = Cada página de «{ $design }»
pages-every-page = Cada página como esta
# Of a cell of a table: for its row, or its column.
pages-row-of-it = La fila
pages-column-of-it = La columna
# What is said of the document itself.
pages-whole-document = Todo el documento
# The button of the menu, told to those who cannot see it; $place is one of those above.
pages-holds = Se aplica a: { $place }

## Another document type is chosen, and what was adjusted for the whole
## document goes. The writer is asked first, and told what it was.

pages-type-title = ¿Elegir { $name }?
# Before a list of what was adjusted, a line for each thing, as in pages-changed.
pages-type-goes = Lo que ha ajustado para todo el documento se va con el tipo de documento que deja:
# In that list, a line for each choice of the writer's own in the document (Page size, with A5 and A4).
pages-type-goes-choice = La opción { $name }
# After the list. Undo is Ctrl+Z.
pages-type-stays = Lo que ha ajustado en un elemento o en un lugar se queda.
# Before a list, a line for each element, of what does nothing once another type is chosen: it was adjusted of something that only the old type has.
pages-type-idle = Lo que ha ajustado en estos elementos se queda con ellos, pero no tiene efecto en el tipo de documento que elige:
# An element and what was adjusted in it: "The tides: Heading: Size".
pages-type-idle-in = { $name }: { $what }
# What an element is set as, which the other type has not. $part: what it is called, Interlude.
pages-type-idle-set-as = compuesto como { $part }
pages-type-rest-stays = El resto de lo que ha ajustado en un elemento o en un lugar se queda.
pages-type-choose = Elegir
# Over a list of what the writer has changed or added among what the type that is left brought, each with a tick.
pages-type-keep = Conservar
# A thing and what was adjusted of it, $what a list: "Paragraph: Size, Line spacing".
pages-changed = { $of }: { $what }
# Last in such a list.
pages-changed-others = Otros cambios

## Add, at the end of the bar of the pages: a menu of what can be drawn on a page.

pages-add = Añadir
pages-add-box = Marco de texto
pages-add-picture = Imagen
# A line drawn on a page, whichever way.
pages-add-line = Línea
# A box with a ground, square at first, which can be made round or cut to another shape.
pages-add-shape = Forma
# A shape or a curved line of the writer's own, drawn point by point.
pages-add-freeform = Forma libre
# A box that waits for an image, or for an element, to be dragged into it; it prints nothing until then.
pages-add-image-frame = Marco de imagen
pages-add-element-frame = Marco de elemento
# The last entry of that menu: a page. Where it can be put in more places than one, these stand under it.
pages-add-page = Página
# The title of the dialog in which the picture to be drawn on a page is chosen.
pages-add-picture-choose = Elegir una imagen

# A picture was drawn on a page that has no text of the document on it to put it into.

## The boxes that a text runs through.

# Of the boxes that the text of an element runs through, the one that is chosen: "Box 2 of 3".
pages-box-of = Marco { $number } de { $count }
# On the button beside that: the boxes are pressed in the order the text is to run through them.
pages-order = Orden
# Beside "Box 2 of 3": takes the box before it in the order the text runs, or the one after.
pages-box-previous = Anterior
pages-box-next = Siguiente
# A switch: a line is shown over the pages from each of these boxes to the next.
pages-between = Línea entre los marcos
# Over the pages, after Go on in another box is pressed: the box is waited for.
pages-go-on-press = Pulse un marco, o dibuje uno nuevo
# Over the pages, while the colour is waited for that is to be transparent in an image.
pages-pick-press = Pulse un color de la imagen

## On which of its pages a box is that comes on many.

# Switches: no page before this one has the box; and no page after it.
pages-begins-here = Empieza aquí
    .also = primera, inicio, desde esta página
pages-ends-here = Termina aquí
    .also = última, fin, hasta esta página
# How each is told of among what was adjusted on a page by hand. The box is not on that page and those after it, or not on that page alone.
pages-told-stops-here = De aquí en adelante, no
pages-told-out-here = En esta página, no
# Of a box that was taken out of a page, in the list of what lies on it: has it there again.
pages-put-back = Devolver
# Where an adjustment of a box holds: in every box that contains the element $name.
pages-all-boxes-of = Todos los marcos de «{ $name }»
# While the order of the boxes is said anew: what to do, pressing them one after another.
pages-order-press = Pulse los marcos en orden
# Takes away the order said by hand: the text runs through the pages in their order, and on a page through its boxes as they stand.
pages-order-pages = Orden de las páginas

## Two texts kept in step all through: chosen in the panel of a box of either, by three ways, each of which says first what it found.

# Before what the text of a box is in step with: "In step with [The speech]", or None; and over the list of the texts it can be in step with.
pages-in-step = A la par de
    .also = paralelo, lado a lado, textos enfrentados
# The same, where its text is in step with another: $name is that one. Also how this is told of a page among what was adjusted.
pages-in-step-with = A la par de { $name }
# Over the ways two texts are kept in step: "The speech and The translation".
pages-in-step-pair = { $one } y { $other }
# Leads back from the ways of two texts to the list of the texts.
pages-in-step-back = Otros textos
# There is no other text in the document that this one can be kept in step with.
pages-in-step-none = Ningún otro texto tiene un marco.
# The first way: the two texts stand on the same pages where they have the same number at a place in the text.
pages-in-step-numbers = Donde ambos tienen el mismo número
# The second way: the first paragraph of one with the first of the other, and so on.
pages-in-step-paragraphs = Párrafo por párrafo
# The third way: between the ties there are, each text comes as great a part of its way as the other.
pages-in-step-evenly = Por igual entre los vínculos
# What the first way found: how many numbers both texts have.
pages-in-step-found-numbers = { $count ->
    [0] Ningún número en ambos
    [one] Un número en ambos
    [many] { $count } de números en ambos
   *[other] { $count } números en ambos
  }
# What the second way found: how many paragraphs the text of the box has, and how many the other: "73 paragraphs and 39".
pages-in-step-found-paragraphs = { $one ->
    [one] Un párrafo
    [many] { $one } de párrafos
   *[other] { $one } párrafos
  } y { $other }
# What the third way found: how many ties were made by hand between the two texts.
pages-in-step-found-by-hand = { $count ->
    [0] Ningún vínculo hecho a mano
    [one] Un vínculo hecho a mano
    [many] { $count } de vínculos hechos a mano
   *[other] { $count } vínculos hechos a mano
  }
# The ways in a few words, where it is told how two texts are in step: "same numbers, paragraph by paragraph".
pages-in-step-short-numbers = mismos números
pages-in-step-short-paragraphs = párrafo por párrafo
pages-in-step-short-evenly = por igual entre los vínculos
# Told of a page among what was adjusted: the text whose box comes first there, and the ways it is in step by.
pages-in-step-told = { $name }: { $ways }

## All pages of a document, small, chosen where the zoom is chosen: found, added, taken away and moved.

# In the menu of the zoom, and on its button while they are shown.
pages-all = Todas las páginas
# The field over the list of the pages: what is written is the number of a page, or words of the text it is on.
pages-all-find = Página o texto
# Where words were found, the one gone to among them: "2 of 9".
pages-all-found = { $at } de { $count }
pages-all-not-found = No se encontró
# Over the pages of the document that were laid out by hand, one by one.
pages-all-laid = Dispuestas a mano
# Over the pages after those laid by hand, on which what has no box yet stands as ordinary text.
pages-all-rest = Aún sin colocar
# Beside "Laid by hand": which pages they are.
pages-all-page = página { $page }
pages-all-from-to = páginas { $first } a { $last }
# Over the pages: all of them, only those on which something was adjusted by hand, or those with something to look at, as what no longer fits.
pages-all-all = Todas
pages-all-adjusted = Ajustadas a mano
pages-all-look = Por revisar
pages-all-none-adjusted = Ninguna página se ajustó a mano.
pages-all-none-look = No hay nada que revisar.
# The three dots at a page, which open its menu.
pages-all-menu = Más
# The page is shown with what is said of its design, and other designs for it.
pages-all-design = Diseño…

## The design of a page that is taken, in its panel: pressed, the designs of the document are shown as small pages to choose among.

# What a page is made by: its boxes, their places and how they look.
pages-design = Diseño
# A page whose design is its own alone, laid by hand, and not one of those the document has.
pages-design-own = Personalizado
# The last of the small pages: a design of the document made of the page as it is.
pages-design-new = Nuevo diseño
# The small pages, told to those who cannot see them.
pages-design-all = Diseños
# Where the design chosen holds, told to those who cannot see it.
pages-design-holds = Se aplica a
# Where the design chosen holds: for the first page of every element of a level or an other part, $division by what the document calls it, "chapter".
pages-design-first-of-every = La primera página de cada { $division }
# Over the field in which the writer names a design made of the page.
pages-design-of-page = Nombre del diseño
pages-design-make = Crear el diseño
# In a box on a page that waits to be told what it contains; pressed, it is chosen.
pages-design-choose-element = Elegir un elemento

## What is told of a page: what was adjusted on it by hand, a box that is full, and what no longer fits.

# What an adjustment was made at, where it was said of a whole page.
pages-told-page = Página
# An adjustment in the list of those of a page: what it was made at, and the words that stand there. "Line: “likely that he may fall in love…”"
pages-told-of = { $what }: «{ $words }»
# Of a box in the list: it was drawn on this page by hand.
pages-told-drawn = Dibujado en esta página
# Of a picture placed on a page by hand, in the list of what was adjusted on it.
pages-told-placed = Colocada en esta página
# What was said of an adjustment: a setting was asked to be more, or less, than the design has it.
pages-told-more = { $setting }: más
pages-told-less = { $setting }: menos
# What was said of a space: its width was fixed. $value is a length, "1.9 pt".
pages-told-fixed = Fijado en { $value }
# What was said of an adjustment: a setting and what it was set to.
pages-told-set = { $setting }: { $value }
# The heading of the list of what was adjusted by hand on a page, or in the whole document.
pages-told-adjusted = Ajustado a mano
# The heading of those adjustments of the elements on a page that do nothing now, as the line or the paragraph they were asked of has other words, or the line another width.
pages-told-asleep = Ahora sin uso
# Why one does nothing now.
pages-told-asleep-words = Las palabras han cambiado desde entonces.
pages-told-asleep-font = La fuente ha cambiado desde entonces.
pages-told-asleep-size = El tamaño de la fuente ha cambiado desde entonces.
pages-told-asleep-width = La línea tiene ahora otro ancho.
# Under the list of a page: how many adjustments by hand act on the pages of the whole document, and on how many pages. Pressed, they are all listed, by page.
pages-told-whole = Todo el documento: { $count } en { $pages ->
    [one] una página
    [many] { $pages } de páginas
   *[other] { $pages } páginas
}
# Back from the whole document to the list of the page that is taken.
pages-told-this-page = Esta página
# Beside a box that has more to carry than it has room for. $name is the element it contains.
pages-told-full-lines = Este marco está lleno. { $count ->
    [one] Sobra una línea de «{ $name }», que no se imprime.
    [many] Sobran { $count } de líneas de «{ $name }», que no se imprimen.
   *[other] Sobran { $count } líneas de «{ $name }», que no se imprimen.
}
pages-told-full-lines-plain = Este marco está lleno. { $count ->
    [one] Sobra una línea, que no se imprime.
    [many] Sobran { $count } de líneas, que no se imprimen.
   *[other] Sobran { $count } líneas, que no se imprimen.
}
pages-told-full-others = Este marco está lleno: { $count ->
    [one] una imagen o una tabla no cabe en él y no se imprime.
    [many] { $count } de imágenes o tablas no caben en él y no se imprimen.
   *[other] { $count } imágenes o tablas no caben en él y no se imprimen.
}
pages-told-full-wide = Este marco está lleno: una de sus palabras es más ancha que su línea.
pages-told-full = Este marco está lleno.
# Beside where the running text would go on, where no page from here has a box for it.
pages-told-no-box = El texto no tiene marco a partir de aquí. El resto no se imprime.
# Of the box that is chosen, how much of its text has no room and is not printed.
pages-left-over = { $count ->
    [one] Sobra 1 línea
    [many] Sobran { $count } de líneas
   *[other] Sobran { $count } líneas
}
pages-left-over-others = { $count ->
    [one] Sobra 1 imagen o tabla
    [many] Sobran { $count } de imágenes o tablas
   *[other] Sobran { $count } imágenes o tablas
}
# The ways to mend a box that is full, where what is in it cannot go on in another.
pages-told-larger = Agrandar el marco
pages-told-smaller-text = Reducir el texto
# Leaves what is told as it is: the words go, and the mark stays.
pages-told-leave = Descartar
# Beside a heading that something adjusted by hand has left alone at the foot of a page.
pages-told-heading = El encabezado «{ $name }» queda ahora solo, con su texto en la página siguiente.
# The same, of a paragraph that is to stand with the next and is no heading.
pages-told-with-next = Esto debe ir con lo que le sigue, y ahora queda solo: lo que le sigue está en la página siguiente.
pages-told-foot = Quedan demasiado pocas líneas de este párrafo al pie de la página, y el resto en la siguiente.
pages-told-head = Quedan demasiado pocas líneas de este párrafo al principio de la página, y el resto en la anterior.
pages-told-divided = Este párrafo debe quedar entero, y ahora está dividido entre dos páginas.
pages-told-later = Una imagen o una tabla escrita aquí no cabía, y está en una página posterior.
# Of a page that ends before what begins a new page, with fewer lines than may stand alone there.
pages-told-end = Quedan demasiado pocas líneas solas en esta página, la última antes de una página nueva.
# Of something of the running text that has no room on any page and stands past its foot all the same; $what: table, picture, formula or text.
pages-told-past = { $what ->
    [table] Esta tabla
    [picture] Esta imagen
    [formula] Esta ecuación
   *[text] Este texto
} no cabe en ninguna página, y sobrepasa el pie de la página.
# Of a table turned on its side whose head and first row are higher than the page is wide.
pages-told-past-turned = El encabezado y la primera fila de esta tabla, girada, son más altos que el ancho de la página, y sobrepasan su lado.
# Of an equation that is wider than the box it stands in, and is not to be made smaller.
pages-told-past-wide = Esta ecuación es más ancha que su marco, y sobrepasa su lado.
# Of the text of one part that an image of another part, on the page that faces it, reaches over the fold; $page is that of the image.
pages-told-covered = La imagen de la página { $page } pasa por encima del pliegue y cubre este texto.
# The ways to mend what no longer fits.
pages-told-heading-too = Mover también el encabezado
pages-told-line-too = Mover también la línea
pages-told-all-next = Moverlo todo a la página siguiente
pages-told-picture-lower = Hacer la imagen más baja
pages-told-picture-smaller = Reducir la imagen

## Keep the pages, a switch at the end of the bar of the pages: where each page
## begins is kept as it is, and what is changed later is made up for nearby, by
## setting a paragraph a line shorter or longer where that does not make it look
## worse. Where it cannot, the pages after it move. While the pages are kept, a
## list beside them says what was done.

pages-keep = Conservar los saltos de página
# The title of that list.
pages-kept-since = Desde que se conservan las páginas
# The words of a paragraph on a page were set a little closer together, so that it has one line less and the page ends where it did.
pages-kept-closer = Página { $page }: un párrafo compuesto muy ligeramente más junto, una línea menos
# The same, a little further apart, so that it has one line more.
pages-kept-wider = Página { $page }: un párrafo compuesto muy ligeramente más abierto, una línea más
# The same two, done so that a line or two at the end of a chapter, or of what else ends before a new page, are not left alone at the top of the next page.
pages-kept-closer-end = Página { $page }: un párrafo compuesto muy ligeramente más junto, una línea menos, para que ninguna última página tenga demasiado pocas líneas
pages-kept-wider-end = Página { $page }: un párrafo compuesto muy ligeramente más abierto, una línea más, para que ninguna última página tenga demasiado pocas líneas
# The same two, done so that the text of two pages that face each other ends at one height.
pages-kept-closer-even = Página { $page }: un párrafo compuesto muy ligeramente más junto, una línea menos, para que las páginas enfrentadas terminen a la misma altura
pages-kept-wider-even = Página { $page }: un párrafo compuesto muy ligeramente más abierto, una línea más, para que las páginas enfrentadas terminen a la misma altura
# The pages could not be held where they were: they now begin elsewhere in the text.
pages-kept-moved = Las páginas { $first } a { $last } se han movido
pages-kept-moved-one = La página { $page } se ha movido
pages-kept-still = No se ha movido ninguna página

## The numbers of pages, said at the number of a page and from an element (sketches 32 and 32a).
pages-numbers = Números de página
# In the menu of an element.
pages-numbers-of = Números de página…
# Over what is said from an element.
pages-numbers-from-element = Números de página desde «{ $name }»
pages-numbers-shown = Se muestra
pages-numbers-counted = Se cuenta
# The number of the page that is taken.
pages-numbers-this-page = Esta página es la
# Of an element.
pages-numbers-first-page = Su primera página es la
# The number that the first page has, among what goes with a document type.
pages-numbers-first = Primer número
# How the numbers are written: 1, 2, 3 or i, ii, iii, or an example of one's own.
pages-numbers-written = Formato
pages-numbers-own = Uno propio…
pages-numbers-holds = Se aplica a
pages-numbers-hold-page = Esta página
pages-numbers-hold-on = De aquí en adelante
pages-numbers-hold-in = En «{ $name }»
# Every element of a level or an other part, by what the writer calls it.
pages-numbers-hold-every = Cada { $part }
pages-numbers-hold-levels = Desde donde empiezan los niveles
pages-numbers-hold-all = Todas las páginas
pages-numbers-in-document = En este documento
# A place in the list of what is said: a page by its number.
pages-numbers-page = Página { $page }
pages-numbers-not-shown = no se muestra
pages-numbers-not-counted = no se cuenta
pages-numbers-from = desde { $from }
# The numbers that a place gives, and from which: “1, 2, 3, from 1”.
pages-numbers-shows-from = { $shows }, desde { $from }
