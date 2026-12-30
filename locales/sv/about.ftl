# Document properties: what an element's document says of itself, its
# details, its type (what you are writing, its template), its reference
# style, its language and the checklist of what is required of it.

about-window = Dokumentegenskaper
# The same window, of an element in the document: a chapter, an article.
about-window-element = Egenskaper
# In the menu of a document.
about-menu = Dokumentegenskaper…
# In the menu of an element in it.
about-menu-element = Egenskaper…
about-sections = Fönstrets delar

## The parts of the window, as they stand down its left.

about-section-details = Uppgifter
# The numberings of the text: of its lines, its paragraphs and so on.
about-section-numbering = Numrering
about-section-language = Språk
about-section-checklist = Checklista

## The details: what stands on the first page, and in the metadata of the files.

about-title = Titel
about-title-placeholder = Elementets namn
about-subtitle = Undertitel
about-name = Namn
about-affiliation = Tillhörighet
about-email = E-post
about-orcid = ORCID
about-date = Datum
about-keywords = Nyckelord
about-keywords-placeholder = Åtskilda med kommatecken
about-keywords-count = { $count ->
    [one] { $count } nyckelord
   *[other] { $count } nyckelord
}
# The keywords given, and the most the template allows.
about-keywords-of = { $count } av { $limit }
about-identifiers = Identifierare
about-identifier-isbn = ISBN
about-identifier-edition = Upplaga
about-identifier-publisher = Förlag
about-identifier-place = Ort
about-identifier-doi = DOI
about-identifier-name = Namn på en annan identifierare
about-identifier-name-placeholder = Namn
# Beside a plus: adds the identifier named.
about-identifier-add = identifierare

## The language.

about-language = Textens språk

## The checklist: what the template requires, against what the tree holds.

about-checklist-clear = Inget att anmärka på.
about-requirement-words = Antal ord
about-requirement-anonymous = För referentgranskning: de medverkande skrivs inte ut.

## The sides, the panes and the bars, stage 2: the typesetting pane, the document pane, Document properties.

# The tab of what the document is: what you are writing, its template.
about-section-type = Dokumenttyp

## Under the type in use: where its requirements were found, by the name of the page, which opens it.

about-layout-source = Källa: { $name }

## The contributors, stage 3: the persons of a document, each with a role.

about-contributors = Medverkande
# Beside a plus, under the contributors: adds one.
about-add-contributor = Lägg till en medverkande
about-contributor-role = Roll för medverkande { $number }
about-role-author = Författare
about-role-editor = Redaktör
about-role-translator = Översättare
about-role-illustrator = Illustratör
# Any other role, which is then written in a field under it.
about-role-other = Annan
# Grey in that field: what the contributor did, in the writer's own words.
about-role = Roll
# The same field, told to those who cannot see it.
about-contributor-called = Roll för medverkande { $number } med egna ord
about-contributor-name = Namn på medverkande { $number }
about-contributor-affiliation = Tillhörighet för medverkande { $number }
about-contributor-email = E-post till medverkande { $number }
about-contributor-orcid = ORCID för medverkande { $number }
# Under the contributors, a box: nothing made of the document names them.
about-anonymize = Anonymisera
# Where the document is anonymized: before the names of the elements in whose text a contributor is named, each to be pressed, and the header and the footer. Also a remark of the checklist.
about-names-in-text = De medverkandes namn står i texten i:

## The tab Reference style, and what the document requires, in the tab Checklist.

# The last among the reference styles, which opens the search for more.
about-style-more = Fler stilar…
about-words = { $count ->
    [one] { $count } ord
   *[other] { $count } ord
}
# The words of the text, and the most the template allows.
about-words-of = { $limit ->
    [one] { $count } av { $limit } ord
   *[other] { $count } av { $limit } ord
}
# Where the notes are counted in the limit.
about-words-of-with-notes = { $limit ->
    [one] { $count } av { $limit } ord, noterna inräknade
   *[other] { $count } av { $limit } ord, noterna inräknade
}
about-limit-words = Ordgräns
# A tick under the word limit: the words of the notes are counted in it.
about-limit-with-notes = Noterna inräknade
about-limit-abstract-words = Ordgräns för sammanfattningen
about-limit-keywords = Gräns för nyckelord
# What the limits count, and anything else that is asked for: a few lines of the writer's own.
about-requirement-note = Anteckning
about-section-style = Referensstil
about-style-change = Ändra den här referensstilen…
# The choice of no style of the document's own: that of its document type, by its name.
about-style-of-type = Som dokumenttypen: { $name }
