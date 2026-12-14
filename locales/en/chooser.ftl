# What you are writing: the chooser of what a document is, which is the
# template of its element, the Document type tab of Document properties.

chooser-title = What are you writing?
chooser-search = Search what can be written
chooser-none-found = Nothing goes by that name.
chooser-submission = Writing for a journal, a publisher or a style guide?
chooser-of-project = Kept in the document: not among the document types on this computer.

## Choosing on the pages (sketch 1 of the typesetting): every type as a page of
## the document set in it, the one taken with its few choices at the right.

# Over the list of types in Document properties: closes it, and shows the types on the pages of the document.
chooser-on-pages = See them on the pages
# At the right, under the choices of the type taken: chooses it for the document.
chooser-use = Use this
# The cross at the right: back to the pages, nothing chosen.
chooser-back = Back to the pages
# An option of a choice, where the document has none of those the type names: it is left as it is.
chooser-as-it-is = As it is

## What the document has of the type in use, under it: the parts that the type
## lists, each with a check where the document has it, else with Add.

chooser-part-there = In the document
# On the button beside the name of a part that the document does not have.
chooser-part-add = Add
    .label = Add “{ $part }”

## How many of each division the document comes to, by the rules of its type:
## "No parts · 12 chapters · 31 sections".

chooser-comes-to-part = { $count ->
    [0] No parts
    [one] 1 part
   *[other] { $count } parts
}
chooser-comes-to-chapter = { $count ->
    [0] No chapters
    [one] 1 chapter
   *[other] { $count } chapters
}
chooser-comes-to-section = { $count ->
    [0] No sections
    [one] 1 section
   *[other] { $count } sections
}
# The same of a document in another language than the interface, and of what
# only its type has a name for: "Kapittel: 12", "Canto: 3".
chooser-comes-to = { $word }: { $count }

## One form (the plan of 2026-11-22, stage 2): a new document type, made at the top of the chooser and edited in Look.

chooser-reading-failed = The reference styles, looks and document types could not be read
