# The window of an element's document settings (ADR 0038): its template,
# the details that stand on its first page, its parts, its layout and
# reference style, its language, and the checklist.

about-sections = Partes de la ventana

## The parts of the window, as they stand down its left.

about-section-details = Datos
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
about-date-placeholder = Tal como se ha de imprimir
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
about-identifier-name-placeholder = ISSN, LCCN…
# Beside a plus: adds the identifier named.
about-identifier-add = identificador

## The language.

about-language = Idioma del texto

## The checklist: what the template requires, against what the tree holds.

about-checklist-clear = No hay nada que señalar.
about-requirement-words = Palabras del texto

# The last among the reference styles, which opens the search for more.
about-style-more = Más estilos…
about-words = { $count ->
    [one] { $count } palabra
    [many] { $count } de palabras
   *[other] { $count } palabras
}
# The words of the text, and the most the format allows.
about-words-of = { $limit ->
    [one] { $count } de { $limit } palabra
    [many] { $count } de { $limit } de palabras
   *[other] { $count } de { $limit } palabras
}
about-section-style = Estilo de citas
about-style-change = Cambiar este estilo de citas…
