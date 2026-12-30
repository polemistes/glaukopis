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
editor-verse = Verso
editor-speaker = Hablante
editor-direction = Acotación

## The name of the kind at the left of paragraphs of one kind standing together (a
## run); its menu says what is said of them.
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
editor-paragraph-kind = Tipo de párrafo
# Said of the button that shows the kind of paragraph the cursor is in.
editor-paragraph-kind-now = Tipo de párrafo: { $kind }

## The menus of the kinds of paragraph and of words: those of the document, and under them those
## of the other document types, by type. And a kind of the writer's own, in its dialog.
editor-kinds-make = Crear un tipo…
editor-kinds-change-own = Cambiar un tipo propio…
editor-words-make = Crear un tipo de palabras…
# What a kind of words is based on when it is based on no kind in particular.
editor-plain-words = Palabras corrientes
editor-own-kind-new = Un tipo propio
editor-own-kind-change = Cambiar el tipo
editor-own-kind-name = Nombre
editor-own-kind-name-taken = Ya hay un tipo con ese nombre.
editor-own-kind-based-on = Basado en
editor-own-kind-look = En qué se diferencia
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
editor-equation = Ecuación
editor-table = Tabla…
editor-table-file = Tabla de un archivo…
editor-formula = Fórmula
editor-pointer = Remisión…
# What a picture that was pasted without a name of its own is called in the store of pictures.
editor-pasted-picture = imagen

## Choosing a work to cite.

editor-picker = Elegir una referencia
editor-picker-placeholder = Citar: autor, título, año
editor-picker-search = Buscar referencias
editor-picker-results = Referencias
editor-picker-in-project = En este proyecto
editor-picker-recent = Añadidas hace poco
editor-picker-empty = Su biblioteca está vacía.
editor-picker-no-match = Nada en su biblioteca contiene estas palabras.
editor-picker-type = Escriba para buscar en su biblioteca.
editor-picker-new = Nueva referencia…
editor-picker-import = Importar…

## A citation, and each work in it.

editor-citation = Cita
editor-citation-add = Añadir una obra
editor-citation-add-purpose = Añadir una obra a la cita
editor-citation-in-text = Autor en el texto: Nagy (1979)
editor-citation-remove = Quitar la cita
editor-citation-split = Separar las palabras de la cita
editor-citation-split-hint = Las palabras de antes y de después pasan a ser texto de la línea, y cada obra una cita propia, con su página y nada más
editor-citation-not-in-library = Esta referencia no está en su biblioteca.
editor-citation-edit-reference = Editar la referencia
editor-citation-before = Antes
editor-citation-after = Después
editor-citation-locator-kind = Tipo de lugar
editor-citation-suppress-author = El autor se nombra en mi frase: dar solo el año
editor-citation-remove-work = Quitar esta obra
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
editor-note-place = Dónde va la nota
editor-note-place-foot = A pie de página
editor-note-place-end = Al final del texto
editor-note-placeholder = El texto de la nota

## Stage 3 of the sides, the panes and the bars (agent "bars")

## The words beside a line, in the margin across from the numbers

## Where a line begins, and the step (stage 4 of the contributors and the lines)

## The ground of words, a highlight with a choice of colours (record 0116): a tool in the bar of a text, and under Marks. The name of it is editor-highlight, above. It goes into every document.

## The menu of spelling in the row of writing tools (record 0170), and the dialog of the document's language.
