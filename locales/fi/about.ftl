# Document properties: what an element's document says of itself, its
# details, its type (what you are writing, its template), its reference
# style, its language and the checklist of what is required of it.

about-window = Asiakirjan ominaisuudet
# The same window, of an element in the document: a chapter, an article.
about-window-element = Ominaisuudet
# In the menu of a document.
about-menu = Asiakirjan ominaisuudet…
# In the menu of an element in it.
about-menu-element = Ominaisuudet…
about-sections = Ikkunan osat

## The parts of the window, as they stand down its left.

about-section-details = Tiedot
# The numberings of the text: of its lines, its paragraphs and so on.
about-section-numbering = Numerointi
about-section-language = Kieli
about-section-checklist = Tarkistuslista

## The details: what stands on the first page, and in the metadata of the files.

about-title = Pääotsikko
about-title-placeholder = Elementin nimi
about-subtitle = Alaotsikko
about-name = Nimi
about-affiliation = Taustaorganisaatio
about-email = Sähköposti
about-orcid = ORCID
about-date = Päiväys
about-keywords = Avainsanat
about-keywords-placeholder = Pilkuin erotettuina
about-keywords-count = { $count ->
    [one] { $count } avainsana
   *[other] { $count } avainsanaa
}
# The keywords given, and the most the template allows.
about-keywords-of = { $count } / { $limit }
about-identifiers = Tunnisteet
about-identifier-isbn = ISBN
about-identifier-edition = Painos
about-identifier-publisher = Kustantaja
about-identifier-place = Julkaisupaikka
about-identifier-doi = DOI
about-identifier-name = Muun tunnisteen nimi
about-identifier-name-placeholder = Nimi
# Beside a plus: adds the identifier named.
about-identifier-add = tunniste

## The language.

about-language = Tekstin kieli

## The checklist: what the template requires, against what the tree holds.

about-checklist-clear = Ei huomautettavaa.
about-requirement-words = Sanamäärä
about-requirement-anonymous = Arviointia varten: tekijöitä ei tulosteta.

## The sides, the panes and the bars, stage 2: the typesetting pane, the document pane, Document properties.

# The tab of what the document is: what you are writing, its template.
about-section-type = Asiakirjatyyppi

## Under the type in use: where its requirements were found, by the name of the page, which opens it.

about-layout-source = Lähde: { $name }

## The contributors, stage 3: the persons of a document, each with a role.

about-contributors = Tekijät
# Beside a plus, under the contributors: adds one.
about-add-contributor = Lisää tekijä
about-contributor-role = Tekijän { $number } rooli
about-role-author = Kirjoittaja
about-role-editor = Toimittaja
about-role-translator = Kääntäjä
about-role-illustrator = Kuvittaja
# Any other role, which is then written in a field under it.
about-role-other = Muu
# Grey in that field: what the contributor did, in the writer's own words.
about-role = Rooli
# The same field, told to those who cannot see it.
about-contributor-called = Tekijän { $number } rooli omin sanoin
about-contributor-name = Tekijän { $number } nimi
about-contributor-affiliation = Tekijän { $number } taustaorganisaatio
about-contributor-email = Tekijän { $number } sähköposti
about-contributor-orcid = Tekijän { $number } ORCID
# Under the contributors, a box: nothing made of the document names them.
about-anonymize = Anonymisoi
# Where the document is anonymized: before the names of the elements in whose text a contributor is named, each to be pressed, and the header and the footer. Also a remark of the checklist.
about-names-in-text = Tekijöiden nimiä on näiden tekstissä:

## The tab Reference style, and what the document requires, in the tab Checklist.

# The last among the reference styles, which opens the search for more.
about-style-more = Muita tyylejä…
about-words = { $count ->
    [one] { $count } sana
   *[other] { $count } sanaa
}
# The words of the text, and the most the template allows.
about-words-of = { $limit ->
    [one] { $count } / { $limit } sana
   *[other] { $count } / { $limit } sanaa
}
# Where the notes are counted in the limit.
about-words-of-with-notes = { $limit ->
    [one] { $count } / { $limit } sana, viitteet mukaan lukien
   *[other] { $count } / { $limit } sanaa, viitteet mukaan lukien
}
about-limit-words = Sanaraja
# A tick under the word limit: the words of the notes are counted in it.
about-limit-with-notes = Viitteet mukaan lukien
about-limit-abstract-words = Tiivistelmän sanaraja
about-limit-keywords = Avainsanojen raja
# What the limits count, and anything else that is asked for: a few lines of the writer's own.
about-requirement-note = Huomautus
about-section-style = Viitetyyli
about-style-change = Muuta tätä viitetyyliä…
# The choice of no style of the document's own: that of its document type, by its name.
about-style-of-type = Kuten asiakirjatyypissä: { $name }
