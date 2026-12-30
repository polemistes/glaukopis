# Document properties: what an element's document says of itself, its
# details, its type (what you are writing, its template), its reference
# style, its language and the checklist of what is required of it.

about-window = Dokumenteigenskapar
# The same window, of an element in the document: a chapter, an article.
about-window-element = Eigenskapar
# In the menu of a document.
about-menu = Dokumenteigenskapar …
# In the menu of an element in it.
about-menu-element = Eigenskapar …
about-sections = Delane av vindauget

## The parts of the window, as they stand down its left.

about-section-details = Opplysningar
# The numberings of the text: of its lines, its paragraphs and so on.
about-section-numbering = Nummerering
about-section-language = Språk
about-section-checklist = Sjekkliste

## The details: what stands on the first page, and in the metadata of the files.

about-title = Tittel
about-title-placeholder = Namnet på elementet
about-subtitle = Undertittel
about-name = Namn
about-affiliation = Tilknyting
about-email = E-post
about-orcid = ORCID
about-date = Dato
about-keywords = Nøkkelord
about-keywords-placeholder = Skilde med komma
about-keywords-count = { $count ->
    [one] { $count } nøkkelord
   *[other] { $count } nøkkelord
}
# The keywords given, and the most the template allows.
about-keywords-of = { $count } av { $limit }
about-identifiers = Identifikatorar
about-identifier-isbn = ISBN
about-identifier-edition = Utgåve
about-identifier-publisher = Forlag
about-identifier-place = Stad
about-identifier-doi = DOI
about-identifier-name = Namnet på ein annan identifikator
about-identifier-name-placeholder = Namn
# Beside a plus: adds the identifier named.
about-identifier-add = identifikator

## The language.

about-language = Språket i teksten

## The checklist: what the template requires, against what the tree holds.

about-checklist-clear = Ingen merknader.
about-requirement-words = Talet på ord
about-requirement-anonymous = Til fagfellevurdering: bidragsytarane blir ikkje skrivne ut.

## The sides, the panes and the bars, stage 2: the typesetting pane, the document pane, Document properties.

# The tab of what the document is: what you are writing, its template.
about-section-type = Dokumenttype

## Under the type in use: where its requirements were found, by the name of the page, which opens it.

about-layout-source = Kjelde: { $name }

## The contributors, stage 3: the persons of a document, each with a role.

about-contributors = Bidragsytarar
# Beside a plus, under the contributors: adds one.
about-add-contributor = Legg til ein bidragsytar
about-contributor-role = Rolla til bidragsytar { $number }
about-role-author = Forfattar
about-role-editor = Redaktør
about-role-translator = Omsetjar
about-role-illustrator = Illustratør
# Any other role, which is then written in a field under it.
about-role-other = Anna
# Grey in that field: what the contributor did, in the writer's own words.
about-role = Rolle
# The same field, told to those who cannot see it.
about-contributor-called = Rolla til bidragsytar { $number } med eigne ord
about-contributor-name = Namnet på bidragsytar { $number }
about-contributor-affiliation = Tilknytinga til bidragsytar { $number }
about-contributor-email = E-posten til bidragsytar { $number }
about-contributor-orcid = ORCID til bidragsytar { $number }
# Under the contributors, a box: nothing made of the document names them.
about-anonymize = Anonymiser
# Where the document is anonymized: before the names of the elements in whose text a contributor is named, each to be pressed, and the header and the footer. Also a remark of the checklist.
about-names-in-text = Namna på bidragsytarane står i teksten i:

## The tab Reference style, and what the document requires, in the tab Checklist.

# The last among the reference styles, which opens the search for more.
about-style-more = Fleire stilar …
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
    [one] { $count } av { $limit } ord, notar medrekna
   *[other] { $count } av { $limit } ord, notar medrekna
}
about-limit-words = Ordgrense
# A tick under the word limit: the words of the notes are counted in it.
about-limit-with-notes = Notar medrekna
about-limit-abstract-words = Ordgrense for samandrag
about-limit-keywords = Høgste tal på nøkkelord
# What the limits count, and anything else that is asked for: a few lines of the writer's own.
about-requirement-note = Merknad
about-section-style = Referansestil
about-style-change = Endre denne referansestilen …
# The choice of no style of the document's own: that of its document type, by its name.
about-style-of-type = Som dokumenttypen: { $name }
