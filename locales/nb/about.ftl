# Document properties: what an element's document says of itself, its
# details, its type (what you are writing, its template), its reference
# style, its language and the checklist of what is required of it.

about-window = Dokumentegenskaper
# The same window, of an element in the document: a chapter, an article.
about-window-element = Egenskaper
# In the menu of a document.
about-menu = Dokumentegenskaper …
# In the menu of an element in it.
about-menu-element = Egenskaper …
about-sections = Delene av vinduet

## The parts of the window, as they stand down its left.

about-section-details = Opplysninger
# The numberings of the text: of its lines, its paragraphs and so on.
about-section-numbering = Nummerering
about-section-language = Språk
about-section-checklist = Sjekkliste

## The details: what stands on the first page, and in the metadata of the files.

about-title = Tittel
about-title-placeholder = Navnet på elementet
about-subtitle = Undertittel
about-name = Navn
about-affiliation = Tilknytning
about-email = E-post
about-orcid = ORCID
about-date = Dato
about-keywords = Nøkkelord
about-keywords-placeholder = Skilt med komma
about-keywords-count = { $count ->
    [one] { $count } nøkkelord
   *[other] { $count } nøkkelord
}
# The keywords given, and the most the template allows.
about-keywords-of = { $count } av { $limit }
about-identifiers = Identifikatorer
about-identifier-isbn = ISBN
about-identifier-edition = Utgave
about-identifier-publisher = Forlag
about-identifier-place = Sted
about-identifier-doi = DOI
about-identifier-name = Navn på en annen identifikator
about-identifier-name-placeholder = Navn
# Beside a plus: adds the identifier named.
about-identifier-add = identifikator

## The language.

about-language = Språket i teksten

## The checklist: what the template requires, against what the tree holds.

about-checklist-clear = Ingenting å bemerke.
about-requirement-words = Antall ord
about-requirement-anonymous = Til fagfellevurdering: bidragsyterne skrives ikke ut.

## The sides, the panes and the bars, stage 2: the typesetting pane, the document pane, Document properties.

# The tab of what the document is: what you are writing, its template.
about-section-type = Dokumenttype

## Under the type in use: where its requirements were found, by the name of the page, which opens it.

about-layout-source = Kilde: { $name }

## The contributors, stage 3: the persons of a document, each with a role.

about-contributors = Bidragsytere
# Beside a plus, under the contributors: adds one.
about-add-contributor = Legg til en bidragsyter
about-contributor-role = Rollen til bidragsyter { $number }
about-role-author = Forfatter
about-role-editor = Redaktør
about-role-translator = Oversetter
about-role-illustrator = Illustratør
# Any other role, which is then written in a field under it.
about-role-other = Annen
# Grey in that field: what the contributor did, in the writer's own words.
about-role = Rolle
# The same field, told to those who cannot see it.
about-contributor-called = Rollen til bidragsyter { $number } med egne ord
about-contributor-name = Navn på bidragsyter { $number }
about-contributor-affiliation = Tilknytningen til bidragsyter { $number }
about-contributor-email = E-post til bidragsyter { $number }
about-contributor-orcid = ORCID til bidragsyter { $number }
# Under the contributors, a box: nothing made of the document names them.
about-anonymize = Anonymiser
# Where the document is anonymized: before the names of the elements in whose text a contributor is named, each to be pressed, and the header and the footer. Also a remark of the checklist.
about-names-in-text = Navnene på bidragsyterne står i teksten i:

## The tab Reference style, and what the document requires, in the tab Checklist.

# The last among the reference styles, which opens the search for more.
about-style-more = Flere stiler …
about-words = { $count } ord
# The words of the text, and the most the template allows.
about-words-of = { $count } av { $limit } ord
# Where the notes are counted in the limit.
about-words-of-with-notes = { $limit ->
    [one] { $count } av { $limit } ord, noter medregnet
   *[other] { $count } av { $limit } ord, noter medregnet
}
about-limit-words = Ordgrense
# A tick under the word limit: the words of the notes are counted in it.
about-limit-with-notes = Noter medregnet
about-limit-abstract-words = Ordgrense for sammendrag
about-limit-keywords = Maks antall nøkkelord
# What the limits count, and anything else that is asked for: a few lines of the writer's own.
about-requirement-note = Merknad
about-section-style = Referansestil
about-style-change = Endre denne referansestilen …
# The choice of no style of the document's own: that of its document type, by its name.
about-style-of-type = Som dokumenttypen: { $name }
