# A document: its view, the bar over it, what is done to elements, and
# the panels at the side with the references and the pictures.

project-list-unreadable = Nie udało się odczytać dokumentów

## The view of a document

project-open-failed = Nie udało się otworzyć dokumentu
# Shown under the words above when nothing more is known of why.
project-open-failed-detail = Nie udało się otworzyć dokumentu.
# Said in the place of a document that is not opened because a later version of Glaukopis has written in it, in a form of the texts this version does not know.
project-later = Ten dokument zapisała nowsza wersja Glaukopis. Zaktualizuj Glaukopis, aby go otworzyć.
# Said where a document has images or tables with captions as an earlier version wrote them.
project-earlier = Ten dokument jest taki, jak zapisała go wcześniejsza wersja Glaukopis, i nie został przekonwertowany, więc nie da się go otworzyć. Nic w nim nie zmieniono.
# The same on a phone, which converts nothing.
project-earlier-phone = Ten dokument zapisała wcześniejsza wersja Glaukopis. Najpierw otwórz go na komputerze.
# Asked at the start, before anything else is shown, where documents made by an earlier version of Glaukopis are on the computer: they are converted to this version, or the program is left with nothing changed. "Convert" and "Quit" are the two buttons of the question.
project-shaping-title = Dokumenty z wcześniejszej wersji
project-shaping-message = { $count ->
    [one] Jeden dokument powstał we wcześniejszej wersji Glaukopis. Zostanie teraz przekonwertowany do tej wersji, a taki, jaki był, pozostanie wśród swoich wcześniejszych wersji.
    [few] { $count } dokumenty powstały we wcześniejszej wersji Glaukopis. Zostaną teraz przekonwertowane do tej wersji, a każdy taki, jaki był, pozostanie wśród swoich wcześniejszych wersji.
    [many] { $count } dokumentów powstało we wcześniejszej wersji Glaukopis. Zostaną teraz przekonwertowane do tej wersji, a każdy taki, jaki był, pozostanie wśród swoich wcześniejszych wersji.
   *[other] { $count } dokumentów powstało we wcześniejszej wersji Glaukopis. Zostaną teraz przekonwertowane do tej wersji, a każdy taki, jaki był, pozostanie wśród swoich wcześniejszych wersji.
}
project-shaping-convert = Konwertuj
project-shaping-quit = Zakończ
# Said in the otherwise empty window at the start, while the documents are read to see whether any was made by an earlier version.
project-shaping-looking = Przeglądanie dokumentów
# Said in the otherwise empty window while the documents are converted: how many are done, of how many.
project-shaping-converting = Konwersja dokumentów: { $done } z { $count }
# Said in the otherwise empty window before the documents are converted, where the writer has more computers that are synchronized: what they have sent is fetched first. Beside it stands "Convert without waiting".
project-shaping-waiting = Czekanie na twoje inne komputery, by niczego z tego, co wysłały, nie pominąć
# Said after the converting, over a list of the names of the documents that could not be converted. "Try again" and "Go on" are the two buttons.
project-shaping-failed-title = { $count ->
    [one] Jednego dokumentu nie udało się przekonwertować
    [few] { $count } dokumentów nie udało się przekonwertować
    [many] { $count } dokumentów nie udało się przekonwertować
   *[other] { $count } dokumentów nie udało się przekonwertować
}
project-shaping-failed-message = { $count ->
    [one] Pozostaje taki, jaki był; przy jego otwarciu próba zostanie powtórzona.
    [few] Pozostają takie, jakie były; przy otwarciu każdego z nich próba zostanie powtórzona.
    [many] Pozostają takie, jakie były; przy otwarciu każdego z nich próba zostanie powtórzona.
   *[other] Pozostają takie, jakie były; przy otwarciu każdego z nich próba zostanie powtórzona.
}
project-shaping-go-on = Dalej
project-fetching = Pobieranie dokumentu
project-fetching-on-the-way = Jest w drodze z serwera.
project-not-saved = Niezapisane
# Said where a document that is shown no longer cannot be written to the disk.
project-kept-open = Nie udało się zapisać ostatnich zmian w „{ $name }”. Dokument pozostaje otwarty, aż zostaną zapisane.
project-redo = Ponów
project-view-this = Widok tego dokumentu
project-diagram = Diagram
project-text = Tekst
project-one-at-a-time = Po jednej
project-side-by-side = Widok podzielony
# The menu of the Split view button: what the second side shows.
project-beside-this = Ten element, jako diagram i tekst
project-beside-element = Inny element…
project-beside-project = Inny dokument…
project-beside-element-title = Obok: wybierz element
project-beside-show = Pokaż obok
project-beside-title = Obok: wybierz dokument
project-close-side = Zamknij widok
project-references = Pozycje
project-pictures = Obrazy
project-side-tabs = Co pokazuje panel dokumentu
project-between-maps = Między dwoma okienkami
project-between-pictures = Między okienkami a obrazami
project-between-references = Między okienkami a panelem dokumentu

## When the sharing ends from the other side

project-unshared = Dokument nie jest już udostępniony
project-unshared-this = Ten dokument nie jest już udostępniony
project-left-out = Nie jesteś już wśród współpracowników
project-unshared-unfetched = Nie został pobrany, więc na tym komputerze nie ma z niego nic.
project-unshared-not-removed = Dokument nie został pobrany i nie udało się go zdjąć z listy dokumentów
project-unshared-kept = Ten, kto go udostępniał, zdjął go z serwera. Zachowujesz dokument w obecnym stanie i możesz dalej pracować nad nim samodzielnie.
project-left-out-kept = Zachowujesz dokument w obecnym stanie i możesz dalej pracować nad nim samodzielnie. To, co inni napiszą od tej chwili, do ciebie nie dociera.
project-understood = Rozumiem

## Files dropped on the document

project-drop-picture = Upuść obraz na element, do którego należy
project-cited-in = { $count ->
    [one] Pozycja jest cytowana w „{ $name }”
    [few] { $count } pozycje są cytowane w „{ $name }”
    [many] { $count } pozycji jest cytowanych w „{ $name }”
   *[other] { $count } pozycji jest cytowanych w „{ $name }”
}
# As above, where the element has no name.
project-cited-in-element = { $count ->
    [one] Pozycja jest cytowana w tym elemencie
    [few] { $count } pozycje są cytowane w tym elemencie
    [many] { $count } pozycji jest cytowanych w tym elemencie
   *[other] { $count } pozycji jest cytowanych w tym elemencie
}

## The bar over a document: where one is, and what is done with the element in view

# The name of an element that has none.
project-untitled = Bez tytułu
project-where = Gdzie jesteś
# The tooltip of the crumb of the parent of the element in view, in the path over a side.
project-up-hint = W górę: „{ $name }” · Alt+Shift+strzałka w górę
# Up to the element over the one in view: the arrow before the path over a side, the item in the menu of the element in view, and the small round button by it in the diagram.
project-leave-map = W górę: „{ $name }”
# The owl before the name of the document itself, in the first pane: up to all the documents.
# The sign of a document, read aloud, where it is shared.
project-badge-shared = { $name }, udostępniany przez ciebie
project-badge-joined = { $name }, dołączony
# Said over the other pane while elements of one document are dragged over it.
project-copy-to-project = Kopiuj do dokumentu „{ $name }”
project-move-to-project = Przenieś do dokumentu „{ $name }”
project-document-into = Plik do niego…
# Where an element came from: its sources and what is known of it, from its menu (record 0142).
project-from = Skąd pochodzi…
project-from-title = Skąd pochodzi „{ $name }”
project-copied-to = Skopiowano do „{ $name }”
project-moved-to = Przeniesiono do „{ $name }”
project-other-projects = Inne dokumenty
project-send-failed = Nie udało się pisać w dokumencie „{ $project }”. Tutaj nic nie zmieniono.
project-send-no-element = Tego elementu nie ma już w tamtym dokumencie.

## What is done to elements, in the diagram and in the text

project-write-text = Pisz jego tekst
project-associate = Powiąż z…
project-leave-out = Nie drukuje się
# Of an element that is in no running text, and is printed where a box on the pages shows it: in its menu, and where it stands.
project-only-in-boxes = Tylko w ramkach
# Whether the element's name is printed as a heading: as the document says (by the level in Look), or said of the element.
project-printed = Nazwa jako nagłówek
project-printed-usual = Jak w dokumencie
project-printed-yes = Pokazana
project-printed-no = Niepokazana
# What an element is set as in its document, in place of what it is by where it stands: a level (Part, Chapter) or an other part (Preface).
project-set-as = Składaj jako
# Of the top of a project: a part is put in under it.
project-insert-part = Część
project-set-as-stands = Według położenia
project-set-as-levels = Poziomy
project-set-as-others = Inne części
project-set-as-more = Więcej…
project-set-as-own = Własna część…
project-set-as-own-title = Własna część
project-set-as-own-called = Nazwa
project-set-as-own-create = Utwórz
# Whether the name of an element has a number before it, as 2.1: as the document has it (by its type), or said of the element.
project-number = Numer
project-number-usual = Jak w dokumencie
project-number-yes = Z numerem
project-number-no = Bez numeru
# Copying or moving elements to the document itself, to one of its trees, or to another document.
project-copy-to = Kopiuj do
project-cut = Wytnij
project-join = Scal
project-joined = { $count ->
    [one] Scalono { $count } element
    [few] Scalono { $count } elementy
    [many] Scalono { $count } elementów
   *[other] Scalono { $count } elementów
}
project-cut-not-removed = To, co wycięto, zostało wklejone, ale nie udało się tego usunąć z dokumentu, z którego pochodzi
project-copy = Kopiuj
# Pasting what was copied under the element the menu is of.
project-paste-under = Wklej pod nim
project-move-to = Przenieś do
# Opening a dialog with the tree of the document, to choose where the elements go: first in Copy to and Move to.
project-choose-where = Wybierz miejsce…
# The title of the dialog that chooses where elements are copied to: the name of the one copied, or how many.
project-pick-copy-title = { $count ->
    [one] Kopiuj „{ $name }” do
    [few] Kopiuj { $count } elementy do
    [many] Kopiuj { $count } elementów do
   *[other] Kopiuj { $count } elementów do
}
project-pick-move-title = { $count ->
    [one] Przenieś „{ $name }” do
    [few] Przenieś { $count } elementy do
    [many] Przenieś { $count } elementów do
   *[other] Przenieś { $count } elementów do
}
# The buttons of the dialog, saying what will be done with the element chosen.
project-pick-copy = Kopiuj tutaj
project-pick-move = Przenieś tutaj
project-pick-find = Znajdź element po nazwie
project-pick-none = Żaden element tak się nie nazywa
# Why an element cannot be chosen, when it is hovered.
project-pick-itself = Element nie może trafić do samego siebie ani do tego, co pod nim
project-tidy-branch = Uporządkuj tę gałąź
project-place-automatically = Umieść automatycznie
project-itself-stays = Sam dokument zostaje
project-itself-stays-detail = Usuń dokument z listy.
# One element was deleted, with the elements that were under it.
project-deleted = { $under ->
    [0] Usunięto „{ $name }”
    [one] Usunięto „{ $name }” z { $under } elementem pod nim
    [few] Usunięto „{ $name }” z { $under } elementami pod nim
    [many] Usunięto „{ $name }” z { $under } elementami pod nim
   *[other] Usunięto „{ $name }” z { $under } elementami pod nim
}
project-deleted-many = { $count ->
    [one] Usunięto { $count } element
    [few] Usunięto { $count } elementy
    [many] Usunięto { $count } elementów
   *[other] Usunięto { $count } elementów
}

project-delete-busy-title = Ktoś tu pisze
# $names: those who are at what would be deleted, as a list.
project-delete-busy-message = { $names } { $count ->
    [one] pracuje
    [few] pracują
    [many] pracują
   *[other] pracują
} w tym, co zostałoby usunięte. To, co jest tam teraz pisane, przepadłoby razem z tym i nie dałoby się tego przywrócić.
project-delete-busy-confirm = Mimo to usuń

## An element, open for writing, and as it is shown when the pointer rests on it

project-element = Element
project-name-placeholder = Nazwa
project-write-here = Pisz tutaj. Wpisz @, by cytować.
project-words = { $count ->
    [one] { $count } słowo
    [few] { $count } słowa
    [many] { $count } słów
   *[other] { $count } słów
}
project-read-on = Dwuklik, by czytać dalej
project-left-out-of-document = Nie drukuje się

## The panels at the side: the references and the pictures

# The two choices of the references: those the document cites anywhere in it, or every one of the library.
project-references-cited = Cytowane
# The two choices of the images: those the texts of the document show, or every one of the library.
project-pictures-used = Użyte
# The second choice of both lists.
project-all = Wszystkie
project-nothing-found = Nic nie znaleziono
project-edit-reference = Edytuj pozycję…
# The label of the plus that opens the menu of adding references: a new one, or from files and text.
project-add-references = Dodaj pozycje
project-which-references = Które pozycje
project-search-references = Szukaj pozycji
project-library-empty = Nie ma jeszcze pozycji
project-library-empty-hint = Dodaj pozycję albo importuj te, które masz.
project-no-references = Nie ma jeszcze pozycji
project-no-references-hint = To, co cytujesz podczas pisania, jest tu wymienione. By cytować, wybierz Cytuj nad tekstem albo wpisz @.
project-cited-in-heading = Cytowana w
project-not-cited = Niecytowana w tym dokumencie.
project-references-drag = Przeciągnij pozycję do tekstu, by ją tam zacytować, albo na element, by zacytować ją na końcu jego tekstu.
# The count is of the references the document cites that the library lacks.
project-references-foreign = { $count ->
    [one] Wśród twoich pozycji brakuje { $count } z tego dokumentu.
    [few] Wśród twoich pozycji brakuje { $count } z tego dokumentu.
    [many] Wśród twoich pozycji brakuje { $count } z tego dokumentu.
   *[other] Wśród twoich pozycji brakuje { $count } z tego dokumentu.
}
project-open-picture = Otwórz…
project-put-into-text = Wstaw do tekstu
project-add-pictures = Dodaj obrazy z plików
project-which-pictures = Które obrazy
project-search-pictures = Szukaj obrazów
project-a-picture = Obraz
project-not-on-computer = Nie ma na tym komputerze
# An image whose file has no Description (files.ftl): its caption, which stands in the text, is another thing.
project-nothing-said = Bez opisu
project-no-pictures = Nie ma jeszcze obrazów
project-no-pictures-hint = Tu są wymienione obrazy z tekstów dokumentu. Wszystkie obrazy spośród twoich plików znajdziesz pod „Wszystkie”.
project-pictures-drag = Przeciągnij obraz do tekstu, by go tam wstawić, albo na element, by wstawić go na końcu jego tekstu.
# The count is of the images that are used and are not among the files of this computer.
project-pictures-absent-project = { $count ->
    [one] Na tym komputerze brakuje { $count } z tego dokumentu.
    [few] Na tym komputerze brakuje { $count } z tego dokumentu.
    [many] Na tym komputerze brakuje { $count } z tego dokumentu.
   *[other] Na tym komputerze brakuje { $count } z tego dokumentu.
}

## Shared by the diagram and the text

# A count of elements that stands alone, as a label of what is dragged.
project-elements = { $count ->
    [one] { $count } element
    [few] { $count } elementy
    [many] { $count } elementów
   *[other] { $count } elementów
}
# One of the others who work on a shared document is at an element.
project-other-here = { $name } jest tutaj
project-link-placeholder = Słowa
project-link-label = Słowa powiązania
# The menu of an association, in the diagram and in the margin of the text.
project-link-arrow = Strzałka
project-link-arrow-none = Brak
# An arrow that points at the element named.
project-link-arrow-to = Do „{ $name }”
project-link-arrow-both = W obie strony
project-link-colour = Kolor
project-link-colour-none = Brak

## A copy and its original.
copy-title = Kopia i jej oryginał
copy-from = Skopiowano z „{ $name }”
copy-original-changed = Oryginał zmienił się od skopiowania albo od chwili, gdy ostatnio to oglądano.
copy-original-same = Oryginał jest taki, jaki był przy kopiowaniu.
copy-original-unknown = Nie wiadomo, czy oryginał zmienił się od skopiowania: kopia powstała, zanim zaczęto to zapisywać.
copy-original-gone = Oryginału już nie ma.
copy-how-shown = Poniżej przekreślone jest to, co ma tylko oryginał, a oznaczone to, co ma tylko ta kopia.
copy-alike = Ich nazwy i teksty są takie same. Mogą się różnić tym, co nie jest słowami: cytowaniami, obrazami, wyróżnieniami.
copy-only-original = Tylko w oryginale
copy-only-copy = Tylko w tej kopii
copy-go = Przejdź do oryginału
copy-seen = Zachowaj tę kopię, jak jest
copy-take = Weź nazwę i tekst oryginału
copy-changed-mark = Oryginał zmienił się od skopiowania
copy-compare = Porównaj z oryginałem…
copy-copied-from = Skopiowano z „{ $name }”
copy-copied-from-changed = Skopiowano z „{ $name }”, a tam coś się od tego czasu zmieniło

## How far the writing of an element has come, as its writer says.
status = Stan
status-idea = Pomysł
status-draft = Szkic
status-done = Gotowe
status-none = Bez stanu
# Of an element, where its status is shown: "Draft · 340 words".
status-of = { $status } · { $count ->
    [one] { $count } słowo
    [few] { $count } słowa
    [many] { $count } słów
   *[other] { $count } słów
}
status-count-idea = { $count ->
    [one] { $count } pomysł
    [few] { $count } pomysły
    [many] { $count } pomysłów
   *[other] { $count } pomysłów
}
status-count-draft = { $count ->
    [one] { $count } szkic
    [few] { $count } szkice
    [many] { $count } szkiców
   *[other] { $count } szkiców
}
status-count-done = { $count ->
    [one] { $count } gotowy
    [few] { $count } gotowe
    [many] { $count } gotowych
   *[other] { $count } gotowych
}
# The words of the drafts and of what is done, in a document.
status-words-written = { $count ->
    [one] { $count } słowo napisane
    [few] { $count } słowa napisane
    [many] { $count } słów napisanych
   *[other] { $count } słów napisanych
}
status-progress = Postęp

## The path over each side, and the sides (stage 4 of the list, the path and the window as it was left)
# The chevron at the start of a path, which opens the menu of all documents.
# The crumb … in a path too long for its cell, whose menu has the crumbs hidden behind it.
project-path-hidden = Więcej ze ścieżki
project-switch-sides = Zamień okienka miejscami

## Stage 3 of the sides, the panes and the bars (agent "bars")
project-bar-document = Dokument
project-badge-offline = serwer jest nieosiągalny
project-badge-refused = serwer nie przyjmuje ostatnich zmian

## Export and print from the bar of a side (record 0091)
# The buttons in the bar of a side that print and export its document, whether the typesetting pane is open or not.
project-bar-print = Drukuj…
project-bar-export = Eksportuj…
# Beside Print… in More: the document printed as a booklet, the pages two to a sheet, folded and stapled.
project-bar-print-booklet = Drukuj jako broszurę…
# Told at once when a document is printed with the typesetting pane closed, while the pages are set.
project-print-setting = Składanie stron…

## Fewer words, stage 2 (agent "chrome")

project-add-child = Dodaj element pod tym
project-add-sibling = Dodaj element obok
project-delete-promote = Usuń, a podelementy przenieś wyżej
# An element deleted, and what is under its name kept: the text at the end of what stands before it,
# the sub-elements one level up.
project-delete-keep-text = Usuń, zachowaj tekst
project-delete-keep-all = Usuń, zachowaj tekst i podelementy
project-delete-with = Usuń razem z podelementami

## A file shown in a side of the window (2026-10-26).

project-show-file = Pokaż plik
# Where a work has several files: one item for each, by its name.
project-show-file-named = Pokaż „{ $name }”
# Over the document pane while the side that has the focus shows a file: the document is that of the other side.
project-document-of-other = Dokument z drugiego okienka

# One place for files (ADR 0070): what the list of all the images says where there are none.
project-library-no-images = Wśród twoich plików nie ma obrazów
project-library-no-images-hint = Dodaj obrazy z plików albo upuść je na tekst.

# The tabs opened (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
project-beside-tabs = Karty dokumentu
project-beside-surface = Plansza

# An element that is typeset by itself, with pages of its own.
# In the menu of an element; checked on one that is, where choosing it turns it off, and grey at the top, which always is.
project-make-document = Skład od tego miejsca
# In the same menu: what is written in a new box on the pages goes in this element. Checked where it does.
project-new-texts-here = Nowe teksty tutaj
# The sign of such an element, in the path, the list and the diagram.
project-the-document = Skład od tego miejsca
