# What you are writing: the chooser of what a document is, which is the
# template of its element, the Document type tab of Document properties.

chooser-title = What are you writing?
chooser-search = Search what can be written
chooser-none-found = Nothing goes by that name.
chooser-submission = Writing for a journal, a publisher or a style guide?
chooser-of-project = Kept in the document: not among the document types on this computer.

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
