# Document properties: what an element's document says of itself, its
# details, its type (what you are writing, its template), its reference
# style, its language and the checklist of what is required of it.

about-window = Proprietà del documento
# The same window, of an element in the document: a chapter, an article.
about-window-element = Proprietà
# In the menu of a document.
about-menu = Proprietà del documento…
# In the menu of an element in it.
about-menu-element = Proprietà…
about-sections = Parti della finestra

## The parts of the window, as they stand down its left.

about-section-details = Dettagli
# The numberings of the text: of its lines, its paragraphs and so on.
about-section-numbering = Numerazione
about-section-language = Lingua
about-section-checklist = Lista di controllo

## The details: what stands on the first page, and in the metadata of the files.

about-title = Titolo
about-title-placeholder = Il nome dell'elemento
about-subtitle = Sottotitolo
about-name = Nome
about-affiliation = Affiliazione
about-email = E-mail
about-orcid = ORCID
about-date = Data
about-keywords = Parole chiave
about-keywords-placeholder = Separate da virgole
about-keywords-count = { $count ->
    [one] { $count } parola chiave
    [many] { $count } parole chiave
   *[other] { $count } parole chiave
}
# The keywords given, and the most the template allows.
about-keywords-of = { $count } di { $limit }
about-identifiers = Identificativi
about-identifier-isbn = ISBN
about-identifier-edition = Edizione
about-identifier-publisher = Editore
about-identifier-place = Luogo
about-identifier-doi = DOI
about-identifier-name = Nome di un altro identificativo
about-identifier-name-placeholder = Nome
# Beside a plus: adds the identifier named.
about-identifier-add = identificativo

## The language.

about-language = Lingua del testo

## The checklist: what the template requires, against what the tree holds.

about-checklist-clear = Nulla da segnalare.
about-requirement-words = Numero di parole
about-requirement-anonymous = Per la revisione: i contributori non sono stampati.

## The sides, the panes and the bars, stage 2: the typesetting pane, the document pane, Document properties.

# The tab of what the document is: what you are writing, its template.
about-section-type = Tipo di documento

## Under the type in use: where its requirements were found, by the name of the page, which opens it.

about-layout-source = Fonte: { $name }

## The contributors, stage 3: the persons of a document, each with a role.

about-contributors = Contributori
# Beside a plus, under the contributors: adds one.
about-add-contributor = Aggiungi un contributore
about-contributor-role = Ruolo del contributore { $number }
about-role-author = Autore
about-role-editor = Curatore
about-role-translator = Traduttore
about-role-illustrator = Illustratore
# Any other role, which is then written in a field under it.
about-role-other = Altro
# Grey in that field: what the contributor did, in the writer's own words.
about-role = Ruolo
# The same field, told to those who cannot see it.
about-contributor-called = Ruolo del contributore { $number }, a parole tue
about-contributor-name = Nome del contributore { $number }
about-contributor-affiliation = Affiliazione del contributore { $number }
about-contributor-email = E-mail del contributore { $number }
about-contributor-orcid = ORCID del contributore { $number }
# Under the contributors, a box: nothing made of the document names them.
about-anonymize = Rendi anonimo
# Where the document is anonymized: before the names of the elements in whose text a contributor is named, each to be pressed, and the header and the footer. Also a remark of the checklist.
about-names-in-text = I nomi dei contributori compaiono nel testo di:

## The tab Reference style, and what the document requires, in the tab Checklist.

# The last among the reference styles, which opens the search for more.
about-style-more = Altri stili…
about-words = { $count ->
    [one] { $count } parola
    [many] { $count } parole
   *[other] { $count } parole
}
# The words of the text, and the most the template allows.
about-words-of = { $limit ->
    [one] { $count } di { $limit } parola
    [many] { $count } di { $limit } parole
   *[other] { $count } di { $limit } parole
}
# Where the notes are counted in the limit.
about-words-of-with-notes = { $limit ->
    [one] { $count } di { $limit } parola, note comprese
    [many] { $count } di { $limit } parole, note comprese
   *[other] { $count } di { $limit } parole, note comprese
}
about-limit-words = Limite di parole
# A tick under the word limit: the words of the notes are counted in it.
about-limit-with-notes = Note comprese
about-limit-abstract-words = Limite di parole dell'abstract
about-limit-keywords = Limite di parole chiave
# What the limits count, and anything else that is asked for: a few lines of the writer's own.
about-requirement-note = Nota
about-section-style = Stile di citazione
about-style-change = Modifica questo stile di citazione…
# The choice of no style of the document's own: that of its document type, by its name.
about-style-of-type = Come il tipo di documento: { $name }
