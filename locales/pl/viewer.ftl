# A file of the library shown in a side of the window: its pages, its bar, and what can go wrong.

viewer-file = Plik
# The page in view, of how many: "Page 3 of 271".
viewer-page-of = Strona { $page } z { $count }
# The number the page has in print, where it differs from its count: shown after the count, small.
viewer-printed = ({ $label })
viewer-go-to-page = Przejdź do strony
viewer-fit-width = Dopasuj do szerokości
viewer-zoom-percent = { $percent }%
viewer-not-drawn = Nie udało się narysować tej strony: { $why }
viewer-not-found = Tego pliku nie ma już wśród twoich plików.
viewer-locked = Plik wymaga hasła i nie da się go pokazać.
viewer-not-shown = Plików tego typu nie da się tu pokazać: otwórz go w innym programie.
viewer-loading = Otwieranie pliku…
# The zoom of an image, fitted: all of it seen, however small that makes it.
viewer-fit-image = Dopasuj do widoku
# The field in which a zoom is written, in percent.
viewer-zoom-field = Powiększenie, w procentach
viewer-zoom-choose = Wybierz powiększenie
viewer-files-menu = Pliki
viewer-files-search = Znajdź plik
viewer-tree-empty = Nic tu jeszcze nie ma

# A simple image editor (docs/plans/a-simple-image-editor.md): the button in the bar, the row under it, and what it says.
viewer-edit = Edytuj
viewer-edit-turn-left = Obróć w lewo
viewer-edit-turn-right = Obróć w prawo
viewer-edit-flip-sideways = Odbij w poziomie
viewer-edit-flip-over = Odbij w pionie
viewer-edit-crop = Kadruj
viewer-edit-brightness = Jasność
viewer-edit-contrast = Kontrast
viewer-edit-saturation = Nasycenie
# How much of a colour the image has, 100 being as it is.
viewer-edit-percent = { $percent } %
# Puts one slider back at 100 %.
viewer-edit-as-it-was = Przywróć
viewer-edit-start-again = Zacznij od nowa
viewer-edit-keep = Zachowaj jako nowy plik
# Where the image edited is the picture of an element, which the edited image takes the place of.
viewer-edit-keep-in-place = Zachowaj
# The size the crop cuts to, of the size of the whole: "Cut to 800 × 600 of 1600 × 1200".
viewer-edit-cut-to = Przycięcie do { $width } × { $height } z { $fullWidth } × { $fullHeight }
viewer-edit-leave-title = Wyjść bez zachowania?
viewer-edit-leave = Wyjdź
viewer-edit-kept = Zachowano jako { $name }
viewer-edit-not-kept = Nie udało się zachować edytowanego obrazu
viewer-edit-not-opened = Nie udało się otworzyć obrazu do edycji
viewer-edit-too-large-title = Za duży do edycji
viewer-edit-too-large-message = Obraz ma więcej niż { $most } MB, a tyle najwyżej może mieć obraz. Zamiast niego można zrobić i edytować mniejszą kopię.
viewer-edit-make-smaller = Zrób mniejszą kopię

# Sources in tabs, bookmarks in a file (docs/plans/sources-in-tabs-bookmarks-and-the-scrolling-of-pages.md).
viewer-tabs = Karty
viewer-tab-add = Dodaj plik…
viewer-tab-add-title = Dodaj pliki do kart
viewer-tab-menu = Menu karty
viewer-tab-close = Zamknij kartę
viewer-tab-close-others = Zamknij pozostałe karty
viewer-tab-again = Otwórz jeszcze raz w nowej karcie
viewer-tab-in-library = Pokaż w Plikach
viewer-tab-gone = Nie ma go już wśród twoich plików
viewer-tabs-none = Nie ma tu jeszcze plików
# The tooltip of the document's name in the cell of a file side.
viewer-sources-of = Karty dokumentu „{ $name }”
viewer-places = Zakładki i spis treści
viewer-bookmark-here = Dodaj zakładkę
viewer-bookmarks = Zakładki
viewer-bookmarks-none = Nie ma jeszcze zakładek
# The default name of a bookmark, and the small page said beside one.
viewer-bookmark-page = Strona { $label }
viewer-bookmark-name = Nazwa zakładki
viewer-bookmark-rename = Zmień nazwę
viewer-bookmark-remove = Usuń
viewer-bookmark-not-kept = Nie udało się zachować zakładek
viewer-contents = Spis treści
viewer-contents-none = Bez spisu treści

# The tabs opened, files by their references, a file read in the library (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
viewer-back = Wstecz

# Printing (docs/plans/printing.md, record 0075).
# The button in the bar of a file, and in the dialog of its pages, that prints.
viewer-print = Drukuj…
# The dialog that asks which pages of a PDF to print, before they are drawn.
viewer-print-pages = Strony do druku
viewer-print-all = { $count ->
    [one] Jedyna strona
    [few] Wszystkie { $count } strony
    [many] Wszystkie { $count } stron
   *[other] Wszystkie { $count } stron
}
# "From [3] to [10]": the words around two fields of page numbers.
viewer-print-from = Od
viewer-print-to = do
# Told while the pages are drawn for printing, before the system's dialog opens.
viewer-print-drawing = { $count ->
    [one] Rysowanie jednej strony do druku…
    [few] Rysowanie { $count } stron do druku…
    [many] Rysowanie { $count } stron do druku…
   *[other] Rysowanie { $count } stron do druku…
}
viewer-print-stop = Zatrzymaj
viewer-print-failed = Nie udało się narysować stron do druku

# The button in the bar: words selected are a new document in the Inbox; with none, a part of the page is marked with the pointer.
viewer-to-notebook = Do Skrzynki
# The pages while a part of one is being marked.
viewer-mark-part = Zaznacz część strony
# The menu at the button, where the file belongs to more than one reference.
viewer-to-notebook-which = Która pozycja?

# An image split in two (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 4).
viewer-edit-split = Podziel
viewer-edit-split-line = Linia podziału
viewer-edit-split-order = Kolejność stron
viewer-edit-split-left-first = Najpierw lewa strona
viewer-edit-split-right-first = Najpierw prawa strona
viewer-edit-cut-away = Odetnij
viewer-edit-cut-none = Nic
viewer-edit-cut-little = Trochę
viewer-edit-cut-more = Więcej
viewer-edit-keep-split = Zachowaj jako dwa pliki
# Where the image split is the picture of an element, which the two take the place of, each an element.
viewer-edit-keep-split-in-place = Zachowaj jako dwa obrazy
viewer-edit-split-kept = Obraz podzielono na dwa pliki

# Straightening a crooked scan (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 7).
viewer-edit-straighten = Wyprostuj
viewer-edit-angle = { $degrees }°
viewer-edit-straighten-find = Znajdź
viewer-edit-no-lines = Nie znaleziono wierszy tekstu

# One edit kept for all the pictures that stand under one element (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, later stage 8): said where the element is not named (pictures-keep-all-under names it).
viewer-edit-keep-all = Zachowaj dla wszystkich
