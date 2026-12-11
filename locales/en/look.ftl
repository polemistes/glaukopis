## The look of a document, in one place: the column of the typesetting pane where
## everything is set that decides how the pages look. What is changed there
## is kept as the document's own changes over its layout.

look-title = Look
look-between = Between the pages and the look of the document
look-whole = What makes the look

# A small button beside the name of an element's part in the text, and an entry of the
# element's menu: opens Look at that part.
look-edit = Edit look
look-scope = These changes hold for
# All that is typeset, by the name of the element the typesetting starts at.
look-scope-document = All that is typeset: { $name }
# Only one element under it, by its name.
look-scope-only = Only { $name }
look-pointed-whole = In all that is typeset
look-pointed-only = In “{ $name }” and what is under it

# Under a setting the document sets otherwise than its type.
look-changed-here = Changed here
# A change made on an element over this one, as a book over its chapters.
look-changed-in = Changed in “{ $name }”
# Takes a change away.
look-reset = Reset

look-search = Find a setting: font, margins, page numbers…
look-search-nothing = No setting has these words.
look-sections = Parts of the look
# At the foot of Look: every part, also those of what the document does not have (record 0140).
look-show-everything = Show everything

look-section-page = Page
look-section-type = Type
look-section-paragraphs = Paragraphs
look-section-headings = Headings
look-section-notes = Notes and citations
look-section-figures = Figures and tables

look-kinds-in-use = In this document
look-heading-levels = Levels of headings
# The first rows of Look, which most writers reach for; each is also in its part further down.
look-first-type-size = Type size
look-first-page-size = Page size
look-first-headings-numbered = Headings are numbered
look-at-citations = Citations
look-at-bibliography = Bibliography

## The parts of the document, a section of Look: the parts that stand in the
## document, the ones the program makes itself and the parts given
## a place of their own, in the order they stand, and what is required. What is
## changed there is kept as the document's own changes over what it is.

# Under the parts: a menu of every part there is, those the document type suggests first.
look-parts-add-a-part = Add a part
# Under the parts while a document type of the writer's own is edited: a menu of the parts the type does not suggest.
look-parts-put-into = Put into “{ $name }”…
look-parts-look = How it looks
# Beside a part, while a document type of the writer's own is edited: takes it out of the parts the type suggests.
look-parts-take-out = Take out of “{ $name }”
# On the second element of a part a document has one of.
look-contents-kinds-doubled = Only the first is used
look-contents-limit-words = Words of the text, at most
look-contents-limit-abstract-words = Words of the abstract, at most
look-contents-limit-keywords = Keywords, at most
# What the limits count, as what the document is says it.
look-contents-requirements-note = What the limits count: { $note }

look-style = Reference style
look-style-change = Change this reference style…

# The groups of the fonts to choose from.
look-fonts-document = In what is typeset
look-fonts-project = Elsewhere in this document
look-fonts-all = All fonts

## The sides, the panes and the bars, stage 2: the typesetting pane, the document pane, Document properties.

# Opens Document properties at what the document is.
look-document-type = Document type…
look-hide = Hide the look

## Fewer words, stage 3: the parts and the headings of Look in plain words.

look-section-line-numbers = Line numbers
look-section-type-parts = Parts
look-at-quotations-warning = Quotations
look-at-paragraph-kinds = Paragraph kinds
look-at-words-kinds = Words kinds
look-type-requirements = Requirements of the document type

## Stage 4 of the settings, the zoom and the keys of the kinds: the key of a kind, Ctrl+Alt and a digit, as the document type gives it.
look-kind-key = Key
look-kind-key-none = None
# A digit another kind has: choosing it here leaves that kind without.
look-kind-key-taken = { $keys }, now { $kind }

## One form (the plan of 2026-11-22, stage 2): the top of Look says what the
## document sets otherwise than its type, and the last part is the document type.

# How many changes the document has over its type, at the top of Look.
look-changes-here = { $count ->
    [one] { $count } change here
   *[other] { $count } changes here
  }
# Puts what the document sets otherwise into its type, a type of the writer's own, by its name.
look-save-to = Save to “{ $name }”
# Makes a document type of the writer's own of the type in use and what the document sets otherwise.
look-save-as = Save as document type…
look-save = Save
look-type-name = Name of the document type
# While a type of the writer's own is edited in Look: every change goes into it.
look-editing = Editing the document type “{ $name }”
look-done = Done
look-section-document-type = Document type
# Takes what another document type comes to into the document, as its own changes.
look-as-in = Look as in…
# Over the list of what the document sets otherwise than its type.
look-changed-list = Changed here

# What a document type of the writer's own is beside its look and its parts, under Document type in Look.
look-type-field-name = Name
look-type-description = Description
look-type-passage-kinds = Paragraph and words kinds offered first
look-type-exported-as = Exported as
look-type-delete = Delete this document type…
# The name of the document type in Look, where this computer does not have the type and the document keeps it.
look-type-held = { $name } (kept in the document)
