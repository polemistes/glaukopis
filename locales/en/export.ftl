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

## What of the pages goes into a file for Word or Writer, a row for each thing.

export-look = Look
export-as-design = As the design
# Every style by its name, and nothing said of how it looks.
export-plain = Plain
export-page = Page size and margins
export-as-pages = As on the pages
export-not-said = Not said
export-edges = Head and foot
export-none = None
export-breaks = Page breaks
export-columns = Columns
export-columns-one = One
export-fields = Fields
export-as-fields = As fields
export-as-words = As words
export-notes = Notes in the margin
export-as-footnotes = As footnotes
export-in-frames = In frames
# What boxes show on the pages that the text does not hold.
export-boxes = Boxes
# Each in a frame, by the paragraph that it stood nearest to.
export-boxes-near = Near the text
# Each as paragraphs of the text.
export-boxes-text = In the text
export-annotations = Annotations
export-left-out = Left out
export-in-line = In the line
# The lines are counted by the program that opens the file.
export-counted-word = Word’s line numbers
export-counted-writer = Writer’s line numbers
# Where a number or an annotation stands in its line, and what parts it from the words.
export-place-in-line = Place in the line
export-before = Before
export-after = After
export-set-off = Set off by
export-tab = Tab
export-spaces = { $count ->
    [one] 1 space
   *[other] { $count } spaces
}
# The choices saved under a name, one for each who receives files.
export-set = Set of choices
export-set-none = Sets
export-set-save = Save as…
export-set-name = Name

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
export-marks-cut = Crop marks
export-marks-folds = Fold marks
export-black-over = Overprint black
# $mm: how far, in millimetres, as the design of the pages has it.
export-past = Bleed: { $mm } mm
export-past-none = No bleed
export-lacks-looking = Looking at the pages…
export-lacks-failed = The pages could not be looked at.
# What a document lacks for a press, a line each, beginning with the pages it is on; $pages: their numbers, "4, 7–9".
export-lack-pages = { $count ->
    [one] Page { $pages }
   *[other] Pages { $pages }
}
# $pages: "Page 4"; $name: the name of the picture's file; $dots: how many dots to an inch it is printed with; $asked: how many a press asks for.
export-lack-not-sharp = { $pages }: an image, { $name }, has { $dots } dots to an inch, and a press asks for { $asked }.
export-lack-not-sharp-nameless = { $pages }: an image has { $dots } dots to an inch, and a press asks for { $asked }.
# $sides: the edges it reaches, "the foot", "the top, the left side".
export-lack-edge = { $pages }: something reaches { $sides } of the page, where there is no bleed.
export-lack-edge-nowhere = { $pages }: something reaches { $sides } of the page, and the pages have no bleed.
# Words stand past an edge of the page where it is cut, or nearer to it than $mm millimetres; $sides as above.
export-lack-words = { $pages }: words stand within { $mm } mm of { $sides } of the page, where it is cut, and may be cut off.
# A box of the pages that has no room for all that is in it, a line each, said before a document is printed or written as a PDF; $page: the page's number as it is printed; $name: the element in the box, or that a picture, a table or a formula is written in.
export-short-element = Page { $page }: the box of “{ $name }” does not show all its text.
export-short-element-things = Page { $page }: the box of “{ $name }” does not show all that is in it.
# $kind: what the box has: table, formula or picture.
export-short-figure = Page { $page }: { $kind ->
    [table] a table
    [formula] a formula
   *[picture] an image
} in “{ $name }” does not fit in its box.
export-short-figure-nameless = Page { $page }: { $kind ->
    [table] a table
    [formula] a formula
   *[picture] an image
} does not fit in its box.
export-short-box = Page { $page }: a box does not show all that is in it.
# Something of the running text that has no room on any page and stands past its foot, or a table turned on its side past the side of the page; $kind: table, formula, picture or text; $name: the element it is written in.
export-short-past = Page { $page }: { $kind ->
    [table] a table
    [formula] a formula
    [picture] an image
   *[text] text
} in “{ $name }” stands past the foot of the page.
export-short-past-nameless = Page { $page }: { $kind ->
    [table] a table
    [formula] a formula
    [picture] an image
   *[text] text
} stands past the foot of the page.
export-short-past-turned = Page { $page }: a table turned on its side in “{ $name }” stands past the side of the page.
export-short-past-turned-nameless = Page { $page }: a table turned on its side stands past the side of the page.
# Of an equation that is wider than the box it stands in, and is not to be made smaller.
export-short-past-wide = Page { $page }: an equation in “{ $name }” is wider than its box, and stands past its side.
export-short-past-wide-nameless = Page { $page }: an equation is wider than its box, and stands past its side.
# Asked before a document is printed where boxes do not show all that is in them; what is left out is not printed.
export-short-title = Not all of it is printed
export-short-print = Print all the same
export-side-top = the top
export-side-foot = the foot
export-side-left = the left side
export-side-right = the right side
# The edge away from the spine, of a page that faces another.
export-side-outer = the outer side

# A booklet: the pages two to a sheet on both sides, in the order in which the sheets are folded once, one inside the
# other, and stapled through the fold. Printed on one's own printer from More of the bar of a side, and made as a PDF.
# The fourth thing a PDF is made for: a booklet, to be printed elsewhere.
export-pdf-booklet = A booklet
# Under it, where a PDF is made for a booklet.
export-pdf-booklet-sides = Print it on both sides, turned on the short edge.
export-booklet-title = Print as a booklet
export-booklet-paper = Paper
# A paper of the printer's that has no name, by its size; $width and $height in millimetres.
export-booklet-paper-size = { $width } × { $height } mm
# The pages of the inner sheets moved towards the fold, by the thickness of the sheets round them.
export-booklet-move = Move the inner pages towards the fold
# Under it: when that is needed. A booklet that is not cut needs nothing moved.
export-booklet-move-when = For a booklet that is cut after it is stapled.
# How the paper's thickness is said: the field beside it is its weight, or its thickness.
export-booklet-by = Specify by
export-booklet-weight = Weight
export-booklet-thickness = Thickness
# Grams a square metre, as a pack of paper says its weight.
export-booklet-grams = g/m²
export-booklet-setting = Setting the pages…
export-booklet-failed = The pages could not be set.
# What the booklet comes to.
export-booklet-sheets = { $sheets ->
    [one] { $pages ->
        [one] One page on one sheet
       *[other] { $pages } pages on one sheet
    }
   *[other] { $pages } pages on { $sheets } sheets
}
# $percent: how large the pages are printed, of their own size.
export-booklet-smaller = The pages are made smaller, to { $percent }% of their size, to fit half the sheet.
export-booklet-empty = { $count ->
    [one] One empty page at the end.
   *[other] { $count } empty pages at the end.
}
# $mm: how far, in millimetres; the pages of the sheets further out are moved less.
export-booklet-moved = The innermost pages are moved { $mm } mm towards the fold.
export-booklet-printer = The printer prints
export-booklet-printer-both = On both sides
export-booklet-printer-one = On one side
# Said before the system's dialog opens, where the printer prints on both sides.
export-booklet-both-sides = In the printer’s dialog, print on both sides, turned on the short edge.
export-booklet-fronts-first = The fronts of the sheets are printed first, then their backs.
export-booklet-print = Print…
# Between the fronts and the backs, on a printer that prints on one side.
export-booklet-turn = The fronts are printed. Turn the pile over, and put it in the printer again.
export-booklet-print-backs = Print the backs…
