# Document properties: what an element's document says of itself, its
# details, its type (what you are writing, its template), its reference
# style, its language and the checklist of what is required of it.

about-window = Proprietățile documentului
# The same window, of an element in the document: a chapter, an article.
about-window-element = Proprietăți
# In the menu of a document.
about-menu = Proprietățile documentului…
# In the menu of an element in it.
about-menu-element = Proprietăți…
about-sections = Părțile ferestrei

## The parts of the window, as they stand down its left.

about-section-details = Detalii
# The numberings of the text: of its lines, its paragraphs and so on.
about-section-numbering = Numerotare
about-section-language = Limbă
about-section-checklist = Listă de verificare

## The details: what stands on the first page, and in the metadata of the files.

about-title = Titlu
about-title-placeholder = Numele elementului
about-subtitle = Subtitlu
about-name = Nume
about-affiliation = Afiliere
about-email = E-mail
about-orcid = ORCID
about-date = Dată
about-keywords = Cuvinte-cheie
about-keywords-placeholder = Despărțite prin virgule
about-keywords-count = { $count ->
    [one] { $count } cuvânt-cheie
    [few] { $count } cuvinte-cheie
   *[other] { $count } de cuvinte-cheie
}
# The keywords given, and the most the template allows.
about-keywords-of = { $count } din { $limit }
about-identifiers = Identificatori
about-identifier-isbn = ISBN
about-identifier-edition = Ediție
about-identifier-publisher = Editură
about-identifier-place = Loc
about-identifier-doi = DOI
about-identifier-name = Numele altui identificator
about-identifier-name-placeholder = Nume
# Beside a plus: adds the identifier named.
about-identifier-add = identificator

## The language.

about-language = Limba textului

## The checklist: what the template requires, against what the tree holds.

about-checklist-clear = Nimic de semnalat.
about-requirement-words = Numărul de cuvinte
about-requirement-anonymous = Pentru evaluare: contributorii nu se tipăresc.

## The sides, the panes and the bars, stage 2: the typesetting pane, the document pane, Document properties.

# The tab of what the document is: what you are writing, its template.
about-section-type = Tip de document

## Under the type in use: where its requirements were found, by the name of the page, which opens it.

about-layout-source = Sursă: { $name }

## The contributors, stage 3: the persons of a document, each with a role.

about-contributors = Contributori
# Beside a plus, under the contributors: adds one.
about-add-contributor = Adaugă un contributor
about-contributor-role = Rolul contributorului { $number }
about-role-author = Autor
about-role-editor = Editor
about-role-translator = Traducător
about-role-illustrator = Ilustrator
# Any other role, which is then written in a field under it.
about-role-other = Altul
# Grey in that field: what the contributor did, in the writer's own words.
about-role = Rol
# The same field, told to those who cannot see it.
about-contributor-called = Rolul contributorului { $number }, în cuvintele dumneavoastră
about-contributor-name = Numele contributorului { $number }
about-contributor-affiliation = Afilierea contributorului { $number }
about-contributor-email = E-mailul contributorului { $number }
about-contributor-orcid = ORCID-ul contributorului { $number }
# Under the contributors, a box: nothing made of the document names them.
about-anonymize = Anonimizează
# Where the document is anonymized: before the names of the elements in whose text a contributor is named, each to be pressed, and the header and the footer. Also a remark of the checklist.
about-names-in-text = Numele contributorilor apar în textul din:

## The tab Reference style, and what the document requires, in the tab Checklist.

# The last among the reference styles, which opens the search for more.
about-style-more = Mai multe stiluri…
about-words = { $count ->
    [one] { $count } cuvânt
    [few] { $count } cuvinte
   *[other] { $count } de cuvinte
}
# The words of the text, and the most the template allows.
about-words-of = { $limit ->
    [one] { $count } din { $limit } cuvânt
    [few] { $count } din { $limit } cuvinte
   *[other] { $count } din { $limit } de cuvinte
}
# Where the notes are counted in the limit.
about-words-of-with-notes = { $limit ->
    [one] { $count } din { $limit } cuvânt, cu notele socotite
    [few] { $count } din { $limit } cuvinte, cu notele socotite
   *[other] { $count } din { $limit } de cuvinte, cu notele socotite
}
about-limit-words = Limită de cuvinte
# A tick under the word limit: the words of the notes are counted in it.
about-limit-with-notes = Cu notele socotite
about-limit-abstract-words = Limită de cuvinte pentru rezumat
about-limit-keywords = Limită de cuvinte-cheie
# What the limits count, and anything else that is asked for: a few lines of the writer's own.
about-requirement-note = Notă
about-section-style = Stil de citare
about-style-change = Modifică acest stil de citare…
# The choice of no style of the document's own: that of its document type, by its name.
about-style-of-type = Ca tipul de document: { $name }
