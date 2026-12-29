# What the core says of making documents and previews, of reference styles
# and of document formats, in English. See locales/README.md.

## Making a document.

core-export-picture-missing = The image “{ $name }” is not on this computer, and is left out.
# Pictures that are in the store, and could not be put where the document is made: $error is why the first could not.
core-export-files-not-placed = { $count ->
    [one] The file of an image could not be put where the document is made, and the image is left out of it: { $error }
   *[other] The files of { $count } images could not be put where the document is made, and the images are left out of it: { $error }
}
core-export-cover-left-out = The image of the cover could not be put where the book is made, and the book has no cover: { $error }
core-export-pages-uncounted = Some pages are not counted. This kind of file counts every page, so the numbers after them are higher than on the pages.
core-export-astray = { $count ->
    [one] A cross-reference in the text refers to something that is not typeset, or to the number of something that has none. It is set as [?].
   *[other] { $count } cross-references in the text refer to what is not typeset, or to the number of what has none. They are set as [?].
}
# What was left out of a file for Word or Writer by what was chosen: $name is what a numbering is called.
core-export-left-numbers = { $count ->
    [one] One number of { $name } is left out.
   *[other] { $count } numbers of { $name } are left out.
}
core-export-left-annotations = { $count ->
    [one] One annotation is left out.
   *[other] { $count } annotations are left out.
}
core-export-left-boxes = { $count ->
    [one] What one box shows on the pages is left out.
   *[other] What { $count } boxes show on the pages is left out.
}
# Of a numbering of the lines as they fall on the pages; $name: what it is called.
core-export-left-lines = The numbers of { $name } are left out.
# A numbering without a name, by what it numbers.
core-export-numbers-passages = Passages
core-export-numbers-paragraphs = Paragraphs
core-export-numbers-lines = Lines
core-export-numbers-page-lines = Lines on the page
core-export-numbers-places = Places in the text
# Texts of a preview that the interface did not send again, and that were not kept: it sends them all.
core-export-lacking = { $count } texts of the document were not sent, and are not kept.
core-export-reading-made = reading the file that was made

# What Glaukopis makes deeper down than the parts, about the element it stands under; the name is the element's.
core-export-made-kept-citations = The citations are kept as they were written, and the bibliography of { $name } is left to the program that sets them.
core-export-made-biblatex-within = BibLaTeX cannot begin the citations anew under { $name }, which has bibliographies under it: its bibliography lists what is cited under it, numbered as the whole document is.
# What stands for that name, where the element has none.
core-export-element-unnamed = an element without a name

## The pattern document, from which Word and OpenDocument take their styles.

core-export-pattern-unreadable = the pattern document could not be read: { $error }
core-export-pattern-lacks = the pattern document has no { $name }
core-export-pattern-reading = reading the pattern document
core-export-pattern-writing = writing the pattern document

## Formulas, as they are shown where they are written.

core-export-formula-incomplete = The formula ends before it is complete.
# The command is as it was written: \frac.
core-export-formula-unknown = { $command } is not known.
core-export-formula-unexpected = { $what } was not expected where it stands.
core-export-formula-unreadable = The formula could not be read.
core-export-formula-too-long = The formula is too long.
# In what is said of a document that was made: a formula that could not be read. The formula is as it was written, cut where it is long; the problem is one of the sentences above.
core-export-formula-as-written = “{ $formula }” is set as it was written. { $problem }

## Reference styles.

core-export-style-bad-id = “{ $id }” cannot be the id of a style
core-export-not-a-style = This is not a style: { $error }.
core-export-not-a-style-begin = This is not a style: it does not begin with <style>.
core-export-dependent-style = This style only names another style, which it takes its form from. Fetch it by its name instead.
core-export-style-unreadable = The style could not be read back.
# The reference style kept in the document is not a style; Harvard is used in its place. $error is what is wrong with it, a sentence.
core-export-style-held-unread = The reference style kept in the document could not be read, and Harvard is used in its place. { $error }
core-export-style-needs-name = A style needs a name.
core-export-style-own-only = Only your own styles can be deleted.
# Shown after "not found: ".
core-export-the-reference-style = the reference style “{ $id }”
core-export-any-reference-style = any reference style
core-export-a-reference-cited = a reference that is cited
core-export-the-style = the style “{ $id }”

## Templates.

core-export-template-bad-id = “{ $id }” cannot be the id of a document type
core-export-the-template = the document type “{ $id }”
core-export-output-not-yet = The output “{ $id }” of the document type cannot be made yet: only the document can.
core-export-output-unknown = The document type has no output “{ $id }”.
