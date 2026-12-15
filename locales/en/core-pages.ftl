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
