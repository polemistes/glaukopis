## What the core says of the pages of a document, shown in the view Pages.

# What could not be found, in error-not-found: "not found: the pages of the document".
core-pages-the-pages = the pages of the document
core-pages-stopped = The pages are not being made any more.
core-pages-time = The pages took longer to make than they may, and were stopped.
core-pages-memory = The pages took more memory than they may, and were stopped.
# $message: why, as the system or the program said it, in English.
core-pages-ended = The pages could not be made: { $message }
# The pages are made by a process of their own, and the system would not start it.
core-pages-not-started = The pages could not be made: the process that makes them could not be started.
# The design is how the document looks: its letters, its pages. $message: what is wrong in it, in English.
core-pages-design-unread = How the document looks could not be read, so it looks plain: { $message }
# $path: the name of the setting, as it is kept: styles/text/size.
core-pages-change-unread = A change of how the document looks could not be read, and is left out: { $path }
# Words of the text that point to the page something stands on: “see page 47”.
core-pages-nowhere = { $count ->
    [one] A reference to a page in the text is to something that stands on no page. It is set as ?.
   *[other] { $count } references to pages in the text are to something that stands on no page. They are set as ?.
}
# A document has the files of its fonts with it, so that it looks the same elsewhere. $name: the name of the file.
core-pages-font-too-large = The font file “{ $name }” is larger than { $most } MB, which is the most a document can carry: where the font is not installed, another is used.
# A profile says how a printing press prints, so that the colours of a document can be made its inks. $name: the name of the profile; $message: why, as the program said it, in English.
core-pages-press-unread = The profile of the press “{ $name }” could not be read: { $message }
# The profile is of a screen or a scanner, not of a press that prints in inks.
core-pages-press-not-inks = “{ $name }” is no profile of a printing press.
# A file for a printing press names the profile of the press in it, which must be of a version that its standard (PDF/X-4) knows. $version: as 4.3.
core-pages-press-too-new = The profile of the press “{ $name }” is of version { $version }, which is newer than a PDF for print may have: 4.2 at the most.
# The title of a PDF for print, where the document has none.
core-pages-untitled = Untitled
# A PDF for an archive (PDF/A) has every letter drawn in a font that is in it. $letters: the letters; $page: the number of the page, or 0 where it is not known.
core-pages-archive-letters = { $page ->
    [0] A PDF for an archive cannot be made: the letters “{ $letters }” are in no font that is there.
   *[other] A PDF for an archive cannot be made: the letters “{ $letters }” on page { $page } are in no font that is there.
}
# $font: the name of the font, as it names itself.
core-pages-archive-licence = A PDF for an archive cannot be made: the licence of the font “{ $font }” does not let it be put into a file.
# A shading that repeats or goes round, as a drawing may have, is not allowed in a PDF for an archive. $page as above.
core-pages-archive-shading = { $page ->
    [0] A PDF for an archive cannot be made: a picture has a shading that repeats or goes round, which such a file cannot have.
   *[other] A PDF for an archive cannot be made: a picture on page { $page } has a shading that repeats or goes round, which such a file cannot have.
}
# A special ink is an ink of its own, printed by its name. $name: its name.
core-pages-archive-ink = A PDF for an archive cannot be made: the special ink “{ $name }” is said to look in two ways.
core-pages-archive-too-large = A PDF for an archive cannot be made: the document is larger than such a file can be.
core-pages-archive-not-made = A PDF for an archive could not be made of this document.
# A file that was to be the profile of a press is far larger than any such is.
core-pages-press-too-large = “{ $name }” is too large to be the profile of a press.
