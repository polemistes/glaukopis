# The export of a document as a file, and its printing, in English. See locales/README.md.

# The name of an exported file, where the element has no name.
export-file-name = document
export-title = Export
export-kind = File type
export-pdf-about = As it is printed
export-docx-about = What most publishers and journals ask for
export-odt-about = For LibreOffice Writer and others
export-latex-about = To be set with LuaLaTeX or XeLaTeX
export-markdown-about = Plain text, with the citations as keys
export-html = Web page
export-html-about = One file, to be read in a browser
export-epub = E-book
export-epub-about = EPUB, for e-readers and the apps that read them; the reader sets the text
export-biblatex = Keep the citations as commands of BibLaTeX
export-biblatex-hint = The references are written to a .bib file beside the file. The reference style is then that of BibLaTeX nearest to the one chosen.
# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = Export as { $kind }
export-run = Export…
export-working = Making the file…
export-failed = The file could not be made.
export-stop = Stop
export-stopped = The making was stopped. No file was written.
# Under the name of the file that was made: another file made with it.
export-also = with { $file }
export-missing = { $count ->
    [one] One work cited was not found, and is marked in the text.
   *[other] { $count } works cited were not found, and are marked in the text.
}
export-show-in-folder = Show in folder
export-open-failed = The file could not be opened
export-folder-failed = The folder could not be opened
export-another = Export another
# Told while the pages are fetched for printing, before the system's dialog opens.
export-print-preparing = { $count ->
    [one] Preparing one page for printing…
   *[other] Preparing { $count } pages for printing…
}
export-print-failed = The pages could not be printed

# What a PDF is made for, asked where it is exported. Three to choose from:
export-pdf-for = Made for
# to be read on a screen and printed on one's own printer;
export-pdf-screen = A screen
# to be printed on a printing press, in its inks;
export-pdf-press = A printing press
# to be kept in an archive, unchanged for years.
export-pdf-archive = An archive
# The printing press a PDF is made for: each by what it prints on, with the name of its standard after it in brackets.
export-press = Press
# Offset on coated paper, the usual in Europe.
export-press-coated = Coated paper
export-press-coated-older = Coated paper, older standard
export-press-uncoated = Uncoated paper
export-press-uncoated-older = Uncoated paper, older standard
export-press-yellowish = Uncoated yellowish paper
# Web offset, a press that prints from a roll, as magazines are printed.
export-press-web = Web offset, coated paper
export-press-lightweight = Web offset, lightweight coated paper
# Rotogravure on supercalendered paper, as magazines are printed.
export-press-supercalendered = Gravure, magazine paper
export-press-newsprint = Newsprint
export-press-newsprint-america = Newsprint, North America
export-press-coated-america = Coated paper, North America
export-press-web-america = Web offset, North America
export-press-web-america-lower = Web offset, lower grade, North America
# Over the presses that come with Glaukopis, where profiles of presses have been added.
export-press-included = With Glaukopis
# Over the profiles of presses the writer added, which the document carries.
export-press-added = Added
# A profile is the file in which a printer says how their press prints.
export-press-add = Add a profile…
export-press-add-title = Add the profile of a press
# The kind of file in the dialog that asks for one.
export-press-filter = Colour profiles
export-press-add-failed = The profile could not be added.
export-marks-cut = Marks for cutting
export-marks-folds = Marks for folding
export-black-over = Black printed over what is under it
# $mm: how far, in millimetres, as the design of the pages has it.
export-past = Printed past the edge: { $mm } mm
export-past-none = The pages are not printed past their edge.
export-lacks-looking = Looking at the pages…
export-lacks-failed = The pages could not be looked at.
# What a document lacks for a press, a line each, beginning with the pages it is on; $pages: their numbers, "4, 7–9".
export-lack-pages = { $count ->
    [one] Page { $pages }
   *[other] Pages { $pages }
}
# $pages: "Page 4"; $name: the name of the picture's file; $dots: how many dots to an inch it is printed with; $asked: how many a press asks for.
export-lack-not-sharp = { $pages }: a picture, { $name }, has { $dots } dots to an inch, and a press asks for { $asked }.
export-lack-not-sharp-nameless = { $pages }: a picture has { $dots } dots to an inch, and a press asks for { $asked }.
# $sides: the edges it reaches, "the foot", "the top, the left side".
export-lack-edge = { $pages }: something reaches { $sides } of the page and is not printed past it.
export-lack-edge-nowhere = { $pages }: something reaches { $sides } of the page, and the pages are not printed past their edge.
export-side-top = the top
export-side-foot = the foot
export-side-left = the left side
export-side-right = the right side
# The edge away from the spine, of a page that faces another.
export-side-outer = the outer side
