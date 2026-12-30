# A file of the library shown in a side of the window: its pages, its bar, and what can go wrong.

viewer-file = Fil
# The page in view, of how many: "Page 3 of 271".
viewer-page-of = Side { $page } av { $count }
# The number the page has in print, where it differs from its count: shown after the count, small.
viewer-printed = ({ $label })
viewer-go-to-page = Gå til side
viewer-fit-width = Tilpass bredde
viewer-zoom-percent = { $percent } %
viewer-not-drawn = Denne siden kunne ikke tegnes: { $why }
viewer-not-found = Filen er ikke lenger blant filene dine.
viewer-locked = Filen ber om et passord og kan ikke vises.
viewer-not-shown = Denne typen fil kan ikke vises her: åpne den i et annet program.
viewer-loading = Åpner filen …
# The zoom of an image, fitted: all of it seen, however small that makes it.
viewer-fit-image = Tilpass til visningen
# The field in which a zoom is written, in percent.
viewer-zoom-field = Forstørrelse, i prosent
viewer-zoom-choose = Velg en forstørrelse
viewer-files-menu = Filer
viewer-files-search = Finn en fil
viewer-tree-empty = Ingenting her ennå

# A simple image editor (docs/plans/a-simple-image-editor.md): the button in the bar, the row under it, and what it says.
viewer-edit = Rediger
viewer-edit-turn-left = Drei til venstre
viewer-edit-turn-right = Drei til høyre
viewer-edit-flip-sideways = Speilvend
viewer-edit-flip-over = Snu opp ned
viewer-edit-crop = Beskjær
viewer-edit-brightness = Lysstyrke
viewer-edit-contrast = Kontrast
viewer-edit-saturation = Metning
# How much of a colour the image has, 100 being as it is.
viewer-edit-percent = { $percent } %
# Puts one slider back at 100 %.
viewer-edit-as-it-was = Tilbakestill
viewer-edit-start-again = Begynn på nytt
viewer-edit-keep = Behold som ny fil
# Where the image edited is the picture of an element, which the edited image takes the place of.
viewer-edit-keep-in-place = Behold
# The size the crop cuts to, of the size of the whole: "Cut to 800 × 600 of 1600 × 1200".
viewer-edit-cut-to = Beskåret til { $width } × { $height } av { $fullWidth } × { $fullHeight }
viewer-edit-leave-title = Gå ut uten å beholde endringene?
viewer-edit-leave = Gå ut
viewer-edit-kept = Beholdt som { $name }
viewer-edit-not-kept = Det redigerte bildet kunne ikke beholdes
viewer-edit-not-opened = Bildet kunne ikke åpnes for redigering
viewer-edit-too-large-title = For stort til å redigeres
viewer-edit-too-large-message = Bildet er større enn { $most } MB, som er det meste et bilde kan være. En mindre kopi kan lages og redigeres i stedet.
viewer-edit-make-smaller = Lag en mindre kopi

# Sources in tabs, bookmarks in a file (docs/plans/sources-in-tabs-bookmarks-and-the-scrolling-of-pages.md).
viewer-tabs = Faner
viewer-tab-add = Legg til en fil …
viewer-tab-add-title = Legg til filer blant fanene
viewer-tab-menu = Fanens meny
viewer-tab-close = Lukk fanen
viewer-tab-close-others = Lukk de andre fanene
viewer-tab-again = Åpne igjen i en ny fane
viewer-tab-in-library = Vis i Filer
viewer-tab-gone = Ikke lenger blant filene dine
viewer-tabs-none = Ingen filer her ennå
# The tooltip of the document's name in the cell of a file side.
viewer-sources-of = Fanene til { $name }
viewer-places = Bokmerker og innhold
viewer-bookmark-here = Legg til bokmerke
viewer-bookmarks = Bokmerker
viewer-bookmarks-none = Ingen bokmerker ennå
# The default name of a bookmark, and the small page said beside one.
viewer-bookmark-page = Side { $label }
viewer-bookmark-name = Bokmerkets navn
viewer-bookmark-rename = Gi nytt navn
viewer-bookmark-remove = Fjern
viewer-bookmark-not-kept = Bokmerkene kunne ikke lagres
viewer-contents = Innhold
viewer-contents-none = Ingen innholdsfortegnelse

# The tabs opened, files by their references, a file read in the library (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
viewer-back = Tilbake

# Printing (docs/plans/printing.md, record 0075).
# The button in the bar of a file, and in the dialog of its pages, that prints.
viewer-print = Skriv ut …
# The dialog that asks which pages of a PDF to print, before they are drawn.
viewer-print-pages = Sider som skal skrives ut
viewer-print-all = { $count ->
    [one] Den ene siden
   *[other] Alle { $count } sidene
}
# "From [3] to [10]": the words around two fields of page numbers.
viewer-print-from = Fra
viewer-print-to = til
# Told while the pages are drawn for printing, before the system's dialog opens.
viewer-print-drawing = { $count ->
    [one] Tegner én side for utskrift …
   *[other] Tegner { $count } sider for utskrift …
}
viewer-print-stop = Stopp
viewer-print-failed = Sidene kunne ikke tegnes for utskrift

# The button in the bar: words selected are a new document in the Inbox; with none, a part of the page is marked with the pointer.
viewer-to-notebook = Til innboksen
# The pages while a part of one is being marked.
viewer-mark-part = Merk en del av siden
# The menu at the button, where the file belongs to more than one reference.
viewer-to-notebook-which = Hvilken referanse?

# An image split in two (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 4).
viewer-edit-split = Del i to
viewer-edit-split-line = Delelinje
viewer-edit-split-order = Rekkefølgen på sidene
viewer-edit-split-left-first = Venstre side først
viewer-edit-split-right-first = Høyre side først
viewer-edit-cut-away = Skjær bort
viewer-edit-cut-none = Ingenting
viewer-edit-cut-little = Litt
viewer-edit-cut-more = Mer
viewer-edit-keep-split = Behold som to filer
# Where the image split is the picture of an element, which the two take the place of, each an element.
viewer-edit-keep-split-in-place = Behold som to bilder
viewer-edit-split-kept = Bildet er delt i to filer

# Straightening a crooked scan (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 7).
viewer-edit-straighten = Rett opp
viewer-edit-angle = { $degrees }°
viewer-edit-straighten-find = Finn
viewer-edit-no-lines = Fant ingen tekstlinjer

# One edit kept for all the pictures that stand under one element (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, later stage 8): said where the element is not named (pictures-keep-all-under names it).
viewer-edit-keep-all = Behold for alle
