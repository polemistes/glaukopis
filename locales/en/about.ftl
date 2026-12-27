# Document properties: what an element's document says of itself, its
# details, its type (what you are writing, its template), its reference
# style, its language and the checklist of what is required of it.

about-window = Document properties
# The same window, of an element in the document: a chapter, an article.
about-window-element = Properties
# In the menu of a document.
about-menu = Document properties…
# In the menu of an element in it.
about-menu-element = Properties…
about-sections = Parts of the window

## The parts of the window, as they stand down its left.

about-section-details = Details
about-section-language = Language
about-section-checklist = Checklist

## The details: what stands on the first page, and in the metadata of the files.

about-title = Title
about-title-placeholder = The name of the element
about-subtitle = Subtitle
about-name = Name
about-affiliation = Affiliation
about-email = E-mail
about-orcid = ORCID
about-date = Date
about-keywords = Keywords
about-keywords-placeholder = Separated by commas
about-keywords-count = { $count ->
    [one] { $count } keyword
   *[other] { $count } keywords
}
# The keywords given, and the most the template allows.
about-keywords-of = { $count } of { $limit }
about-identifiers = Identifiers
about-identifier-isbn = ISBN
about-identifier-edition = Edition
about-identifier-publisher = Publisher
about-identifier-place = Place
about-identifier-doi = DOI
about-identifier-name = Name of another identifier
about-identifier-name-placeholder = Name
# Beside a plus: adds the identifier named.
about-identifier-add = identifier

## The language.

about-language = Language of the text

## The checklist: what the template requires, against what the tree holds.

about-checklist-clear = Nothing to remark on.
about-requirement-words = Word count
about-requirement-anonymous = For review: the contributors are not printed.

## The sides, the panes and the bars, stage 2: the typesetting pane, the document pane, Document properties.

# The tab of what the document is: what you are writing, its template.
about-section-type = Document type

## Under the type in use: where its requirements were found, by the name of the page, which opens it.

about-layout-source = Source: { $name }

## The contributors, stage 3: the persons of a document, each with a role.

about-contributors = Contributors
# Beside a plus, under the contributors: adds one.
about-add-contributor = Add a contributor
about-contributor-role = Role of contributor { $number }
about-role-author = Author
about-role-editor = Editor
about-role-translator = Translator
about-role-illustrator = Illustrator
# Any other role, which is then written in a field under it.
about-role-other = Other
# Grey in that field: what the contributor did, in the writer's own words.
about-role = Role
# The same field, told to those who cannot see it.
about-contributor-called = Role of contributor { $number } in your own words
about-contributor-name = Name of contributor { $number }
about-contributor-affiliation = Affiliation of contributor { $number }
about-contributor-email = E-mail of contributor { $number }
about-contributor-orcid = ORCID of contributor { $number }
# Under the details: whether every line of the printed page is numbered in the margin.
about-page-lines = Line numbers
# Under the contributors, a box: nothing made of the document names them.
about-anonymize = Anonymize
# Where the document is anonymized: before the names of the elements in whose text a contributor is named, each to be pressed, and the header and the footer. Also a remark of the checklist.
about-names-in-text = The names of the contributors stand in the text of:

## The tab Reference style, and what the document requires, in the tab Checklist.

# The last among the reference styles, which opens the search for more.
about-style-more = More styles…
about-words = { $count ->
    [one] { $count } word
   *[other] { $count } words
}
# The words of the text, and the most the template allows.
about-words-of = { $limit ->
    [one] { $count } of { $limit } word
   *[other] { $count } of { $limit } words
}
# Where the notes are counted in the limit.
about-words-of-with-notes = { $limit ->
    [one] { $count } of { $limit } word, notes included
   *[other] { $count } of { $limit } words, notes included
}
about-limit-words = Word limit
# A tick under the word limit: the words of the notes are counted in it.
about-limit-with-notes = Notes included
about-limit-abstract-words = Abstract word limit
about-limit-keywords = Keyword limit
# From how many words, or lines, a quotation is to stand by itself: a number and its unit twice in one row.
about-quoted-from = Quotation set off from
about-quoted-words = words
about-quoted-lines = lines
# What the limits count, and anything else that is asked for: a few lines of the writer's own.
about-requirement-note = Note
about-section-style = Reference style
about-style-change = Change this reference style…
# The choice of no style of the document's own: that of its document type, by its name.
about-style-of-type = As the document type: { $name }
