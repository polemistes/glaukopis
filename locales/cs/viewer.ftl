# A file of the library shown in a side of the window: its pages, its bar, and what can go wrong.

viewer-file = Soubor
# The page in view, of how many: "Page 3 of 271".
viewer-page-of = Stránka { $page } z { $count }
# The number the page has in print, where it differs from its count: shown after the count, small.
viewer-printed = ({ $label })
viewer-go-to-page = Přejít na stránku
viewer-fit-width = Na šířku okna
viewer-zoom-percent = { $percent } %
viewer-not-drawn = Tuto stránku nelze vykreslit: { $why }
viewer-not-found = Soubor už mezi vašimi soubory není.
viewer-locked = Soubor žádá heslo a nelze ho zobrazit.
viewer-not-shown = Tento typ souboru zde nelze zobrazit: otevřete ho v jiném programu.
viewer-loading = Otevírá se soubor…
# The zoom of an image, fitted: all of it seen, however small that makes it.
viewer-fit-image = Přizpůsobit oknu
# The field in which a zoom is written, in percent.
viewer-zoom-field = Přiblížení v procentech
viewer-zoom-choose = Zvolit přiblížení
viewer-files-menu = Soubory
viewer-files-search = Najít soubor
viewer-tree-empty = Zatím tu nic není

# A simple image editor (docs/plans/a-simple-image-editor.md): the button in the bar, the row under it, and what it says.
viewer-edit = Upravit
viewer-edit-turn-left = Otočit doleva
viewer-edit-turn-right = Otočit doprava
viewer-edit-flip-sideways = Převrátit vodorovně
viewer-edit-flip-over = Převrátit svisle
viewer-edit-crop = Oříznout
viewer-edit-brightness = Jas
viewer-edit-contrast = Kontrast
viewer-edit-saturation = Sytost
# How much of a colour the image has, 100 being as it is.
viewer-edit-percent = { $percent } %
# Puts one slider back at 100 %.
viewer-edit-as-it-was = Vrátit původní
viewer-edit-start-again = Začít znovu
viewer-edit-keep = Uchovat jako nový soubor
# Where the image edited is the picture of an element, which the edited image takes the place of.
viewer-edit-keep-in-place = Uchovat
# The size the crop cuts to, of the size of the whole: "Cut to 800 × 600 of 1600 × 1200".
viewer-edit-cut-to = Oříznuto na { $width } × { $height } z { $fullWidth } × { $fullHeight }
viewer-edit-leave-title = Odejít bez uchování?
viewer-edit-leave = Odejít
viewer-edit-kept = Uchováno jako { $name }
viewer-edit-not-kept = Upravený obrázek nelze uchovat
viewer-edit-not-opened = Obrázek nelze otevřít k úpravám
viewer-edit-too-large-title = Na úpravy příliš velký
viewer-edit-too-large-message = Obrázek je větší než { $most } MB, což je nejvíc, co obrázek smí mít. Místo něj lze vytvořit a upravit menší kopii.
viewer-edit-make-smaller = Vytvořit menší kopii

# Sources in tabs, bookmarks in a file (docs/plans/sources-in-tabs-bookmarks-and-the-scrolling-of-pages.md).
viewer-tabs = Karty
viewer-tab-add = Přidat soubor…
viewer-tab-add-title = Přidat soubory na karty
viewer-tab-menu = Nabídka karty
viewer-tab-close = Zavřít kartu
viewer-tab-close-others = Zavřít ostatní karty
viewer-tab-again = Otevřít znovu na nové kartě
viewer-tab-in-library = Zobrazit v Souborech
viewer-tab-gone = Už není mezi vašimi soubory
viewer-tabs-none = Zatím tu nejsou žádné soubory
# The tooltip of the document's name in the cell of a file side.
viewer-sources-of = Karty dokumentu „{ $name }“
viewer-places = Záložky a obsah
viewer-bookmark-here = Přidat záložku
viewer-bookmarks = Záložky
viewer-bookmarks-none = Zatím žádné záložky
# The default name of a bookmark, and the small page said beside one.
viewer-bookmark-page = Stránka { $label }
viewer-bookmark-name = Název záložky
viewer-bookmark-rename = Přejmenovat
viewer-bookmark-remove = Odebrat
viewer-bookmark-not-kept = Záložky nelze uchovat
viewer-contents = Obsah
viewer-contents-none = Bez obsahu

# The tabs opened, files by their references, a file read in the library (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
viewer-back = Zpět

# Printing (docs/plans/printing.md, record 0075).
# The button in the bar of a file, and in the dialog of its pages, that prints.
viewer-print = Tisknout…
# The dialog that asks which pages of a PDF to print, before they are drawn.
viewer-print-pages = Stránky k tisku
viewer-print-all = { $count ->
    [one] Jediná stránka
    [few] Všechny { $count } stránky
   *[other] Všech { $count } stránek
}
# "From [3] to [10]": the words around two fields of page numbers.
viewer-print-from = Od
viewer-print-to = do
# Told while the pages are drawn for printing, before the system's dialog opens.
viewer-print-drawing = { $count ->
    [one] Jedna stránka se připravuje k tisku…
    [few] { $count } stránky se připravují k tisku…
   *[other] { $count } stránek se připravuje k tisku…
}
viewer-print-stop = Zastavit
viewer-print-failed = Stránky nelze připravit k tisku

# The button in the bar: words selected are a new document in the Inbox; with none, a part of the page is marked with the pointer.
viewer-to-notebook = Do Příchozích
# The pages while a part of one is being marked.
viewer-mark-part = Označte část stránky
# The menu at the button, where the file belongs to more than one reference.
viewer-to-notebook-which = Který záznam?

# An image split in two (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 4).
viewer-edit-split = Rozdělit
viewer-edit-split-line = Dělicí čára
viewer-edit-split-order = Pořadí stránek
viewer-edit-split-left-first = Nejprve levá stránka
viewer-edit-split-right-first = Nejprve pravá stránka
viewer-edit-cut-away = Odříznout
viewer-edit-cut-none = Nic
viewer-edit-cut-little = Trochu
viewer-edit-cut-more = Více
viewer-edit-keep-split = Uchovat jako dva soubory
# Where the image split is the picture of an element, which the two take the place of, each an element.
viewer-edit-keep-split-in-place = Uchovat jako dva obrázky
viewer-edit-split-kept = Obrázek je rozdělen do dvou souborů

# Straightening a crooked scan (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 7).
viewer-edit-straighten = Vyrovnat
viewer-edit-angle = { $degrees }°
viewer-edit-straighten-find = Najít
viewer-edit-no-lines = Nenalezeny žádné řádky textu

# One edit kept for all the pictures that stand under one element (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, later stage 8): said where the element is not named (pictures-keep-all-under names it).
viewer-edit-keep-all = Uchovat pro všechny
