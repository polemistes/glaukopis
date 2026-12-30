# Document properties: what an element's document says of itself, its
# details, its type (what you are writing, its template), its reference
# style, its language and the checklist of what is required of it.

about-window = Dokumentegenskaber
# The same window, of an element in the document: a chapter, an article.
about-window-element = Egenskaber
# In the menu of a document.
about-menu = Dokumentegenskaber…
# In the menu of an element in it.
about-menu-element = Egenskaber…
about-sections = Vinduets dele

## The parts of the window, as they stand down its left.

about-section-details = Oplysninger
# The numberings of the text: of its lines, its paragraphs and so on.
about-section-numbering = Nummerering
about-section-language = Sprog
about-section-checklist = Tjekliste

## The details: what stands on the first page, and in the metadata of the files.

about-title = Titel
about-title-placeholder = Elementets navn
about-subtitle = Undertitel
about-name = Navn
about-affiliation = Tilhørsforhold
about-email = E-mail
about-orcid = ORCID
about-date = Dato
about-keywords = Nøgleord
about-keywords-placeholder = Adskilt af kommaer
about-keywords-count = { $count ->
    [one] { $count } nøgleord
   *[other] { $count } nøgleord
}
# The keywords given, and the most the template allows.
about-keywords-of = { $count } af { $limit }
about-identifiers = Identifikatorer
about-identifier-isbn = ISBN
about-identifier-edition = Udgave
about-identifier-publisher = Forlag
about-identifier-place = Sted
about-identifier-doi = DOI
about-identifier-name = Navnet på en anden identifikator
about-identifier-name-placeholder = Navn
# Beside a plus: adds the identifier named.
about-identifier-add = identifikator

## The language.

about-language = Tekstens sprog

## The checklist: what the template requires, against what the tree holds.

about-checklist-clear = Intet at bemærke.
about-requirement-words = Antal ord
about-requirement-anonymous = Til fagfællebedømmelse: bidragyderne udskrives ikke.

## The sides, the panes and the bars, stage 2: the typesetting pane, the document pane, Document properties.

# The tab of what the document is: what you are writing, its template.
about-section-type = Dokumenttype

## Under the type in use: where its requirements were found, by the name of the page, which opens it.

about-layout-source = Kilde: { $name }

## The contributors, stage 3: the persons of a document, each with a role.

about-contributors = Bidragydere
# Beside a plus, under the contributors: adds one.
about-add-contributor = Tilføj en bidragyder
about-contributor-role = Rolle for bidragyder { $number }
about-role-author = Forfatter
about-role-editor = Redaktør
about-role-translator = Oversætter
about-role-illustrator = Illustrator
# Any other role, which is then written in a field under it.
about-role-other = Andet
# Grey in that field: what the contributor did, in the writer's own words.
about-role = Rolle
# The same field, told to those who cannot see it.
about-contributor-called = Rolle for bidragyder { $number } med dine egne ord
about-contributor-name = Navn på bidragyder { $number }
about-contributor-affiliation = Tilhørsforhold for bidragyder { $number }
about-contributor-email = E-mail for bidragyder { $number }
about-contributor-orcid = ORCID for bidragyder { $number }
# Under the contributors, a box: nothing made of the document names them.
about-anonymize = Anonymiser
# Where the document is anonymized: before the names of the elements in whose text a contributor is named, each to be pressed, and the header and the footer. Also a remark of the checklist.
about-names-in-text = Bidragydernes navne står i teksten i:

## The tab Reference style, and what the document requires, in the tab Checklist.

# The last among the reference styles, which opens the search for more.
about-style-more = Flere stile…
about-words = { $count ->
    [one] { $count } ord
   *[other] { $count } ord
}
# The words of the text, and the most the template allows.
about-words-of = { $limit ->
    [one] { $count } af { $limit } ord
   *[other] { $count } af { $limit } ord
}
# Where the notes are counted in the limit.
about-words-of-with-notes = { $limit ->
    [one] { $count } af { $limit } ord, noter medregnet
   *[other] { $count } af { $limit } ord, noter medregnet
}
about-limit-words = Ordgrænse
# A tick under the word limit: the words of the notes are counted in it.
about-limit-with-notes = Noter medregnet
about-limit-abstract-words = Ordgrænse for resuméet
about-limit-keywords = Grænse for nøgleord
# What the limits count, and anything else that is asked for: a few lines of the writer's own.
about-requirement-note = Notat
about-section-style = Referencestil
about-style-change = Ændr denne referencestil…
# The choice of no style of the document's own: that of its document type, by its name.
about-style-of-type = Som dokumenttypen: { $name }
