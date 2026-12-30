# Why a reference of the library may be the work that a citation found in a
# text names, in a few words, in English. See locales/README.md.

## By what tells one work from another.

core-found-same-zotero-item = samme element i Zotero
core-found-same-key = samme nøkkel
core-found-earlier-key = en nøkkel den hadde før
core-found-same-doi = samme DOI
core-found-same-isbn = samme ISBN
core-found-alike-in-all = identiske opplysninger
core-found-same-doi-other-title = samme DOI, men en annen tittel
core-found-same-isbn-other-title = samme ISBN, men en annen tittel
core-found-same-title-author-year = samme tittel, forfatter og år
# What the two have that is the same, of author, year and title, joined by
# "-" (author-year), or none; and whether their titles are alike without
# being the same (yes or no).
core-found-alike = { $like ->
    [yes] { $same ->
        [author] samme forfatter, og en lignende tittel
        [year] samme år, og en lignende tittel
        [author-year] samme forfatter og år, og en lignende tittel
       *[none] en lignende tittel
    }
   *[no] { $same ->
        [author] samme forfatter
        [year] samme år
        [title] samme tittel
        [author-year] samme forfatter og år
        [author-title] samme forfatter og tittel
        [year-title] samme år og tittel
        [author-year-title] samme forfatter, år og tittel
       *[none] {""}
    }
}

## By the words that name the work. The people are those of the reference,
## as the lists show them: "Nagy and Lord".

core-found-another-year = { $people }, et annet år
# The name in the citation is not an author of the work but its editor or translator, or the author of the book it is in; { $name } is that person's family name.
core-found-behind = { $year }, og { $name } har redigert eller oversatt verket av { $people }
core-found-name-like = { $year }, og et navn som ligner { $people }
# A citation that says it is of the work cited before it: ibid.
core-found-cited-before = verket det ble vist til like før: { $why }
