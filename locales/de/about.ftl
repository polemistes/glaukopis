# Document properties: what an element's document says of itself, its
# details, its type (what you are writing, its template), its reference
# style, its language and the checklist of what is required of it.

about-window = Dokumenteigenschaften
# The same window, of an element in the document: a chapter, an article.
about-window-element = Eigenschaften
# In the menu of a document.
about-menu = Dokumenteigenschaften…
# In the menu of an element in it.
about-menu-element = Eigenschaften…
about-sections = Bereiche des Fensters

## The parts of the window, as they stand down its left.

about-section-details = Angaben
# The numberings of the text: of its lines, its paragraphs and so on.
about-section-numbering = Nummerierung
about-section-language = Sprache
about-section-checklist = Checkliste

## The details: what stands on the first page, and in the metadata of the files.

about-title = Titel
about-title-placeholder = Der Name des Elements
about-subtitle = Untertitel
about-name = Name
about-affiliation = Institution
about-email = E-Mail
about-orcid = ORCID
about-date = Datum
about-keywords = Schlüsselwörter
about-keywords-placeholder = Durch Kommas getrennt
about-keywords-count = { $count ->
    [one] { $count } Schlüsselwort
   *[other] { $count } Schlüsselwörter
}
# The keywords given, and the most the template allows.
about-keywords-of = { $count } von { $limit }
about-identifiers = Kennungen
about-identifier-isbn = ISBN
about-identifier-edition = Auflage
about-identifier-publisher = Verlag
about-identifier-place = Ort
about-identifier-doi = DOI
about-identifier-name = Name einer weiteren Kennung
about-identifier-name-placeholder = Name
# Beside a plus: adds the identifier named.
about-identifier-add = Kennung

## The language.

about-language = Sprache des Textes

## The checklist: what the template requires, against what the tree holds.

about-checklist-clear = Nichts anzumerken.
about-requirement-words = Zahl der Wörter
about-requirement-anonymous = Zur Begutachtung: Die Mitwirkenden werden nicht gedruckt.

## The sides, the panes and the bars, stage 2: the typesetting pane, the document pane, Document properties.

# The tab of what the document is: what you are writing, its template.
about-section-type = Dokumenttyp

## Under the type in use: where its requirements were found, by the name of the page, which opens it.

about-layout-source = Quelle: { $name }

## The contributors, stage 3: the persons of a document, each with a role.

about-contributors = Mitwirkende
# Beside a plus, under the contributors: adds one.
about-add-contributor = Person hinzufügen
about-contributor-role = Rolle von Person { $number }
about-role-author = Autor
about-role-editor = Herausgeber
about-role-translator = Übersetzer
about-role-illustrator = Illustrator
# Any other role, which is then written in a field under it.
about-role-other = Andere
# Grey in that field: what the contributor did, in the writer's own words.
about-role = Rolle
# The same field, told to those who cannot see it.
about-contributor-called = Rolle von Person { $number } in Ihren eigenen Worten
about-contributor-name = Name von Person { $number }
about-contributor-affiliation = Institution von Person { $number }
about-contributor-email = E-Mail von Person { $number }
about-contributor-orcid = ORCID von Person { $number }
# Under the contributors, a box: nothing made of the document names them.
about-anonymize = Anonymisieren
# Where the document is anonymized: before the names of the elements in whose text a contributor is named, each to be pressed, and the header and the footer. Also a remark of the checklist.
about-names-in-text = Die Namen der Mitwirkenden stehen im Text von:

## The tab Reference style, and what the document requires, in the tab Checklist.

# The last among the reference styles, which opens the search for more.
about-style-more = Mehr Stile…
about-words = { $count ->
    [one] { $count } Wort
   *[other] { $count } Wörter
}
# The words of the text, and the most the template allows.
about-words-of = { $limit ->
    [one] { $count } von { $limit } Wort
   *[other] { $count } von { $limit } Wörtern
}
# Where the notes are counted in the limit.
about-words-of-with-notes = { $limit ->
    [one] { $count } von { $limit } Wort, einschließlich Anmerkungen
   *[other] { $count } von { $limit } Wörtern, einschließlich Anmerkungen
}
about-limit-words = Wortlimit
# A tick under the word limit: the words of the notes are counted in it.
about-limit-with-notes = Einschließlich Anmerkungen
about-limit-abstract-words = Wortlimit der Zusammenfassung
about-limit-keywords = Höchstzahl der Schlüsselwörter
# What the limits count, and anything else that is asked for: a few lines of the writer's own.
about-requirement-note = Notiz
about-section-style = Zitierstil
about-style-change = Diesen Zitierstil ändern…
# The choice of no style of the document's own: that of its document type, by its name.
about-style-of-type = Wie der Dokumenttyp: { $name }
