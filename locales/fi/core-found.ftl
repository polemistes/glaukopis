# Why a reference of the library may be the work that a citation found in a
# text names, in a few words, in English. See locales/README.md.

## By what tells one work from another.

core-found-same-zotero-item = sama kohde Zoterossa
core-found-same-key = sama viiteavain
core-found-earlier-key = viiteavain, joka sillä oli aiemmin
core-found-same-doi = sama DOI
core-found-same-isbn = sama ISBN
core-found-alike-in-all = täysin samat tiedot
core-found-same-doi-other-title = sama DOI, mutta eri nimeke
core-found-same-isbn-other-title = sama ISBN, mutta eri nimeke
core-found-same-title-author-year = sama nimeke, kirjoittaja ja vuosi
# What the two have that is the same, of author, year and title, joined by
# "-" (author-year), or none; and whether their titles are alike without
# being the same (yes or no).
core-found-alike = { $like ->
    [yes] { $same ->
        [author] sama kirjoittaja ja samankaltainen nimeke
        [year] sama vuosi ja samankaltainen nimeke
        [author-year] sama kirjoittaja ja vuosi ja samankaltainen nimeke
       *[none] samankaltainen nimeke
    }
   *[no] { $same ->
        [author] sama kirjoittaja
        [year] sama vuosi
        [title] sama nimeke
        [author-year] sama kirjoittaja ja vuosi
        [author-title] sama kirjoittaja ja nimeke
        [year-title] sama vuosi ja nimeke
        [author-year-title] sama kirjoittaja, vuosi ja nimeke
       *[none] {""}
    }
}

## By the words that name the work. The people are those of the reference,
## as the lists show them: "Nagy and Lord".

core-found-another-year = { $people }, eri vuosi
# The name in the citation is not an author of the work but its editor or translator, or the author of the book it is in; { $name } is that person's family name.
core-found-behind = { $year }, ja { $name } on teoksen toimittaja tai kääntäjä. Kirjoittaja: { $people }
core-found-name-like = { $year }, ja nimi muistuttaa nimeä { $people }
# A citation that says it is of the work cited before it: ibid.
core-found-cited-before = edellä viitattu teos: { $why }
