# The window of an element's document settings (ADR 0038): its template,
# the details that stand on its first page, its parts, its layout and
# reference style, its language, and the checklist.

about-sections = Părțile ferestrei

## The parts of the window, as they stand down its left.

about-section-details = Detalii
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
about-date-placeholder = Cum se va tipări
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
about-identifier-name-placeholder = ISSN, LCCN…
# Beside a plus: adds the identifier named.
about-identifier-add = identificator

## The language.

about-language = Limba textului

## The checklist: what the template requires, against what the tree holds.

about-checklist-clear = Nimic de semnalat.
about-requirement-words = Cuvintele textului

# The last among the reference styles, which opens the search for more.
about-style-more = Mai multe stiluri…
about-words = { $count ->
    [one] { $count } cuvânt
    [few] { $count } cuvinte
   *[other] { $count } de cuvinte
}
# The words of the text, and the most the format allows.
about-words-of = { $limit ->
    [one] { $count } din { $limit } cuvânt
    [few] { $count } din { $limit } cuvinte
   *[other] { $count } din { $limit } de cuvinte
}
about-section-style = Stil de citare
about-style-change = Modifică acest stil de citare…
