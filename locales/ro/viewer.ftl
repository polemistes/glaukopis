# A file of the library shown in a side of the window: its pages, its bar, and what can go wrong.

viewer-file = Fișier
# The page in view, of how many: "Page 3 of 271".
viewer-page-of = Pagina { $page } din { $count }
# The number the page has in print, where it differs from its count: shown after the count, small.
viewer-printed = ({ $label })
viewer-go-to-page = Mergi la pagină
viewer-fit-width = Pe toată lățimea
viewer-zoom-percent = { $percent } %
viewer-not-drawn = Această pagină nu s-a putut desena: { $why }
viewer-not-found = Fișierul nu mai este printre fișierele dumneavoastră.
viewer-locked = Fișierul cere o parolă și nu se poate arăta.
viewer-not-shown = Acest tip de fișier nu se poate arăta aici: deschideți-l în alt program.
viewer-loading = Se deschide fișierul…
# The zoom of an image, fitted: all of it seen, however small that makes it.
viewer-fit-image = Potrivește în vedere
# The field in which a zoom is written, in percent.
viewer-zoom-field = Zoom, în procente
viewer-zoom-choose = Alege zoomul
viewer-files-menu = Fișiere
viewer-files-search = Găsește un fișier
viewer-tree-empty = Nimic aici încă

# A simple image editor (docs/plans/a-simple-image-editor.md): the button in the bar, the row under it, and what it says.
viewer-edit = Modifică
viewer-edit-turn-left = Rotește la stânga
viewer-edit-turn-right = Rotește la dreapta
viewer-edit-flip-sideways = Oglindește pe orizontală
viewer-edit-flip-over = Oglindește pe verticală
viewer-edit-crop = Decupează
viewer-edit-brightness = Luminozitate
viewer-edit-contrast = Contrast
viewer-edit-saturation = Saturație
# How much of a colour the image has, 100 being as it is.
viewer-edit-percent = { $percent } %
# Puts one slider back at 100 %.
viewer-edit-as-it-was = Resetează
viewer-edit-start-again = Ia-o de la capăt
viewer-edit-keep = Păstrează ca fișier nou
# Where the image edited is the picture of an element, which the edited image takes the place of.
viewer-edit-keep-in-place = Păstrează
# The size the crop cuts to, of the size of the whole: "Cut to 800 × 600 of 1600 × 1200".
viewer-edit-cut-to = Decupată la { $width } × { $height } din { $fullWidth } × { $fullHeight }
viewer-edit-leave-title = Ieșiți fără să păstrați?
viewer-edit-leave = Ieși
viewer-edit-kept = Păstrată ca { $name }
viewer-edit-not-kept = Imaginea modificată nu s-a putut păstra
viewer-edit-not-opened = Imaginea nu s-a putut deschide pentru modificare
viewer-edit-too-large-title = Prea mare ca să fie modificată
viewer-edit-too-large-message = Imaginea are peste { $most } MB, cât poate avea cel mult o imagine. Se poate face o copie micșorată, care să fie modificată în locul ei.
viewer-edit-make-smaller = Fă o copie micșorată

# Sources in tabs, bookmarks in a file (docs/plans/sources-in-tabs-bookmarks-and-the-scrolling-of-pages.md).
viewer-tabs = File
viewer-tab-add = Adaugă un fișier…
viewer-tab-add-title = Adaugă fișiere la file
viewer-tab-menu = Meniul filei
viewer-tab-close = Închide fila
viewer-tab-close-others = Închide celelalte file
viewer-tab-again = Deschide din nou într-o filă nouă
viewer-tab-in-library = Arată în Fișiere
viewer-tab-gone = Nu mai este printre fișierele dumneavoastră
viewer-tabs-none = Niciun fișier aici încă
# The tooltip of the document's name in the cell of a file side.
viewer-sources-of = Filele documentului { $name }
viewer-places = Semne de carte și cuprins
viewer-bookmark-here = Adaugă un semn de carte
viewer-bookmarks = Semne de carte
viewer-bookmarks-none = Niciun semn de carte încă
# The default name of a bookmark, and the small page said beside one.
viewer-bookmark-page = Pagina { $label }
viewer-bookmark-name = Numele semnului de carte
viewer-bookmark-rename = Redenumește
viewer-bookmark-remove = Scoate
viewer-bookmark-not-kept = Semnele de carte nu s-au putut păstra
viewer-contents = Cuprins
viewer-contents-none = Fără cuprins

# The tabs opened, files by their references, a file read in the library (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
viewer-back = Înapoi

# Printing (docs/plans/printing.md, record 0075).
# The button in the bar of a file, and in the dialog of its pages, that prints.
viewer-print = Tipărește…
# The dialog that asks which pages of a PDF to print, before they are drawn.
viewer-print-pages = Pagini de tipărit
viewer-print-all = { $count ->
    [one] Singura pagină
    [few] Toate cele { $count } pagini
   *[other] Toate cele { $count } de pagini
}
# "From [3] to [10]": the words around two fields of page numbers.
viewer-print-from = De la
viewer-print-to = până la
# Told while the pages are drawn for printing, before the system's dialog opens.
viewer-print-drawing = { $count ->
    [one] Se desenează o pagină pentru tipărire…
    [few] Se desenează { $count } pagini pentru tipărire…
   *[other] Se desenează { $count } de pagini pentru tipărire…
}
viewer-print-stop = Oprește
viewer-print-failed = Paginile nu s-au putut desena pentru tipărire

# The button in the bar: words selected are a new document in the Inbox; with none, a part of the page is marked with the pointer.
viewer-to-notebook = La Primite
# The pages while a part of one is being marked.
viewer-mark-part = Marchează o parte din pagină
# The menu at the button, where the file belongs to more than one reference.
viewer-to-notebook-which = Ce referință?

# An image split in two (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 4).
viewer-edit-split = Împarte
viewer-edit-split-line = Linie de împărțire
viewer-edit-split-order = Ordinea paginilor
viewer-edit-split-left-first = Pagina din stânga întâi
viewer-edit-split-right-first = Pagina din dreapta întâi
viewer-edit-cut-away = De tăiat
viewer-edit-cut-none = Nimic
viewer-edit-cut-little = Puțin
viewer-edit-cut-more = Mai mult
viewer-edit-keep-split = Păstrează ca două fișiere
# Where the image split is the picture of an element, which the two take the place of, each an element.
viewer-edit-keep-split-in-place = Păstrează ca două imagini
viewer-edit-split-kept = Imaginea este împărțită în două fișiere

# Straightening a crooked scan (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 7).
viewer-edit-straighten = Îndreaptă
viewer-edit-angle = { $degrees }°
viewer-edit-straighten-find = Găsește
viewer-edit-no-lines = Nu s-au găsit rânduri de text

# One edit kept for all the pictures that stand under one element (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, later stage 8): said where the element is not named (pictures-keep-all-under names it).
viewer-edit-keep-all = Păstrează pentru toate
