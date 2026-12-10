# What the core says of making documents and previews, of reference styles
# and of document formats, in English. See locales/README.md.

## Making a document.

# A frame of an arrangement was given more than it has room for; the name is the element's.
core-export-too-much = More than fits in a frame: { $name }
core-export-too-much-unnamed = an element without a name
core-export-picture-missing = The image “{ $name }” is not on this computer, and is left out.
# Pictures that are in the store, and could not be put where the document is made: $error is why the first could not.
core-export-files-not-placed = { $count ->
    [one] The file of an image could not be put where the document is made, and the image is left out of it: { $error }
   *[other] The files of { $count } images could not be put where the document is made, and the images are left out of it: { $error }
}
core-export-cover-left-out = The image of the cover could not be put where the book is made, and the book has no cover: { $error }
core-export-astray = { $count ->
    [one] A cross-reference in the text refers to something that is not typeset. It is set as [?].
   *[other] { $count } cross-references in the text refer to what is not typeset. They are set as [?].
}
core-export-latex-font = { $font } is not installed. The document is set in Latin Modern, the font that LaTeX has of its own.
# Texts of a preview that the interface did not send again, and that were not kept: it sends them all.
core-export-lacking = { $count } texts of the document were not sent, and are not kept.
# Shown after "not found: ".
core-export-preview-document = the document of the preview
core-export-reading-pdf = reading the PDF that was made
core-export-reading-made = reading the file that was made

# What Glaukopis makes deeper down than the parts, about the element it stands under; the name is the element's.
core-export-made-not-by-itself = The citations under { $name } could not be worked out by themselves, where it stands in a page of frames: they are worked out with the rest of the document, and its bibliography lists nothing.
core-export-made-kept-citations = The citations are kept as they were written, and the bibliography of { $name } is left to the program that sets them.
core-export-made-biblatex-within = BibLaTeX cannot begin the citations anew under { $name }, which has bibliographies under it: its bibliography lists what is cited under it, numbered as the whole document is.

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

## Document formats.

core-export-not-a-length = “{ $length }” is not a length

## Templates.

core-export-template-bad-id = “{ $id }” cannot be the id of a document type
core-export-template-needs-name = A document type needs a name.
core-export-template-own-only = Only your own document types can be deleted.
core-export-template-bad-look = The look of the document type “{ $id }” cannot be read: { $message }
core-export-the-template = the document type “{ $id }”
core-export-output-not-yet = The output “{ $id }” of the document type cannot be made yet: only the document can.
core-export-output-unknown = The document type has no output “{ $id }”.

## Stage 5 of the settings in plain words: LaTeX's hyphenation.

core-export-latex-no-hyphenation = LaTeX has no hyphenation patterns for { $language }: the words are divided as English ones until the language's package of TeX Live is installed (on Arch, texlive-langeuropean for most European languages).

## The data folder, more than one window, favourites: the typesetting in a child of its own.

core-export-typeset-time = Typst took longer to set the document than it may, and was stopped.
core-export-typeset-memory = Typst took more memory to set the document than it may, and was stopped.
core-export-typeset-ended = Typst ended before the document was set: { $message }
