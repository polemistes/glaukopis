# Document properties: what an element's document says of itself, its
# details, its type (what you are writing, its template), its reference
# style, its language and the checklist of what is required of it.

about-window = Właściwości dokumentu
# The same window, of an element in the document: a chapter, an article.
about-window-element = Właściwości
# In the menu of a document.
about-menu = Właściwości dokumentu…
# In the menu of an element in it.
about-menu-element = Właściwości…
about-sections = Części okna

## The parts of the window, as they stand down its left.

about-section-details = Dane
# The numberings of the text: of its lines, its paragraphs and so on.
about-section-numbering = Numeracja
about-section-language = Język
about-section-checklist = Lista kontrolna

## The details: what stands on the first page, and in the metadata of the files.

about-title = Tytuł
about-title-placeholder = Nazwa elementu
about-subtitle = Podtytuł
about-name = Imię i nazwisko
about-affiliation = Afiliacja
about-email = E-mail
about-orcid = ORCID
about-date = Data
about-keywords = Słowa kluczowe
about-keywords-placeholder = Rozdzielone przecinkami
about-keywords-count = { $count ->
    [one] { $count } słowo kluczowe
    [few] { $count } słowa kluczowe
    [many] { $count } słów kluczowych
   *[other] { $count } słów kluczowych
}
# The keywords given, and the most the template allows.
about-keywords-of = { $count } z { $limit }
about-identifiers = Identyfikatory
about-identifier-isbn = ISBN
about-identifier-edition = Wydanie
about-identifier-publisher = Wydawca
about-identifier-place = Miejsce wydania
about-identifier-doi = DOI
about-identifier-name = Nazwa innego identyfikatora
about-identifier-name-placeholder = Nazwa
# Beside a plus: adds the identifier named.
about-identifier-add = identyfikator

## The language.

about-language = Język tekstu

## The checklist: what the template requires, against what the tree holds.

about-checklist-clear = Bez uwag.
about-requirement-words = Liczba słów
about-requirement-anonymous = Do recenzji: współtwórcy nie są drukowani.

## The sides, the panes and the bars, stage 2: the typesetting pane, the document pane, Document properties.

# The tab of what the document is: what you are writing, its template.
about-section-type = Typ dokumentu

## Under the type in use: where its requirements were found, by the name of the page, which opens it.

about-layout-source = Źródło: { $name }

## The contributors, stage 3: the persons of a document, each with a role.

about-contributors = Współtwórcy
# Beside a plus, under the contributors: adds one.
about-add-contributor = Dodaj współtwórcę
about-contributor-role = Rola współtwórcy { $number }
about-role-author = Autor
about-role-editor = Redaktor
about-role-translator = Tłumacz
about-role-illustrator = Ilustrator
# Any other role, which is then written in a field under it.
about-role-other = Inna
# Grey in that field: what the contributor did, in the writer's own words.
about-role = Rola
# The same field, told to those who cannot see it.
about-contributor-called = Rola współtwórcy { $number } własnymi słowami
about-contributor-name = Imię i nazwisko współtwórcy { $number }
about-contributor-affiliation = Afiliacja współtwórcy { $number }
about-contributor-email = E-mail współtwórcy { $number }
about-contributor-orcid = ORCID współtwórcy { $number }
# Under the contributors, a box: nothing made of the document names them.
about-anonymize = Anonimizuj
# Where the document is anonymized: before the names of the elements in whose text a contributor is named, each to be pressed, and the header and the footer. Also a remark of the checklist.
about-names-in-text = Nazwiska współtwórców pojawiają się tutaj:

## The tab Reference style, and what the document requires, in the tab Checklist.

# The last among the reference styles, which opens the search for more.
about-style-more = Więcej stylów…
about-words = { $count ->
    [one] { $count } słowo
    [few] { $count } słowa
    [many] { $count } słów
   *[other] { $count } słów
}
# The words of the text, and the most the template allows.
about-words-of = { $limit ->
    [one] { $count } z { $limit } słowa
    [few] { $count } z { $limit } słów
    [many] { $count } z { $limit } słów
   *[other] { $count } z { $limit } słów
}
# Where the notes are counted in the limit.
about-words-of-with-notes = { $limit ->
    [one] { $count } z { $limit } słowa, z przypisami
    [few] { $count } z { $limit } słów, z przypisami
    [many] { $count } z { $limit } słów, z przypisami
   *[other] { $count } z { $limit } słów, z przypisami
}
about-limit-words = Limit słów
# A tick under the word limit: the words of the notes are counted in it.
about-limit-with-notes = Razem z przypisami
about-limit-abstract-words = Limit słów streszczenia
about-limit-keywords = Limit słów kluczowych
# What the limits count, and anything else that is asked for: a few lines of the writer's own.
about-requirement-note = Uwaga
about-section-style = Styl cytowania
about-style-change = Zmień ten styl cytowania…
# The choice of no style of the document's own: that of its document type, by its name.
about-style-of-type = Jak w typie dokumentu: { $name }
