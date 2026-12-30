# The editor of texts: the tools for writing, citations and notes.
# See locales/README.md.

## The marks and the kinds of paragraph, in the bar over a selection and in
## the tools over the text.

editor-writing = Escritura
editor-italic = Cursiva
editor-bold = Negrita
editor-small-capitals = Versalitas
editor-superscript = Superíndice
editor-subscript = Subíndice
editor-struck = Tachado
editor-quotation = Cita textual
editor-list = Lista
editor-text = Texto
editor-numbered-list = Lista numerada
editor-todo = Por hacer
editor-caption = Leyenda
editor-table-caption = Leyenda de tabla
editor-verse = Verso
editor-speaker = Hablante
editor-direction = Acotación

## The name of the kind at the left of paragraphs of one kind standing together (a
## run); its menu says what is said of them.
editor-run-select = Seleccionar estos párrafos
editor-run-to-text = Convertir en texto
editor-attribution = Atribución
editor-epigraph = Epígrafe
editor-headword = Lema
editor-gloss = Glosa
editor-code = Código
editor-break = Separación
editor-draft = Nota de borrador
editor-foreign = Palabras en otro idioma
editor-title-of-work = Título de obra
editor-term = Término
editor-mention = Mención
editor-caption-number = Número de la leyenda
editor-highlight = Resaltado
editor-underline = Subrayado
editor-code-words = Código en la línea
editor-scene = Encabezado de escena
editor-action = Acción
editor-character = Personaje
editor-dialogue = Diálogo
editor-parenthetical = Paréntesis
editor-transition = Transición
editor-comment = Comentario
editor-parallel = Dos textos en paralelo
# It was pasted in a cell of a table, or in one of two texts side by side. Of an image, a table or an equation it is said by name: figures-cannot-stand.
editor-copied-cannot-stand = Lo copiado no puede estar aquí
# The same of what was dragged there.
editor-dragged-cannot-stand = Lo arrastrado no puede estar aquí
editor-tab = Tabulación
editor-page-break = Salto de página
editor-column-break = Salto de columna
editor-paragraph-kind = Tipo de párrafo
# Said of the button that shows the kind of paragraph the cursor is in.
editor-paragraph-kind-now = Tipo de párrafo: { $kind }

## The menus of the kinds of paragraph and of words: those of the document, and under them those
## of the other document types, by type. And a kind of the writer's own, in its dialog.

# A submenu with the document types that have kinds which the document lacks, each with those.
editor-kinds-of-types = Otros tipos de documento
editor-kinds-mixed = Varios
editor-kinds-make = Crear un tipo…
editor-kinds-change-own = Cambiar un tipo propio…
# A submenu of the kinds: each opens everything that can be said of how that kind looks, on the pages.
editor-kinds-look = Aspecto
editor-words-make = Crear un tipo de palabras…
# What a kind of words is based on when it is based on no kind in particular.
editor-plain-words = Palabras corrientes
# The language of a passage, from a word to many paragraphs: it has no look of its own.
editor-language = Idioma
editor-language-of-text = El idioma del propio texto
editor-language-other = Otro idioma…
editor-language-other-title = El idioma del pasaje
editor-language-tag = Código de idioma
editor-language-no-tag = Eso no es un código de idioma: un código es, por ejemplo, «grc», «la» o «de-CH».
editor-language-unnamed = Un idioma para el que el sistema no tiene nombre: el código se conserva como está escrito.
editor-language-suggested = Idiomas que se citan a menudo
editor-own-kind-new = Un tipo propio
editor-own-kind-change = Cambiar el tipo
editor-own-kind-name = Nombre
editor-own-kind-name-taken = Ya hay un tipo con ese nombre.
editor-own-kind-based-on = Basado en
editor-own-kind-look = Aspecto
# Of a kind: the words that a paragraph which is given it gets at its start ("Theorem 3."); its key, Ctrl+Alt and a digit; whether it is printed, or a note to oneself; whether every space and sign of it stays as it is typed; and whether it stands in the menu Paragraph kind, and in the menu Words kind.
editor-kind-begins = Empieza con
    .also = rótulo, número, prefijo, correlativo
editor-kind-key = Tecla
    .also = atajo, teclado
editor-kind-printed = Se imprime
    .also = nota, borrador, oculto
editor-kind-as-written = Se conserva como está escrito
    .also = código, literal, espacios
editor-kind-menu = Menú Tipo de párrafo
editor-kind-words-menu = Menú Tipo de palabras
editor-own-kind-create = Crear
editor-own-kind-delete-title = ¿Eliminar el tipo «{ $name }»?
editor-own-kind-delete-message = { $count ->
    [0] Ningún texto es de este tipo.
    [one] Lo que es de él en un elemento se queda como está, y se compone como texto en los documentos.
    [many] Lo que es de él en { $count } de elementos se queda como está, y se compone como texto en los documentos.
   *[other] Lo que es de él en { $count } elementos se queda como está, y se compone como texto en los documentos.
}

## Citing, notes, and what is put into the text.

editor-note = Nota
editor-insert = Insertar
editor-insert-part = Parte
editor-spelling-checked = Ortografía · se comprueba al escribir
editor-spelling-unchecked = Ortografía · no se comprueba
editor-equation = Ecuación
editor-table = Tabla…
editor-table-file = Tabla de un archivo…
editor-formula = Fórmula
editor-pointer = Remisión…
editor-target = Destino de remisión
# Puts the next number of a numbering at the cursor: one of the places in the text that a numbering numbers.
editor-number = Número
# Turned on, each press in the text puts the next number there.
editor-place-numbers = Colocar números
# Where a number that was typed in the text is selected: finds all that are typed like it, and makes numbers of a numbering of them.
editor-numbers-like-this = Hacer números de todos los que son así…
# The window of that: which numbering they become numbers of, one that is there or a new one, and of a new one to which element it belongs.
editor-like-title = Hacer números de todos los que son así
editor-like-numbering = Numeración
editor-like-new = Nueva
editor-like-belongs = Pertenece a
editor-like-found = { $count ->
    [one] Uno encontrado
    [many] { $count } encontrados
   *[other] { $count } encontrados
}
# Ticks all that were found, or none of them.
editor-like-all = Todos
editor-like-none = Ninguno
# Beside a number that does not come after those before it, as a year among the numbers of verses.
editor-like-not-in-order = Fuera de orden
editor-like-make = { $count ->
    [one] Hacer un número
    [many] Hacer { $count } de números
   *[other] Hacer { $count } números
}
# Seen while Place numbers is on: the name of the numbering, and the number that the next press puts.
editor-placing = { $name }: { $number }
# What a picture that was pasted without a name of its own is called in the store of pictures.
editor-pasted-picture = imagen

## Choosing a work to cite.

editor-picker = Elegir una referencia
editor-picker-placeholder = Citar: autor, título, año
editor-picker-search = Buscar referencias
editor-picker-results = Referencias
editor-picker-in-project = En este documento
editor-picker-recent = Añadidas hace poco
editor-picker-empty = Aún no tiene referencias.
editor-picker-no-match = Ninguna de sus referencias contiene estas palabras.
editor-picker-type = Escriba para buscar en sus referencias.
editor-picker-new = Nueva referencia…
editor-picker-import = Importar…

## A citation, and each work in it.

editor-citation = Cita
editor-citation-add = Añadir una obra
editor-citation-add-purpose = Añadir una obra a la cita
editor-citation-in-text = Autor en el texto: Nagy (1979)
editor-citation-remove = Quitar la cita
# Copying the citation as the reference style of its document writes it.
editor-citation-copy = Copiar la cita
editor-citation-split = Dividir la cita
editor-citation-split-hint = Las palabras de antes y de después pasan a ser texto de la línea, y cada obra una cita propia, con su página y nada más
editor-citation-not-in-library = No tiene esta referencia.
editor-citation-edit-reference = Editar la referencia
editor-citation-before = Antes
editor-citation-after = Después
editor-citation-locator-kind = Localizador
editor-citation-suppress-author = Omitir el autor
editor-citation-remove-work = Quitar esta obra
# A reference was dropped where a citation cannot stand, and the cursor is in no such place either.
editor-citation-no-place = Una cita no puede estar ahí
# The document keeps a copy of every reference it cites; this one could not be read from the library.
editor-reference-not-kept = No se pudo guardar la referencia con el documento
# Stands in the text in place of a citation of a work that is in neither the library nor the document.
editor-citation-missing = [referencia no encontrada]
# Stands in the text in place of a citation of no work.
editor-citation-empty = (cita)

## The kinds of place in a work a citation can point to, as the menu of a
## citation names them.

editor-locator-page = Página
editor-locator-chapter = Capítulo
editor-locator-section = Sección
editor-locator-paragraph = Párrafo
editor-locator-line = Línea
editor-locator-verse = Verso
editor-locator-book = Libro
editor-locator-volume = Volumen
editor-locator-part = Parte
editor-locator-column = Columna
editor-locator-folio = Folio
editor-locator-figure = Figura
editor-locator-note = Nota
editor-locator-number = Número
editor-locator-sub-verbo = Sub voce

## A note, in the panel it is written in.

# The number is that of the note, or a letter for a note that stands in a place of its own.
editor-note-numbered = Nota { $number }
editor-note-place = Colocación
editor-note-place-format = Como el tipo de documento
editor-note-place-foot = A pie de página
editor-note-place-end = Al final del texto
editor-note-placeholder = El texto de la nota

## Stage 3 of the sides, the panes and the bars (agent "bars")
editor-words-kind = Tipo de palabras
editor-words-kind-now = Tipo de palabras: { $kind }
editor-marks = Marcas
# The button of the row of tools over a phone's keyboard that holds, as submenus, the menus the row has no room for: Words kind, Marks, Highlight colour, Insert.
editor-more = Más
editor-marks-shown = Marcas de formato
editor-breaks = Saltos y espacios
# The heading over the two choices of what the Enter key makes in a text: a break between paragraphs, or a break of the line within the paragraph.
editor-enter-key = Tecla Intro
editor-enter-paragraph = Salto de párrafo
editor-enter-line = Salto de línea
editor-image = Imagen
# A name or a number that follows what it says: a menu of those there are.
editor-field = Campo

## The words beside a line, in the margin across from the numbers

editor-annotation = Anotación
# In the right-click menu of the text.
editor-annotation-item = Anotación…
# Its field, named by the margin that it stands in.
editor-annotation-right = Margen derecho
editor-annotation-left = Margen izquierdo

## Where a line begins, and the step (stage 4 of the contributors and the lines)
# In the right-click menu of the text, with a check while the line the cursor is in does so.
editor-line-continues = Empieza donde terminó la línea anterior

# In the right-click menu of the text, in a point of a numbered list, with a check where the list is counted from 1 there.
editor-list-begin-again = Empezar de nuevo aquí

# Read aloud of what is seen in the margin where a numbering is started and stopped, with the formatting marks. { $name } is the name of the numbering.
editor-numbering-start = Inicio de { $name }
editor-numbering-stop = Fin de { $name }

## The ground of words, a highlight with a choice of colours (record 0116): a tool in the bar of a text, and under Marks. The name of it is editor-highlight, above. It goes into every document.

# In the menu of colours for a highlight: takes the highlight away.
editor-highlight-none = Ninguno
# The colours of that menu, those of marker pens, by their plain names.
editor-highlight-yellow = Amarillo
editor-highlight-green = Verde
editor-highlight-blue = Azul
editor-highlight-pink = Rosa
editor-highlight-orange = Naranja
editor-highlight-purple = Morado
editor-highlight-grey = Gris
# The last entry of that menu: opens the system's own window for choosing any colour.
editor-highlight-other = Más colores…
# The button in the bar of a text that opens that menu of colours.
editor-highlight-colour = Color del resaltado

## The menu of spelling in the row of writing tools (record 0170), and the dialog of the document's language.
editor-language-document-title = El idioma del documento
