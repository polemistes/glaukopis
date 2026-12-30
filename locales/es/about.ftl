# Document properties: what an element's document says of itself, its
# details, its type (what you are writing, its template), its reference
# style, its language and the checklist of what is required of it.

about-window = Propiedades del documento
# The same window, of an element in the document: a chapter, an article.
about-window-element = Propiedades
# In the menu of a document.
about-menu = Propiedades del documento…
# In the menu of an element in it.
about-menu-element = Propiedades…
about-sections = Partes de la ventana

## The parts of the window, as they stand down its left.

about-section-details = Datos
# The numberings of the text: of its lines, its paragraphs and so on.
about-section-numbering = Numeración
about-section-language = Idioma
about-section-checklist = Lista de comprobación

## The details: what stands on the first page, and in the metadata of the files.

about-title = Título
about-title-placeholder = El nombre del elemento
about-subtitle = Subtítulo
about-name = Nombre
about-affiliation = Afiliación
about-email = Correo electrónico
about-orcid = ORCID
about-date = Fecha
about-keywords = Palabras clave
about-keywords-placeholder = Separadas por comas
about-keywords-count = { $count ->
    [one] { $count } palabra clave
    [many] { $count } de palabras clave
   *[other] { $count } palabras clave
}
# The keywords given, and the most the template allows.
about-keywords-of = { $count } de { $limit }
about-identifiers = Identificadores
about-identifier-isbn = ISBN
about-identifier-edition = Edición
about-identifier-publisher = Editorial
about-identifier-place = Lugar
about-identifier-doi = DOI
about-identifier-name = Nombre de otro identificador
about-identifier-name-placeholder = Nombre
# Beside a plus: adds the identifier named.
about-identifier-add = identificador

## The language.

about-language = Idioma del texto

## The checklist: what the template requires, against what the tree holds.

about-checklist-clear = No hay nada que señalar.
about-requirement-words = Recuento de palabras
about-requirement-anonymous = Para revisión: no se imprimen los colaboradores.

## The sides, the panes and the bars, stage 2: the typesetting pane, the document pane, Document properties.

# The tab of what the document is: what you are writing, its template.
about-section-type = Tipo de documento

## Under the type in use: where its requirements were found, by the name of the page, which opens it.

about-layout-source = Fuente: { $name }

## The contributors, stage 3: the persons of a document, each with a role.

about-contributors = Colaboradores
# Beside a plus, under the contributors: adds one.
about-add-contributor = Añadir un colaborador
about-contributor-role = Función del colaborador { $number }
about-role-author = Autor
about-role-editor = Editor
about-role-translator = Traductor
about-role-illustrator = Ilustrador
# Any other role, which is then written in a field under it.
about-role-other = Otro
# Grey in that field: what the contributor did, in the writer's own words.
about-role = Función
# The same field, told to those who cannot see it.
about-contributor-called = Función del colaborador { $number } con sus propias palabras
about-contributor-name = Nombre del colaborador { $number }
about-contributor-affiliation = Afiliación del colaborador { $number }
about-contributor-email = Correo electrónico del colaborador { $number }
about-contributor-orcid = ORCID del colaborador { $number }
# Under the contributors, a box: nothing made of the document names them.
about-anonymize = Anonimizar
# Where the document is anonymized: before the names of the elements in whose text a contributor is named, each to be pressed, and the header and the footer. Also a remark of the checklist.
about-names-in-text = Los nombres de los colaboradores están en el texto de:

## The tab Reference style, and what the document requires, in the tab Checklist.

# The last among the reference styles, which opens the search for more.
about-style-more = Más estilos…
about-words = { $count ->
    [one] { $count } palabra
    [many] { $count } de palabras
   *[other] { $count } palabras
}
# The words of the text, and the most the template allows.
about-words-of = { $limit ->
    [one] { $count } de { $limit } palabra
    [many] { $count } de { $limit } de palabras
   *[other] { $count } de { $limit } palabras
}
# Where the notes are counted in the limit.
about-words-of-with-notes = { $limit ->
    [one] { $count } de { $limit } palabra, notas incluidas
    [many] { $count } de { $limit } de palabras, notas incluidas
   *[other] { $count } de { $limit } palabras, notas incluidas
}
about-limit-words = Límite de palabras
# A tick under the word limit: the words of the notes are counted in it.
about-limit-with-notes = Notas incluidas
about-limit-abstract-words = Límite de palabras del resumen
about-limit-keywords = Límite de palabras clave
# What the limits count, and anything else that is asked for: a few lines of the writer's own.
about-requirement-note = Nota
about-section-style = Estilo de citas
about-style-change = Cambiar este estilo de citas…
# The choice of no style of the document's own: that of its document type, by its name.
about-style-of-type = El del tipo de documento: { $name }
