# The window of an element's document settings (ADR 0038): its template,
# the details that stand on its first page, its parts, its layout and
# reference style, its language, and the checklist.

about-sections = Części okna

## The parts of the window, as they stand down its left.

about-section-details = Dane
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
about-date-placeholder = Tak, jak ma być wydrukowana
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
about-identifier-name-placeholder = ISSN, LCCN…
# Beside a plus: adds the identifier named.
about-identifier-add = identyfikator

## The language.

about-language = Język tekstu

## The checklist: what the template requires, against what the tree holds.

about-checklist-clear = Bez uwag.
about-requirement-words = Słowa w tekście

# The last among the reference styles, which opens the search for more.
about-style-more = Więcej stylów…
about-words = { $count ->
    [one] { $count } słowo
    [few] { $count } słowa
    [many] { $count } słów
   *[other] { $count } słów
}
# The words of the text, and the most the format allows.
about-words-of = { $limit ->
    [one] { $count } z { $limit } słowa
    [few] { $count } z { $limit } słów
    [many] { $count } z { $limit } słów
   *[other] { $count } z { $limit } słów
}
about-section-style = Styl cytowania
about-style-change = Zmień ten styl cytowania…
