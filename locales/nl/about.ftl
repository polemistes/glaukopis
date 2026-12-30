# Document properties: what an element's document says of itself, its
# details, its type (what you are writing, its template), its reference
# style, its language and the checklist of what is required of it.

about-window = Documenteigenschappen
# The same window, of an element in the document: a chapter, an article.
about-window-element = Eigenschappen
# In the menu of a document.
about-menu = Documenteigenschappen…
# In the menu of an element in it.
about-menu-element = Eigenschappen…
about-sections = Delen van het venster

## The parts of the window, as they stand down its left.

about-section-details = Gegevens
# The numberings of the text: of its lines, its paragraphs and so on.
about-section-numbering = Nummering
about-section-language = Taal
about-section-checklist = Controlelijst

## The details: what stands on the first page, and in the metadata of the files.

about-title = Titel
about-title-placeholder = De naam van het element
about-subtitle = Ondertitel
about-name = Naam
about-affiliation = Instelling
about-email = E-mail
about-orcid = ORCID
about-date = Datum
about-keywords = Trefwoorden
about-keywords-placeholder = Gescheiden door komma's
about-keywords-count = { $count ->
    [one] { $count } trefwoord
   *[other] { $count } trefwoorden
}
# The keywords given, and the most the template allows.
about-keywords-of = { $count } van { $limit }
about-identifiers = Identificaties
about-identifier-isbn = ISBN
about-identifier-edition = Druk
about-identifier-publisher = Uitgever
about-identifier-place = Plaats
about-identifier-doi = DOI
about-identifier-name = Naam van een andere identificatie
about-identifier-name-placeholder = Naam
# Beside a plus: adds the identifier named.
about-identifier-add = identificatie

## The language.

about-language = Taal van de tekst

## The checklist: what the template requires, against what the tree holds.

about-checklist-clear = Niets op aan te merken.
about-requirement-words = Aantal woorden
about-requirement-anonymous = Voor beoordeling: de medewerkers worden niet afgedrukt.

## The sides, the panes and the bars, stage 2: the typesetting pane, the document pane, Document properties.

# The tab of what the document is: what you are writing, its template.
about-section-type = Documenttype

## Under the type in use: where its requirements were found, by the name of the page, which opens it.

about-layout-source = Bron: { $name }

## The contributors, stage 3: the persons of a document, each with a role.

about-contributors = Medewerkers
# Beside a plus, under the contributors: adds one.
about-add-contributor = Een medewerker toevoegen
about-contributor-role = Rol van medewerker { $number }
about-role-author = Auteur
about-role-editor = Redacteur
about-role-translator = Vertaler
about-role-illustrator = Illustrator
# Any other role, which is then written in a field under it.
about-role-other = Anders
# Grey in that field: what the contributor did, in the writer's own words.
about-role = Rol
# The same field, told to those who cannot see it.
about-contributor-called = Rol van medewerker { $number } in je eigen woorden
about-contributor-name = Naam van medewerker { $number }
about-contributor-affiliation = Instelling van medewerker { $number }
about-contributor-email = E-mail van medewerker { $number }
about-contributor-orcid = ORCID van medewerker { $number }
# Under the contributors, a box: nothing made of the document names them.
about-anonymize = Anonimiseren
# Where the document is anonymized: before the names of the elements in whose text a contributor is named, each to be pressed, and the header and the footer. Also a remark of the checklist.
about-names-in-text = De namen van de medewerkers staan in de tekst van:

## The tab Reference style, and what the document requires, in the tab Checklist.

# The last among the reference styles, which opens the search for more.
about-style-more = Meer stijlen…
about-words = { $count ->
    [one] { $count } woord
   *[other] { $count } woorden
}
# The words of the text, and the most the template allows.
about-words-of = { $limit ->
    [one] { $count } van { $limit } woord
   *[other] { $count } van { $limit } woorden
}
# Where the notes are counted in the limit.
about-words-of-with-notes = { $limit ->
    [one] { $count } van { $limit } woord, inclusief noten
   *[other] { $count } van { $limit } woorden, inclusief noten
}
about-limit-words = Maximum aantal woorden
# A tick under the word limit: the words of the notes are counted in it.
about-limit-with-notes = Inclusief noten
about-limit-abstract-words = Maximum aantal woorden van de samenvatting
about-limit-keywords = Maximum aantal trefwoorden
# What the limits count, and anything else that is asked for: a few lines of the writer's own.
about-requirement-note = Notitie
about-section-style = Citeerstijl
about-style-change = Deze citeerstijl wijzigen…
# The choice of no style of the document's own: that of its document type, by its name.
about-style-of-type = Zoals het documenttype: { $name }
