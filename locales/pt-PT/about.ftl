# Document properties: what an element's document says of itself, its
# details, its type (what you are writing, its template), its reference
# style, its language and the checklist of what is required of it.

about-window = Propriedades do documento
# The same window, of an element in the document: a chapter, an article.
about-window-element = Propriedades
# In the menu of a document.
about-menu = Propriedades do documento…
# In the menu of an element in it.
about-menu-element = Propriedades…
about-sections = Partes da janela

## The parts of the window, as they stand down its left.

about-section-details = Dados
# The numberings of the text: of its lines, its paragraphs and so on.
about-section-numbering = Numeração
about-section-language = Língua
about-section-checklist = Lista de verificação

## The details: what stands on the first page, and in the metadata of the files.

about-title = Título
about-title-placeholder = O nome do elemento
about-subtitle = Subtítulo
about-name = Nome
about-affiliation = Afiliação
about-email = E-mail
about-orcid = ORCID
about-date = Data
about-keywords = Palavras-chave
about-keywords-placeholder = Separadas por vírgulas
about-keywords-count = { $count ->
    [one] { $count } palavra-chave
    [many] { $count } palavras-chave
   *[other] { $count } palavras-chave
}
# The keywords given, and the most the template allows.
about-keywords-of = { $count } de { $limit }
about-identifiers = Identificadores
about-identifier-isbn = ISBN
about-identifier-edition = Edição
about-identifier-publisher = Editora
about-identifier-place = Lugar
about-identifier-doi = DOI
about-identifier-name = Nome de outro identificador
about-identifier-name-placeholder = Nome
# Beside a plus: adds the identifier named.
about-identifier-add = identificador

## The language.

about-language = Língua do texto

## The checklist: what the template requires, against what the tree holds.

about-checklist-clear = Nada a observar.
about-requirement-words = Número de palavras
about-requirement-anonymous = Para revisão por pares: os contribuidores não são impressos.

## The sides, the panes and the bars, stage 2: the typesetting pane, the document pane, Document properties.

# The tab of what the document is: what you are writing, its template.
about-section-type = Tipo de documento

## Under the type in use: where its requirements were found, by the name of the page, which opens it.

about-layout-source = Fonte: { $name }

## The contributors, stage 3: the persons of a document, each with a role.

about-contributors = Contribuidores
# Beside a plus, under the contributors: adds one.
about-add-contributor = Acrescentar um contribuidor
about-contributor-role = Papel do contribuidor { $number }
about-role-author = Autor
about-role-editor = Editor
about-role-translator = Tradutor
about-role-illustrator = Ilustrador
# Any other role, which is then written in a field under it.
about-role-other = Outro
# Grey in that field: what the contributor did, in the writer's own words.
about-role = Papel
# The same field, told to those who cannot see it.
about-contributor-called = Papel do contribuidor { $number } por palavras próprias
about-contributor-name = Nome do contribuidor { $number }
about-contributor-affiliation = Afiliação do contribuidor { $number }
about-contributor-email = E-mail do contribuidor { $number }
about-contributor-orcid = ORCID do contribuidor { $number }
# Under the contributors, a box: nothing made of the document names them.
about-anonymize = Anonimizar
# Where the document is anonymized: before the names of the elements in whose text a contributor is named, each to be pressed, and the header and the footer. Also a remark of the checklist.
about-names-in-text = Os nomes dos contribuidores estão no texto de:

## The tab Reference style, and what the document requires, in the tab Checklist.

# The last among the reference styles, which opens the search for more.
about-style-more = Mais estilos…
about-words = { $count ->
    [one] { $count } palavra
    [many] { $count } palavras
   *[other] { $count } palavras
}
# The words of the text, and the most the template allows.
about-words-of = { $limit ->
    [one] { $count } de { $limit } palavra
    [many] { $count } de { $limit } palavras
   *[other] { $count } de { $limit } palavras
}
# Where the notes are counted in the limit.
about-words-of-with-notes = { $limit ->
    [one] { $count } de { $limit } palavra, notas incluídas
    [many] { $count } de { $limit } palavras, notas incluídas
   *[other] { $count } de { $limit } palavras, notas incluídas
}
about-limit-words = Limite de palavras
# A tick under the word limit: the words of the notes are counted in it.
about-limit-with-notes = Notas incluídas
about-limit-abstract-words = Limite de palavras do resumo
about-limit-keywords = Limite de palavras-chave
# What the limits count, and anything else that is asked for: a few lines of the writer's own.
about-requirement-note = Nota
about-section-style = Estilo de citação
about-style-change = Alterar este estilo de citação…
# The choice of no style of the document's own: that of its document type, by its name.
about-style-of-type = Como no tipo de documento: { $name }
