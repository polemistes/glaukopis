# Document properties: what an element's document says of itself, its
# details, its type (what you are writing, its template), its reference
# style, its language and the checklist of what is required of it.

about-window = Vlastnosti dokumentu
# The same window, of an element in the document: a chapter, an article.
about-window-element = Vlastnosti
# In the menu of a document.
about-menu = Vlastnosti dokumentu…
# In the menu of an element in it.
about-menu-element = Vlastnosti…
about-sections = Části okna

## The parts of the window, as they stand down its left.

about-section-details = Údaje
# The numberings of the text: of its lines, its paragraphs and so on.
about-section-numbering = Číslování
about-section-language = Jazyk
about-section-checklist = Kontrolní seznam

## The details: what stands on the first page, and in the metadata of the files.

about-title = Název
about-title-placeholder = Název prvku
about-subtitle = Podnázev
about-name = Jméno
about-affiliation = Pracoviště
about-email = E-mail
about-orcid = ORCID
about-date = Datum
about-keywords = Klíčová slova
about-keywords-placeholder = Oddělená čárkami
about-keywords-count = { $count ->
    [one] { $count } klíčové slovo
    [few] { $count } klíčová slova
   *[other] { $count } klíčových slov
}
# The keywords given, and the most the template allows.
about-keywords-of = { $count } z { $limit }
about-identifiers = Identifikátory
about-identifier-isbn = ISBN
about-identifier-edition = Vydání
about-identifier-publisher = Nakladatel
about-identifier-place = Místo
about-identifier-doi = DOI
about-identifier-name = Název jiného identifikátoru
about-identifier-name-placeholder = Název
# Beside a plus: adds the identifier named.
about-identifier-add = identifikátor

## The language.

about-language = Jazyk textu

## The checklist: what the template requires, against what the tree holds.

about-checklist-clear = Není co připomenout.
about-requirement-words = Počet slov
about-requirement-anonymous = Pro recenzní řízení: přispěvatelé se netisknou.

## The sides, the panes and the bars, stage 2: the typesetting pane, the document pane, Document properties.

# The tab of what the document is: what you are writing, its template.
about-section-type = Typ dokumentu

## Under the type in use: where its requirements were found, by the name of the page, which opens it.

about-layout-source = Zdroj: { $name }

## The contributors, stage 3: the persons of a document, each with a role.

about-contributors = Přispěvatelé
# Beside a plus, under the contributors: adds one.
about-add-contributor = Přidat přispěvatele
about-contributor-role = Role přispěvatele { $number }
about-role-author = Autor
about-role-editor = Editor
about-role-translator = Překladatel
about-role-illustrator = Ilustrátor
# Any other role, which is then written in a field under it.
about-role-other = Jiná
# Grey in that field: what the contributor did, in the writer's own words.
about-role = Role
# The same field, told to those who cannot see it.
about-contributor-called = Role přispěvatele { $number } vlastními slovy
about-contributor-name = Jméno přispěvatele { $number }
about-contributor-affiliation = Pracoviště přispěvatele { $number }
about-contributor-email = E-mail přispěvatele { $number }
about-contributor-orcid = ORCID přispěvatele { $number }
# Under the contributors, a box: nothing made of the document names them.
about-anonymize = Anonymizovat
# Where the document is anonymized: before the names of the elements in whose text a contributor is named, each to be pressed, and the header and the footer. Also a remark of the checklist.
about-names-in-text = Jména přispěvatelů se vyskytují v textu:

## The tab Reference style, and what the document requires, in the tab Checklist.

# The last among the reference styles, which opens the search for more.
about-style-more = Další styly…
about-words = { $count ->
    [one] { $count } slovo
    [few] { $count } slova
   *[other] { $count } slov
}
# The words of the text, and the most the template allows.
about-words-of = { $limit ->
    [one] { $count } z { $limit } slova
    [few] { $count } ze { $limit } slov
   *[other] { $count } z { $limit } slov
}
# Where the notes are counted in the limit.
about-words-of-with-notes = { $limit ->
    [one] { $count } z { $limit } slova včetně poznámek
    [few] { $count } ze { $limit } slov včetně poznámek
   *[other] { $count } z { $limit } slov včetně poznámek
}
about-limit-words = Nejvýše slov
# A tick under the word limit: the words of the notes are counted in it.
about-limit-with-notes = Včetně poznámek
about-limit-abstract-words = Nejvýše slov v abstraktu
about-limit-keywords = Nejvýše klíčových slov
# What the limits count, and anything else that is asked for: a few lines of the writer's own.
about-requirement-note = Poznámka
about-section-style = Citační styl
about-style-change = Změnit tento citační styl…
# The choice of no style of the document's own: that of its document type, by its name.
about-style-of-type = Podle typu dokumentu: { $name }
