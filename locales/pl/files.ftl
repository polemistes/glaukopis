# The files of the library, images among them: in folders of their own,
# each file belonging to no reference, to one or to several. The view stands
# in the library's place.

files-title = Pliki
files-all = Wszystkie pliki
files-file = Plik
files-unread = Nie udało się odczytać plików
files-count = { $count ->
    [one] { $count } plik
    [few] { $count } pliki
    [many] { $count } plików
   *[other] { $count } plików
}
files-shown-of = { $shown } z { $count ->
    [one] { $count } pliku
    [few] { $count } plików
    [many] { $count } plików
   *[other] { $count } plików
}
files-selected-of = Zaznaczono { $selected } z { $count }
files-selected = { $count ->
    [one] Zaznaczono { $count } plik
    [few] Zaznaczono { $count } pliki
    [many] Zaznaczono { $count } plików
   *[other] Zaznaczono { $count } plików
}

## The types of files (a type, never a kind: kind is a paragraph's and a run of words').

files-kind = Typ pliku
files-kind-pdf = PDF
files-kind-picture = Obraz
files-kind-document = Plik tekstowy
files-kind-font = Czcionka
files-kind-other = Inny plik

## Taking in.

files-add = Dodaj pliki…
files-add-title = Dodaj pliki
files-add-folder = Dodaj folder…
files-add-folder-title = Dodaj folder
files-more = Więcej sposobów dodawania
files-taking-in = { $count ->
    [one] Przyjmowanie pliku…
    [few] Przyjmowanie { $count } plików i folderów…
    [many] Przyjmowanie { $count } plików i folderów…
   *[other] Przyjmowanie { $count } plików i folderów…
}
files-taking-in-progress = Przyjmowanie { $done } z { $count }: { $name }
files-taken-in = { $count ->
    [one] Przyjęto jeden plik
    [few] Przyjęto { $count } pliki
    [many] Przyjęto { $count } plików
   *[other] Przyjęto { $count } plików
}
files-same = { $count ->
    [one] { $count } już tu był
    [few] { $count } już tu były
    [many] { $count } już tu było
   *[other] { $count } już tu było
}
files-folders-made = { $count ->
    [one] utworzono jeden folder
    [few] utworzono { $count } foldery
    [many] utworzono { $count } folderów
   *[other] utworzono { $count } folderów
}
files-problems = { $count ->
    [one] jednego nie udało się odczytać
    [few] { $count } nie udało się odczytać
    [many] { $count } nie udało się odczytać
   *[other] { $count } nie udało się odczytać
}
files-taken-none = Niczego nie przyjęto
files-take-in-failed = Nie udało się przyjąć plików

## Empty, searched and filtered.

files-empty = Nie ma jeszcze plików
files-empty-text = Dodaj pliki lub folder albo upuść je tutaj. Przechowywane są pliki każdego typu, a folder zachowuje foldery, które zawiera.
files-folder-empty = W tym folderze nic nie ma
files-folder-empty-text = Upuść tu pliki albo przeciągnij je tu z innego folderu.
files-search = Szukaj plików
files-search-in = Szukaj w folderze „{ $name }”
files-search-clear = Wyczyść szukanie
files-nothing-found = Nic nie znaleziono
files-nothing-found-text = Żaden plik nie ma tych słów w nazwie ani w swojej pozycji.
files-nothing-passes = Żaden plik tutaj nie przechodzi przez filtry.
files-filters = Filtr
files-filters-on = { $count ->
    [one] Filtr: jeden włączony
    [few] Filtr: { $count } włączone
    [many] Filtr: { $count } włączonych
   *[other] Filtr: { $count } włączonych
}
files-filter-kind = Typ
files-filter-all = Wszystkie typy
files-filter-pdf = Pliki PDF
files-filter-picture = Obrazy
files-filter-document = Pliki tekstowe
files-filter-font = Czcionki
files-filter-other = Inne pliki
files-filter-unassigned = Tylko nieprzydzielone
files-filter-search-all = Szukaj we wszystkich folderach
# A row of a type over the folders, with no file of it.
files-type-empty = Nie ma plików tego typu
files-filter-clear = Wyczyść filtry
files-sort = Sortuj
files-sort-name = Według nazwy
files-sort-reference = Według pozycji
files-sort-added = Według daty dodania
files-sort-size = Według rozmiaru
# Which way the files are sorted, in the menu of Sort under what they are sorted by: the words fit what that is.
files-sort-a-z = Od A do Z
files-sort-z-a = Od Z do A
files-sort-newest = Od najnowszych
files-sort-oldest = Od najstarszych
files-sort-largest = Od największych
files-sort-smallest = Od najmniejszych
files-sort-pdfs-first = Najpierw PDF
files-sort-others-first = Najpierw inne pliki

## The list.

files-no-reference = Bez pozycji
files-missing = brakuje
files-reveal = Pokaż w menedżerze plików
files-move = Przenieś…
files-move-to = Przenieś do
files-move-failed = Nie udało się przenieść pliku
files-at-top = Najwyższy poziom

## Folders.

files-folders = Foldery
files-folders-hint = Foldery utrzymują pliki w porządku: każdy plik ma jedno miejsce. Dodany folder zachowuje foldery, które zawiera.
files-folder-new = Nowy folder
files-folder-new-in = Nowy folder w folderze „{ $name }”
files-folder-new-inside = Nowy folder wewnątrz
files-folder-name = Nazwa folderu
files-folder-name-failed = Nie udało się nadać folderowi nazwy
files-folder-move-to = Przenieś do
files-folder-to-top = Na najwyższy poziom
files-folder-move-failed = Nie udało się przenieść folderu
files-folder-expand = Rozwiń
files-folder-collapse = Zwiń
files-folder-delete = Usuń folder
files-folder-delete-title = Usunąć folder „{ $name }”?
files-folder-delete-empty = Folder jest pusty.
files-folder-delete-subfolders = { $count ->
    [one] Folder zawiera jeden podfolder. Co ma się z nim stać?
    [few] Folder zawiera { $count } podfoldery. Co ma się z nimi stać?
    [many] Folder zawiera { $count } podfolderów. Co ma się z nimi stać?
   *[other] Folder zawiera { $count } podfolderów. Co ma się z nimi stać?
}
files-folder-move-up = Przenieś o poziom wyżej
files-folder-delete-all-under = Usuń wszystkie foldery pod tym
files-folder-delete-files = { $count ->
    [one] Folder zawiera jeden plik. Co ma się z nim stać?
    [few] Folder zawiera { $count } pliki. Co ma się z nimi stać?
    [many] Folder zawiera { $count } plików. Co ma się z nimi stać?
   *[other] Folder zawiera { $count } plików. Co ma się z nimi stać?
}
files-folder-delete-files-under = { $count ->
    [one] Folder i foldery pod nim zawierają jeden plik. Co ma się z nim stać?
    [few] Folder i foldery pod nim zawierają { $count } pliki. Co ma się z nimi stać?
    [many] Folder i foldery pod nim zawierają { $count } plików. Co ma się z nimi stać?
   *[other] Folder i foldery pod nim zawierają { $count } plików. Co ma się z nimi stać?
}
# Said after the question above, where files to be deleted belong to references.
files-folder-delete-files-assigned = { $count ->
    [one] Jeden z nich należy do pozycji, która by go straciła.
    [few] { $count } z nich należą do pozycji, które by je straciły.
    [many] { $count } z nich należy do pozycji, które by je straciły.
   *[other] { $count } z nich należy do pozycji, które by je straciły.
}
files-folder-files-to-parent = Umieść w folderze nadrzędnym
files-folder-files-delete = Usuń
files-folder-delete-failed = Nie udało się usunąć folderu

## The pane of a file.

files-name = Nazwa
files-references = Pozycje
files-unassigned = Nieprzydzielony: plik nie należy do żadnej pozycji.
files-assign = Przydziel do pozycji…
files-assign-title = Przydziel „{ $name }” do pozycji
files-assign-failed = Nie udało się przydzielić pliku
files-unassign = Odłącz od pozycji „{ $name }”
files-unassign-failed = Nie udało się odłączyć pliku od pozycji
files-about = Szczegóły pliku
files-size = Rozmiar pliku
files-pages = Strony
# $text is one of the three below.
files-pdf-pages = { $count ->
    [one] { $count } strona · { $text }
    [few] { $count } strony · { $text }
    [many] { $count } stron · { $text }
   *[other] { $count } stron · { $text }
}
files-pdf-has-text = ma tekst
files-pdf-no-text = bez tekstu
# Shown as the pages of a PDF that could not be looked at; the reason is what the reading said.
files-pdf-unread = nie udało się odczytać: { $reason }
files-pdf-some-text = { $count ->
    [one] jedna strona bez tekstu
    [few] { $count } strony bez tekstu
    [many] { $count } stron bez tekstu
   *[other] { $count } stron bez tekstu
}
files-added = Dodano
files-origin = Pochodzenie
files-searchable = Uczyń przeszukiwalnym…
files-read-into = Importuj jego tekst…
files-read-text = Odczytaj tekst…
# A copy of an image without what the file says of itself: where and when a
# photograph was taken, with what, and by whom.
files-without-details = Kopiuj bez metadanych
files-without-details-done = Zachowano jako { $name }
files-without-details-nothing = Nie ma metadanych do usunięcia
files-without-details-failed = Nie udało się usunąć metadanych
files-bring-in = Wczytaj jako elementy…
files-rename-failed = Nie udało się zmienić nazwy pliku

## Removing.

files-remove = Usuń
files-remove-title = Usunąć „{ $name }”?
files-remove-message = Plik zostanie usunięty.
files-remove-message-assigned = { $count ->
    [one] Plik należy do pozycji { $names }, która go traci. Zostanie usunięty.
    [few] Plik należy do { $count } pozycji, { $names }, które go tracą. Zostanie usunięty.
    [many] Plik należy do { $count } pozycji, { $names }, które go tracą. Zostanie usunięty.
   *[other] Plik należy do { $count } pozycji, { $names }, które go tracą. Zostanie usunięty.
}
files-remove-many-title = { $count ->
    [one] Usunąć { $count } plik?
    [few] Usunąć { $count } pliki?
    [many] Usunąć { $count } plików?
   *[other] Usunąć { $count } plików?
}
files-remove-many-message = Pliki zostaną usunięte.
files-remove-many-assigned = { $count ->
    [one] Jeden z nich należy do pozycji, która go traci. Pliki zostaną usunięte.
    [few] { $count } z nich należą do pozycji, które je tracą. Pliki zostaną usunięte.
    [many] { $count } z nich należy do pozycji, które je tracą. Pliki zostaną usunięte.
   *[other] { $count } z nich należy do pozycji, które je tracą. Pliki zostaną usunięte.
}
files-remove-failed = Nie udało się usunąć pliku
# Said in the question where removing the files leaves folders empty; folders empty before are not counted.
files-remove-folders-left = { $count ->
    [one] Jeden folder zostanie przez to pusty.
    [few] { $count } foldery zostaną przez to puste.
    [many] { $count } folderów zostanie przez to pustych.
   *[other] { $count } folderów zostanie przez to pustych.
}
files-remove-with-folders = Usuń razem z pustymi folderami
files-remove-keep-folders = Usuń, zachowaj foldery
files-removing = { $count ->
    [one] Usuwanie { $count } pliku…
    [few] Usuwanie { $count } plików…
    [many] Usuwanie { $count } plików…
   *[other] Usuwanie { $count } plików…
}
files-removed = { $count ->
    [0] Nie usunięto żadnego pliku
    [one] Usunięto jeden plik
    [few] Usunięto { $count } pliki
    [many] Usunięto { $count } plików
   *[other] Usunięto { $count } plików
}
files-removed-folders = { $count ->
    [one] a z nimi jeden pusty folder
    [few] a z nimi { $count } puste foldery
    [many] a z nimi { $count } pustych folderów
   *[other] a z nimi { $count } pustych folderów
}
# When references are deleted: their files go too, unless another reference has them.
files-remove-with-files = Usuń razem z plikami

## Choosing a reference.

files-choose-reference = Wybierz pozycję
files-choose-search = Szukaj według autora, tytułu lub roku
files-choose-references = Pozycje
files-choose-none = Żadna pozycja nie ma tych słów.
files-choose-empty = Nie masz jeszcze pozycji.
files-choose-more = … i jeszcze { $count }: szukaj, by je znaleźć
files-choose-files = Pliki
files-choose-files-search = Szukaj według nazwy albo dzieła, do którego plik należy
files-choose-files-none = Nie ma pasujących plików
files-choose-add = { $count ->
    [0] Dodaj pliki
    [one] Dodaj jeden plik
    [few] Dodaj { $count } pliki
    [many] Dodaj { $count } plików
   *[other] Dodaj { $count } plików
}
files-added-to = { $count ->
    [one] Dodano jeden plik do pozycji „{ $title }”
    [few] Dodano { $count } pliki do pozycji „{ $title }”
    [many] Dodano { $count } plików do pozycji „{ $title }”
   *[other] Dodano { $count } plików do pozycji „{ $title }”
}
files-choose-new = Nowa pozycja…
files-choose = Wybierz

## Nothing selected.

files-none-selected = Nie zaznaczono pliku
files-none-selected-text = Zaznacz plik, by zobaczyć jego szczegóły.
# $name is the folder in view, or “All files”.
files-tally = { $name }: { $count ->
    [one] jeden plik
    [few] { $count } pliki
    [many] { $count } plików
   *[other] { $count } plików
}, bez pozycji: { $unassigned }

## The going-through: files given to their references.

files-go-through-head = Przydziel pliki do pozycji…
files-go-through-chosen = { $count ->
    [one] Przejrzyj go…
    [few] Przejrzyj te { $count }…
    [many] Przejrzyj te { $count }…
   *[other] Przejrzyj te { $count }…
}
files-go-through-nothing = Każdy plik tutaj należy do jakiejś pozycji
files-folder-go-through = Przejrzyj nieprzydzielone pliki…
# The bar at the head of the files, while files of the folder in view belong to no reference.
files-unassigned-here = { $count ->
    [one] Jeden plik tutaj nie należy do żadnej pozycji.
    [few] { $count } pliki tutaj nie należą do żadnej pozycji.
    [many] { $count } plików tutaj nie należy do żadnej pozycji.
   *[other] { $count } plików tutaj nie należy do żadnej pozycji.
}
files-unassigned-go = Przejrzyj je…
files-unassigned-hide = Ukryj to
files-going-title = Przydziel pliki do pozycji
files-going-subtitle = { $count ->
    [one] Jeden plik
    [few] { $count } pliki
    [many] { $count } plików
   *[other] { $count } plików
}
files-going-finding = { $count ->
    [one] Ustalanie, czym jest plik…
    [few] Ustalanie, czym są { $count } pliki…
    [many] Ustalanie, czym jest { $count } plików…
   *[other] Ustalanie, czym jest { $count } plików…
}
files-going-progress = { $done } z { $count }: { $name }
files-going-finding-hint = W każdym pliku szuka się identyfikatora i tytułu, czyta się jego nazwę, a pierwszą stronę porównuje się z twoimi pozycjami. To, co ustalono, jest pamiętane, póki program jest otwarty.
files-going-stop = Zatrzymaj
files-going-failed = Nie udało się ustalić, czym są pliki
files-going-all-certain = { $count ->
    [one] Znaleziony na pewno:
    [few] Wszystkie { $count } znalezione na pewno:
    [many] Wszystkie { $count } znalezione na pewno:
   *[other] Wszystkie { $count } znalezione na pewno:
}
files-going-all-probable = { $count ->
    [one] Znaleziony prawdopodobnie:
    [few] Wszystkie { $count } znalezione prawdopodobnie:
    [many] Wszystkie { $count } znalezione prawdopodobnie:
   *[other] Wszystkie { $count } znalezione prawdopodobnie:
}
files-going-all-new = { $count ->
    [one] Nowy, z serwisów:
    [few] Wszystkie { $count } nowe, z serwisów:
    [many] Wszystkie { $count } nowe, z serwisów:
   *[other] Wszystkie { $count } nowe, z serwisów:
}
files-going-all-nothing = { $count ->
    [one] Ten, dla którego nic nie znaleziono:
    [few] Te { $count }, dla których nic nie znaleziono:
    [many] Te { $count }, dla których nic nie znaleziono:
   *[other] Te { $count }, dla których nic nie znaleziono:
}
files-going-this-new = Nowa pozycja
files-going-show-all = Pokaż wszystkie ({ $count })
files-going-what = Pozycja dla pliku { $name }
files-going-this = Ta
files-going-other = Inna…
files-going-new = Nowa pozycja…
files-going-later = Później
files-going-certain = pewna
files-going-probable = prawdopodobna
files-going-which = Proponowana pozycja
# $origin is where the description comes from: a service, or the file.
files-going-lookup = Nowa pozycja · z: { $origin }
files-going-nothing = Nic nie znaleziono
files-going-chosen = Wybrana
files-going-made-here = Utworzona tutaj
files-going-none = Żadnego z plików nie udało się przejrzeć.
# The files the going-through did not reach, as when it was stopped: they keep no reference, and the bar offers them again.
files-going-not-reached = { $count ->
    [one] Jednego pliku nie przejrzano. Zostaje, jak jest, na inny raz.
    [few] { $count } plików nie przejrzano. Zostają, jak są, na inny raz.
    [many] { $count } plików nie przejrzano. Zostają, jak są, na inny raz.
   *[other] { $count } plików nie przejrzano. Zostają, jak są, na inny raz.
}
files-going-counts = do przydzielenia: { $assign }, na później: { $later }
files-going-done = { $count ->
    [0] Nie ma czego przydzielić
    [one] Przydziel jeden plik do jego pozycji
    [few] Przydziel { $count } pliki do ich pozycji
    [many] Przydziel { $count } plików do ich pozycji
   *[other] Przydziel { $count } plików do ich pozycji
}
files-going-applying = Przydzielanie plików do ich pozycji…
files-going-source = Pliki
files-going-assigned = { $count ->
    [0] Nie przydzielono żadnego pliku
    [one] Przydzielono jeden plik
    [few] Przydzielono { $count } pliki
    [many] Przydzielono { $count } plików
   *[other] Przydzielono { $count } plików
}
files-going-made = { $count ->
    [one] jedna nowa pozycja
    [few] { $count } nowe pozycje
    [many] { $count } nowych pozycji
   *[other] { $count } nowych pozycji
}
files-going-later-count = na później: { $count }
files-going-undo = Cofnij
files-going-undone = { $count ->
    [0] Nie odłączono żadnego pliku
    [one] Odłączono jeden plik
    [few] Odłączono { $count } pliki
    [many] Odłączono { $count } plików
   *[other] Odłączono { $count } plików
}
files-going-undone-made = { $count ->
    [one] usunięto jedną nową pozycję
    [few] usunięto { $count } nowe pozycje
    [many] usunięto { $count } nowych pozycji
   *[other] usunięto { $count } nowych pozycji
}
# In the menu of the head of the files, while the last going-through can be undone.
files-undo-last = { $count ->
    [one] Cofnij: jeden plik przydzielony do jego pozycji
    [few] Cofnij: { $count } pliki przydzielone do ich pozycji
    [many] Cofnij: { $count } plików przydzielonych do ich pozycji
   *[other] Cofnij: { $count } plików przydzielonych do ich pozycji
}

## Exporting.

files-export-folder-title = Wybierz folder, do którego eksportować
files-export-title = { $count ->
    [one] Eksportuj jeden plik
    [few] Eksportuj { $count } pliki
    [many] Eksportuj { $count } plików
   *[other] Eksportuj { $count } plików
}
files-export-all-what = Każdy plik jest zapisywany w folderze, który za chwilę wybierzesz, pod nazwą swojej pozycji, Autor Rok - Tytuł, albo pod własną, gdy pozycji nie ma; twoje foldery stają się w nim folderami.
files-export-folder-what = Pliki z folderu są zapisywane w tym, który za chwilę wybierzesz, pod nazwami swoich pozycji albo pod własnymi, gdy pozycji nie mają; foldery pod nim stają się w nim folderami.
files-export-files-what = { $count ->
    [one] Plik jest zapisywany w folderze, który za chwilę wybierzesz, pod nazwą swojej pozycji albo pod własną, gdy pozycji nie ma.
    [few] Pliki są zapisywane w folderze, który za chwilę wybierzesz, pod nazwami swoich pozycji albo pod własnymi, gdy pozycji nie mają.
    [many] Pliki są zapisywane w folderze, który za chwilę wybierzesz, pod nazwami swoich pozycji albo pod własnymi, gdy pozycji nie mają.
   *[other] Pliki są zapisywane w folderze, który za chwilę wybierzesz, pod nazwami swoich pozycji albo pod własnymi, gdy pozycji nie mają.
}
files-export-bib = Razem z references.bib
files-export-bib-hint = Dzieła, do których pliki należą, a każde wskazuje swoje pliki tam, gdzie je zapisano, tak że Zotero lub JabRef odczyta cały folder.
files-export-go = Wybierz folder…
files-exporting = { $count ->
    [one] Eksport pliku…
    [few] Eksport { $count } plików…
    [many] Eksport { $count } plików…
   *[other] Eksport { $count } plików…
}
files-exporting-progress = Eksport { $done } z { $count }: { $name }
files-exported = { $count ->
    [0] Nie wyeksportowano żadnego pliku
    [one] Wyeksportowano jeden plik
    [few] Wyeksportowano { $count } pliki
    [many] Wyeksportowano { $count } plików
   *[other] Wyeksportowano { $count } plików
}
files-exported-folders = { $count ->
    [one] jeden folder
    [few] { $count } foldery
    [many] { $count } folderów
   *[other] { $count } folderów
}
files-exported-bib = razem z references.bib
files-exported-stopped = zatrzymano, pozostało { $count }
files-exported-show = Pokaż
files-export-failed = Nie udało się wyeksportować plików
files-reveal-failed = Nie udało się pokazać folderu
files-export = Eksportuj…
files-export-chosen = Eksportuj te { $count }…
files-export-all = Eksportuj wszystkie pliki…

## A file shown in a side of the window (2026-10-26).

files-show = Dodaj do kart dokumentu…
files-open-elsewhere = Otwórz w innym programie

## The pane of a file in order (record 0161).

# Shows a PDF or an image on the side of the details.
files-view-file = Obejrzyj
files-rename = Zmień nazwę
# The tooltip of the file's name at the head of its pane.
files-rename-hint = Kliknij dwa razy albo naciśnij F2, by zmienić nazwę
# Where a program was chosen for files of the type: "Open in GIMP".
files-open-in = Otwórz w programie { $program }
files-open-with = Otwórz za pomocą…
# The title of the window in which the program is chosen as a file.
files-open-with-title = Otwórz „{ $name }” za pomocą
# What the window offers to choose, on macOS.
files-open-with-programs = Programy
# Where a program was chosen for the type: another, or the one the system has.
files-open-with-other = Inny program…
files-open-with-system = Domyślny w systemie

# One place for files: images are files of the library (ADR 0070).
files-add-images = Dodaj obrazy…
# After images were taken in to stand in texts; $name is the first of them.
files-images-taken-in = { $count ->
    [one] „{ $name }” jest wśród plików
    [few] { $count } obrazy są wśród plików
    [many] { $count } obrazów jest wśród plików
   *[other] { $count } obrazów jest wśród plików
}

# One place for files, the view (ADR 0070).
files-view = Widok
files-as-list = Lista
files-as-grid = Miniatury
files-size-small = Małe
files-size-medium = Średnie
files-size-large = Duże
files-include-subfolders = Razem z podfolderami
files-sort-kind = Według typu
# Where a file is used, where it belongs to no reference: as an image in a text.
files-column-used = Używany w
files-used-figure = Obraz w dokumencie „{ $project }”
files-used-figures = { $count ->
    [one] Obraz w { $count } dokumencie
    [few] Obraz w { $count } dokumentach
    [many] Obraz w { $count } dokumentach
   *[other] Obraz w { $count } dokumentach
}
files-used-font = Czcionka w dokumencie „{ $project }”
files-used-fonts = { $count ->
    [one] Czcionka w { $count } dokumencie
    [few] Czcionka w { $count } dokumentach
    [many] Czcionka w { $count } dokumentach
   *[other] Czcionka w { $count } dokumentach
}
# The profile of a printing press, a file a printer sent, carried by documents that are exported for that press.
files-used-profile = Profil drukarni w dokumencie „{ $project }”
files-used-profiles = { $count ->
    [one] Profil drukarni w { $count } dokumencie
    [few] Profil drukarni w { $count } dokumentach
    [many] Profil drukarni w { $count } dokumentach
   *[other] Profil drukarni w { $count } dokumentach
}
files-used-nowhere = Jeszcze nieużywany
files-pixels-label = Rozdzielczość
files-pixels = { $width } × { $height }
# Of an image, for those who cannot see it.
files-alt = Opis
files-preview-none = Plików tego typu nie da się podejrzeć
# Before the name of the file a copy was made from, to stand in a text, by editing or to be smaller; the name is a link.
files-made-from = Zrobiony z
# Said when a file that is an image in documents is to be removed.
files-remove-used = { $count ->
    [one] To obraz w dokumencie, który na jego miejscu niczego nie pokaże.
    [few] To obraz w { $count } dokumentach, które na jego miejscu niczego nie pokażą.
    [many] To obraz w { $count } dokumentach, które na jego miejscu niczego nie pokażą.
   *[other] To obraz w { $count } dokumentach, które na jego miejscu niczego nie pokażą.
}
# Said when a font that documents are set in is to be removed.
files-remove-used-font = { $count ->
    [one] Jest nią składany jeden dokument, który będzie wyglądał inaczej tam, gdzie czcionka nie jest zainstalowana.
    [few] Są nią składane { $count } dokumenty, które będą wyglądać inaczej tam, gdzie czcionka nie jest zainstalowana.
    [many] Jest nią składanych { $count } dokumentów, które będą wyglądać inaczej tam, gdzie czcionka nie jest zainstalowana.
   *[other] Jest nią składanych { $count } dokumentów, które będą wyglądać inaczej tam, gdzie czcionka nie jest zainstalowana.
}
# Said when the profile of a press is to be removed, which documents are exported for.
files-remove-used-profile = { $count ->
    [one] To profil drukarni, dla której eksportuje się dokument, a bez niego nie da się tego zrobić.
    [few] To profil drukarni, dla której eksportuje się { $count } dokumenty, a bez niego nie da się tego zrobić.
    [many] To profil drukarni, dla której eksportuje się { $count } dokumentów, a bez niego nie da się tego zrobić.
   *[other] To profil drukarni, dla której eksportuje się { $count } dokumentów, a bez niego nie da się tego zrobić.
}

# The same three, said where several files are to be removed.
files-remove-many-used = { $count ->
    [one] Są wśród nich obrazy w dokumencie, który na ich miejscu niczego nie pokaże.
    [few] Są wśród nich obrazy w { $count } dokumentach, które na ich miejscu niczego nie pokażą.
    [many] Są wśród nich obrazy w { $count } dokumentach, które na ich miejscu niczego nie pokażą.
   *[other] Są wśród nich obrazy w { $count } dokumentach, które na ich miejscu niczego nie pokażą.
}
files-remove-many-used-font = { $count ->
    [one] Czcionką spośród nich jest składany jeden dokument, który będzie wyglądał inaczej tam, gdzie czcionka nie jest zainstalowana.
    [few] Czcionkami spośród nich są składane { $count } dokumenty, które będą wyglądać inaczej tam, gdzie czcionki nie są zainstalowane.
    [many] Czcionkami spośród nich jest składanych { $count } dokumentów, które będą wyglądać inaczej tam, gdzie czcionki nie są zainstalowane.
   *[other] Czcionkami spośród nich jest składanych { $count } dokumentów, które będą wyglądać inaczej tam, gdzie czcionki nie są zainstalowane.
}
files-remove-many-used-profile = { $count ->
    [one] Jest wśród nich profil drukarni, dla której eksportuje się dokument, a bez niego nie da się tego zrobić.
    [few] Są wśród nich profile drukarni, dla których eksportuje się { $count } dokumenty, a bez nich nie da się tego zrobić.
    [many] Są wśród nich profile drukarni, dla których eksportuje się { $count } dokumentów, a bez nich nie da się tego zrobić.
   *[other] Są wśród nich profile drukarni, dla których eksportuje się { $count } dokumentów, a bez nich nie da się tego zrobić.
}

# A simple image editor (docs/plans/a-simple-image-editor.md): the copies made from a file, as links.
files-copies = Zrobione z niego kopie

# Files by their references, named on request, and a menu of documents for the tabs.
files-tabs-no-project = Nie ma dokumentu, do którego można by go dodać
files-added-to-tabs = Dodano do kart dokumentu „{ $project }”
files-already-in-tabs = Jest już w kartach dokumentu „{ $project }”
files-show-tabs = Pokaż
files-name-by-reference = Nazwij według pozycji
files-name-by-references = Nazwij według pozycji
files-named = { $count ->
    [one] Nazwano jeden plik według jego pozycji
    [few] Nazwano { $count } pliki według ich pozycji
    [many] Nazwano { $count } plików według ich pozycji
   *[other] Nazwano { $count } plików według ich pozycji
}
files-named-kept = { $count ->
    [one] Jeden plik bez pozycji zachował nazwę
    [few] { $count } pliki bez pozycji zachowały nazwy
    [many] { $count } plików bez pozycji zachowało nazwy
   *[other] { $count } plików bez pozycji zachowało nazwy
}
files-named-none = Nazwy były już według pozycji

## A file of the store taken out of Glaukopis from wherever it is seen (2026-11-26).

# On the clipboard as a file, which a file manager or another program pastes; a picture as a picture too.
files-copy = Kopiuj
files-copy-chosen = Kopiuj te { $count }
# Of image snippets selected, their pictures.
files-copy-images = { $count ->
    [one] Kopiuj obraz
    [few] Kopiuj { $count } obrazy
    [many] Kopiuj { $count } obrazów
   *[other] Kopiuj { $count } obrazów
}
files-copied = { $count ->
    [one] Skopiowano
    [few] Skopiowano { $count } pliki
    [many] Skopiowano { $count } plików
   *[other] Skopiowano { $count } plików
}
files-copy-failed = Nie udało się skopiować pliku

## A PDF made smaller by its images (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 2).

# In the menu of a PDF; a dialog follows.
files-make-smaller = Zmniejsz…
files-smaller-title = Zmniejsz „{ $name }”
# Under the title of the dialog.
files-smaller-beside = Obok niego powstanie nowy plik.
files-smaller-resolution = Rozdzielczość (dpi)
# Of the resolution and of the colour: the images as they are.
files-smaller-as-it-is = Bez zmian
# How good the JPEG of each image is made.
files-smaller-quality = Jakość
files-smaller-high = Wysoka
files-smaller-medium = Średnia
files-smaller-low = Niska
files-smaller-colour = Kolor
files-smaller-grey = Szarości
files-smaller-black-white = Czerń i biel
# What it will come to, found on a few of its images: the size now, and the size after.
files-smaller-about = Około { $before } → { $after }
files-smaller-trying = Próbowanie…
files-smaller-no-images = Nie ma w nim obrazów.
files-smaller-none = Nic nie wyszłoby mniejsze.
files-smaller-go = Zmniejsz
# In the line at the foot of the window, while it is made.
files-smaller-working = Zmniejszanie „{ $name }”…
files-smaller-progress = Zmniejszanie „{ $name }”, obraz { $done } z { $count }
# The message when it is made: the size before, and the size after.
files-smaller-made = Zmniejszono: { $before } → { $after }
files-smaller-left = { $count ->
    [one] Jeden obraz pozostał bez zmian
    [few] { $count } obrazy pozostały bez zmian
    [many] { $count } obrazów pozostało bez zmian
   *[other] { $count } obrazów pozostało bez zmian
}
files-smaller-nothing = W „{ $name }” niczego nie dało się zmniejszyć
files-smaller-failed = Nie udało się zmniejszyć „{ $name }”

## The reference of one file, and the services searched by title (record 0156).

files-find = Znajdź jego pozycję…
files-find-title = Pozycja pliku „{ $name }”
files-find-finding = Szukanie pozycji…
files-find-read = Odczytane z pliku
files-find-read-title = Tytuł
files-find-read-people = Osoby
files-find-read-year = Rok
files-find-read-number = Numer
files-find-read-nothing = Niczego nie dało się z niego odczytać.
files-find-proposals = Propozycje
files-find-words = Szukaj słów
files-find-search = Szukaj
files-find-stop = Zatrzymaj
files-find-this = Ta
files-find-other = Inna pozycja…
files-find-new = Nowa pozycja
files-find-given = Przydzielono do pozycji { $reference }
files-find-failed = Nie udało się znaleźć pozycji
files-find-give-failed = Nie udało się przydzielić pliku do pozycji
files-proposed-searched = Nowa pozycja · z: { $source }, po tytule
files-proposed-words = Nowa pozycja · z: { $source }, po szukanych słowach
files-proposed-sent = Szukano: { $words }
files-going-search-titles = Szukaj po tytule, gdy nie znaleziono numeru
files-going-searching = Szukanie po tytule…

## A copy of a PDF without what is chosen (record 0157; stage 2 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# In the menu of a PDF, beside Make smaller… (Unclutter file, record 0169); a window follows that lists what the file holds besides its pages.
files-unclutter = Oczyść plik…
# The same, for several PDFs at once.
files-unclutter-many = Oczyść pliki…
files-without-title = Kopia „{ $name }” bez…
# Under the title of the window.
files-without-beside = Obok niego powstanie nowy plik.
files-without-reading = Czytanie…
files-without-nothing = Nie zawiera niczego, co dałoby się wyjąć.
# The kinds of things a PDF holds besides its pages, each with a box.
files-without-kind-comments = Komentarze i oznaczenia
files-without-kind-repeated = Powtarzające się obrazy
files-without-kind-links = Odnośniki
files-without-kind-bookmarks = Zakładki
files-without-kind-attached = Załączone pliki
files-without-kind-forms = Formularze
files-without-kind-scripts = Skrypty
files-without-kind-thumbnails = Miniatury
files-without-kind-about = Metadane
files-without-kind-programs = Dane programów
files-without-kind-unseen = Ukryta warstwa tekstu
# How many of each kind there are.
files-without-count-comments = { $count ->
    [one] 1 komentarz
    [few] { $count } komentarze
    [many] { $count } komentarzy
   *[other] { $count } komentarzy
}
files-without-count-links = { $count ->
    [one] 1 odnośnik
    [few] { $count } odnośniki
    [many] { $count } odnośników
   *[other] { $count } odnośników
}
files-without-count-bookmarks = { $count ->
    [one] 1 zakładka
    [few] { $count } zakładki
    [many] { $count } zakładek
   *[other] { $count } zakładek
}
files-without-count-attached = { $count ->
    [one] 1 plik
    [few] { $count } pliki
    [many] { $count } plików
   *[other] { $count } plików
}
files-without-count-forms = { $count ->
    [one] 1 pole
    [few] { $count } pola
    [many] { $count } pól
   *[other] { $count } pól
}
files-without-count-scripts = { $count ->
    [one] 1 skrypt
    [few] { $count } skrypty
    [many] { $count } skryptów
   *[other] { $count } skryptów
}
files-without-count-thumbnails = { $count ->
    [one] na 1 stronie
    [few] na { $count } stronach
    [many] na { $count } stronach
   *[other] na { $count } stronach
}
files-without-count-programs = { $count ->
    [one] w 1 miejscu
    [few] w { $count } miejscach
    [many] w { $count } miejscach
   *[other] w { $count } miejscach
}
files-without-count-unseen = { $count ->
    [one] na 1 stronie
    [few] na { $count } stronach
    [many] na { $count } stronach
   *[other] na { $count } stronach
}
# Of a picture repeated: on how many pages it is drawn.
files-without-on-pages = { $count ->
    [one] na 1 stronie
    [few] na { $count } stronach
    [many] na { $count } stronach
   *[other] na { $count } stronach
}
# What stands for a picture repeated: its size in pixels.
files-without-picture-alt = Obraz { $width } × { $height }
files-without-signed = PDF jest podpisany; kopia nie jest.
files-without-filled = Razem z formularzami usuwa się wpisane w nie wartości.
# What the copy comes to: the size now, and the size after.
files-without-comes-to = Około { $before } → { $after }
files-without-go = Utwórz kopię
# In the line at the foot of the window, while it is made.
files-without-working = Tworzenie kopii „{ $name }”…
files-without-progress = Tworzenie kopii „{ $name }”, strona { $done } z { $count }
# The message when it is made: the size before, and the size after.
files-without-made = Utworzono kopię: { $before } → { $after }
files-without-failed = Nie udało się utworzyć kopii „{ $name }”

## Many PDFs made smaller or copied together (record 0158; stage 4 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# Under the title of both windows for many.
files-many-beside = Każdy nowy plik powstaje obok swojego PDF-u. Żaden nie jest usuwany.
files-many-stop = Zatrzymaj
# Said where the estimates or the reading were stopped before the end.
files-many-stopped = Zatrzymano po { $done } z { $count }
# A fold of the list: the files that could not be read.
files-many-failed = { $count ->
    [one] Nie udało się odczytać 1 pliku
    [few] Nie udało się odczytać { $count } plików
    [many] Nie udało się odczytać { $count } plików
   *[other] Nie udało się odczytać { $count } plików
}
# After Undo: the files made of many removed again.
files-many-undone = { $count ->
    [one] Usunięto utworzony plik
    [few] Usunięto { $count } utworzone pliki
    [many] Usunięto { $count } utworzonych plików
   *[other] Usunięto { $count } utworzonych plików
}
files-many-undo-failed = Nie udało się usunąć utworzonych plików
files-smaller-many-title = { $count ->
    [one] Zmniejsz { $count } plik PDF
    [few] Zmniejsz { $count } pliki PDF
    [many] Zmniejsz { $count } plików PDF
   *[other] Zmniejsz { $count } plików PDF
}
# While what each comes to is found, one file after another.
files-smaller-many-trying = Próbowanie { $done } z { $count }: { $name }
# What one file comes to: its size now, and about what it will be.
files-smaller-many-row = { $before } → około { $after }
files-smaller-many-no-images = Bez obrazów
files-smaller-many-not-tried = Nie wypróbowano
# A fold of the list: the files that would be less than a tenth smaller.
files-smaller-many-little = { $count ->
    [one] 1 plik, na którym niewiele się zyska
    [few] { $count } pliki, na których niewiele się zyska
    [many] { $count } plików, na których niewiele się zyska
   *[other] { $count } plików, na których niewiele się zyska
}
# Under the list: the files ticked, what they are together, and about what they come to.
files-smaller-many-sum = { $count ->
    [one] 1 plik, { $before } → około { $after }
    [few] { $count } pliki, { $before } → około { $after }
    [many] { $count } plików, { $before } → około { $after }
   *[other] { $count } plików, { $before } → około { $after }
}
files-smaller-many-go = Zmniejsz ({ $count })
files-smaller-many-unread = Nie udało się ustalić, jak duże będą pliki
# In the line at the foot of the window, while they are made.
files-smaller-many-working = { $count ->
    [one] Zmniejszanie { $count } pliku PDF…
    [few] Zmniejszanie { $count } plików PDF…
    [many] Zmniejszanie { $count } plików PDF…
   *[other] Zmniejszanie { $count } plików PDF…
}
files-smaller-many-progress = Zmniejszanie, { $done } z { $count }: { $name }
# The message when they are made: how many, and their sizes together before and after.
files-smaller-many-made = { $count ->
    [one] Zmniejszono 1 plik: { $before } → { $after }
    [few] Zmniejszono { $count } pliki: { $before } → { $after }
    [many] Zmniejszono { $count } plików: { $before } → { $after }
   *[other] Zmniejszono { $count } plików: { $before } → { $after }
}
files-smaller-many-left = { $count ->
    [one] 1 nie wyszedł mniejszy i nie ma nowego pliku
    [few] { $count } nie wyszły mniejsze i nie mają nowych plików
    [many] { $count } nie wyszło mniejszych i nie ma nowych plików
   *[other] { $count } nie wyszło mniejszych i nie ma nowych plików
}
files-smaller-many-not-made = { $count ->
    [one] 1 nie udało się zmniejszyć
    [few] { $count } nie udało się zmniejszyć
    [many] { $count } nie udało się zmniejszyć
   *[other] { $count } nie udało się zmniejszyć
}
files-smaller-many-nothing = Niczego nie dało się zmniejszyć
files-smaller-many-failed = Nie udało się zmniejszyć plików
files-without-many-title = { $count ->
    [one] Kopia { $count } pliku PDF bez…
    [few] Kopie { $count } plików PDF bez…
    [many] Kopie { $count } plików PDF bez…
   *[other] Kopie { $count } plików PDF bez…
}
# While what each file holds is read, one file after another.
files-without-many-reading = Czytanie { $done } z { $count }: { $name }
# After how many of a kind there are, over many files: in how many files.
files-without-in-files = { $count ->
    [one] w 1 pliku
    [few] w { $count } plikach
    [many] w { $count } plikach
   *[other] w { $count } plikach
}
# Under the pictures repeated, where more files have them than are shown.
files-without-many-more = { $count ->
    [one] jeszcze 1 plik
    [few] jeszcze { $count } pliki
    [many] jeszcze { $count } plików
   *[other] jeszcze { $count } plików
}
files-without-many-signed = { $count ->
    [one] 1 plik jest podpisany; jego kopia nie jest.
    [few] { $count } pliki są podpisane; ich kopie nie są.
    [many] { $count } plików jest podpisanych; ich kopie nie są.
   *[other] { $count } plików jest podpisanych; ich kopie nie są.
}
files-without-many-filled = { $count ->
    [one] To, co wpisano, znika razem z formularzem, w 1 pliku.
    [few] To, co wpisano, znika razem z formularzem, w { $count } plikach.
    [many] To, co wpisano, znika razem z formularzem, w { $count } plikach.
   *[other] To, co wpisano, znika razem z formularzem, w { $count } plikach.
}
# What the copies come to: how many files hold something chosen, their sizes now, and about what they will be.
files-without-many-comes-to = { $count ->
    [one] 1 plik, { $before } → około { $after }
    [few] { $count } pliki, { $before } → około { $after }
    [many] { $count } plików, { $before } → około { $after }
   *[other] { $count } plików, { $before } → około { $after }
}
files-without-many-go = Utwórz kopie ({ $count })
files-without-many-unread = Nie udało się odczytać, co zawierają pliki
# In the line at the foot of the window, while they are made.
files-without-many-working = { $count ->
    [one] Tworzenie { $count } kopii…
    [few] Tworzenie { $count } kopii…
    [many] Tworzenie { $count } kopii…
   *[other] Tworzenie { $count } kopii…
}
files-without-many-progress = Tworzenie kopii, { $done } z { $count }: { $name }
# The message when they are made: how many, and their sizes together before and after.
files-without-many-made = { $count ->
    [one] Utworzono 1 kopię: { $before } → { $after }
    [few] Utworzono { $count } kopie: { $before } → { $after }
    [many] Utworzono { $count } kopii: { $before } → { $after }
   *[other] Utworzono { $count } kopii: { $before } → { $after }
}
files-without-many-not-made = { $count ->
    [one] Nie udało się utworzyć 1 kopii
    [few] Nie udało się utworzyć { $count } kopii
    [many] Nie udało się utworzyć { $count } kopii
   *[other] Nie udało się utworzyć { $count } kopii
}
files-without-many-nothing = Nie udało się utworzyć żadnej kopii
files-without-many-failed = Nie udało się utworzyć kopii

# The columns of the list of files (record 0168): the headings, the menu that chooses them, and the sort by folder.
files-column-folder = Folder
files-column-name = Nazwa pliku
files-column-size = Rozmiar
files-column-reference = Pozycja
files-column-added = Data dodania
files-column-kind = Typ
files-columns = Kolumny
files-sort-folder = Według folderu

# Unclutter file (record 0169): a kind unfolded lists what it holds, thing by thing, and a thing on a page shows the page.
files-thing-show = Pokaż poszczególne
files-thing-hide = Ukryj poszczególne
files-thing-show-page = Pokaż na stronie
files-thing-page = Strona { $page }
files-thing-more = { $count ->
    [one] i jeszcze 1
    [few] i jeszcze { $count }
    [many] i jeszcze { $count }
   *[other] i jeszcze { $count }
}
files-thing-none = Niczego z tego nie dało się odczytać.
files-thing-untitled = Bez nazwy
files-thing-empty = Puste
# The kinds of comments and markings.
files-thing-note = Notatka
files-thing-highlight = Zakreślenie
files-thing-underline = Podkreślenie
files-thing-struckOut = Przekreślenie
files-thing-text = Tekst na stronie
files-thing-line = Linia
files-thing-shape = Kształt
files-thing-drawing = Rysunek
files-thing-stamp = Pieczątka
files-thing-marking = Oznaczenie
# Where a link leads.
files-thing-to-page = Do strony { $page }
files-thing-to-named = Do miejsca „{ $name }” w pliku
files-thing-to-file = Do pliku { $name }
files-thing-to-nowhere = Nieznany cel
# Where a script runs.
files-thing-runs-opening = Przy otwarciu pliku
files-thing-runs-name = Pod nazwą „{ $name }”
files-thing-runs-field = Przy polu „{ $name }”
files-thing-runs-page = Gdy strona { $page } się otwiera lub zamyka
files-thing-runs-marking = Przy oznaczeniu na stronie { $page }
files-thing-runs-document = Gdy plik jest zamykany, zapisywany lub drukowany
files-thing-runs-other = Gdzie indziej w pliku
