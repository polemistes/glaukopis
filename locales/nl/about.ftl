# The window of an element's document settings (ADR 0038): its template,
# the details that stand on its first page, its parts, its layout and
# reference style, its language, and the checklist.

about-sections = Delen van het venster

## The parts of the window, as they stand down its left.

about-section-details = Gegevens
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
about-date-placeholder = Zoals die moet worden gedrukt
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
about-identifier-name-placeholder = ISSN, LCCN…
# Beside a plus: adds the identifier named.
about-identifier-add = identificatie

## The language.

about-language = Taal van de tekst

## The checklist: what the template requires, against what the tree holds.

about-checklist-clear = Niets op aan te merken.
about-requirement-words = Woorden in de tekst

# The last among the reference styles, which opens the search for more.
about-style-more = Meer stijlen…
about-words = { $count ->
    [one] { $count } woord
   *[other] { $count } woorden
}
# The words of the text, and the most the format allows.
about-words-of = { $limit ->
    [one] { $count } van { $limit } woord
   *[other] { $count } van { $limit } woorden
}
about-section-style = Citeerstijl
about-style-change = Deze citeerstijl wijzigen…
