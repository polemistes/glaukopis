# The documents: the list of them, and what is done with them.

home-join = Dołącz do udostępnionego dokumentu
home-from-document = Importuj dokument…
home-new = Nowy dokument

## The three forms of the page: the last used documents as cards, all of them as a list, all of them as a map around the owl

# Under the cards, when there are more documents than they show.
# The button that opens the menu of the page.
home-page-menu = Więcej
home-search = Znajdź dokument
# The field of the list searches what is written, in all documents or the last; its glass has a menu of what is searched.
home-search-what = Szukaj w
home-search-last = Szukaj w ostatnim dokumencie
home-search-none = Żaden dokument tak się nie nazywa.
home-list-none = Nie ma dokumentów.

## Folders of documents

home-new-folder = Nowy folder
home-folder-rename-title = Zmień nazwę folderu
home-folder-name-placeholder = Nazwa folderu
home-folder-name-missing = Nadaj folderowi nazwę.
home-menu-move = Przenieś do folderu
home-menu-out = Poza foldery
home-folder-open-at-start = Rozwinięty na początku
home-folder-delete-title = Usunąć folder „{ $name }”?
home-folder-delete-message = Foldery i dokumenty w nim pozostają: przechodzą wyżej, tam, gdzie był folder.
home-folder-delete-confirm = Usuń folder
home-folder-failed = Nie udało się tego zrobić z folderem
home-moved-to = „{ $name }” przeniesiono do folderu { $folder }
home-moved-out = „{ $name }” nie jest już w żadnym folderze
home-move-failed = Nie udało się przenieść dokumentu

## The pane at the left, which shows one of three lists

home-lists = Dokumenty, pozycje i pliki
home-list-documents = Dokumenty
home-list-references = Pozycje
home-list-files = Pliki
home-pane = Lista dokumentów
# On the button that shows the pane at the left, or hides it.
home-pane-toggle = Lista
home-pane-between = Między listą a widokiem
# On the chevron before an element of the open document, in the pane: what is under it is shown, or hidden.
# Why the document that is open cannot be renamed or deleted from its menu.
home-open-now = Jest teraz otwarty
# On the menu of a document, or of an element of one, in the pane: shows it in a second pane, beside the document that is open.
home-open-beside = Otwórz obok
home-enter-beside = Wejdź obok
home-enter = Wejdź
home-open = Otwórz
home-close = Zamknij
home-new-menu = Nowy dokument, folder, dołączenie lub otwarcie
home-start-recent = Ostatnio otwarte
home-fold = Zwiń
home-unfold = Rozwiń
# Under a document that is not open, in the pane, when what it holds could not be read.
home-tree-unreadable = Nie udało się go odczytać
# Under a document that is not open, in the pane, when it holds no elements yet.
home-tree-empty = Nic w nim jeszcze nie ma

## The owl map: the documents drawn around the owl, the folders as plain labels

# The button that shows all of the map at once.
# On a folder of the map: its documents are hidden, or shown.
# The map itself, as a list read aloud.
# The corner of a card that opens the document, and of a folder that shows it at the centre of the map.
# The corner of the folder at the centre: up to what holds it.
# The menus of the map and of a folder on it: a new one made here, its name written in place.
home-owl-new-project = Nowy dokument tutaj
home-owl-new-folder = Nowy folder tutaj

# The bar over the map, at a folder: what holds it.

## A map of the documents

home-map-menu = Dokument ze wszystkich dokumentów…
home-map-title = Dokument ze wszystkich dokumentów
home-map-about = Nowy dokument: foldery jako elementy, a pod każdym folderem dokumenty, które zawiera.
home-map-name-default = Dokumenty
home-map-what = Co dokument zawiera
home-map-names = Tylko nazwy
home-map-names-hint = Element dla każdego dokumentu, z jego opisem jako tekstem.
home-map-everything = Ze wszystkim, co w nich jest
home-map-everything-hint = Pod każdym dokumentem wszystkie jego elementy, z nazwami i tekstami.
home-map-note = Cytowania zachowują swoje pozycje. Odsyłacz do obrazu, tabeli lub części nie wskazuje w nowym dokumencie niczego, a komentarze zostają w starym.
home-map-reading = Czytanie „{ $name }”…
home-map-working = Tworzenie dokumentu…
home-map-make = Utwórz dokument
home-map-failed = Nie udało się utworzyć dokumentu

## When there are none yet

home-welcome = Witaj w Glaukopis
home-welcome-text = Program do pisania, który wychodzi od pomysłów
home-begin = Zacznij dokument

## A document in the list

# "ago" is how long ago it was: "3 hours ago", "yesterday", "12 March".
# The button that opens the menu of a document.
home-more-for = Więcej dla { $name }
home-deleted-projects = { $count ->
    [one] { $count } usunięty dokument
    [few] { $count } usunięte dokumenty
    [many] { $count } usuniętych dokumentów
   *[other] { $count } usuniętych dokumentów
}

## The menu of a document

home-menu-rename = Zmień nazwę…
home-menu-duplicate = Powiel…
home-menu-history = Wcześniejsze wersje…
home-menu-save-file = Eksportuj jako plik…
home-menu-save-org = Eksportuj jako Org…

## Naming a document

home-rename-title = Zmień nazwę dokumentu
home-duplicate-title = Powiel dokument
home-name = Nazwa
home-name-placeholder = Nazwa
home-name-missing = Nadaj dokumentowi nazwę.
home-create = Utwórz
home-duplicate = Powiel
# The name a copy of a document is given, until it is given another.
home-copy-name = { $name }, kopia
home-failed = To się nie udało.

## Deleting a document

home-delete-title = Usunąć „{ $name }”?
home-delete-message = Dokument trafia do kosza Glaukopis, skąd można go przywrócić. Twoje pozycje pozostają nietknięte.
# On the phone, which keeps no trash of its own: the trash is on the computers.
home-delete-message-phone = Dokument trafia do kosza Glaukopis na twoich komputerach, skąd można go przywrócić.
home-delete-owner = Dokument trafia do kosza Glaukopis, skąd można go przywrócić. Pozostaje na serwerze i u tych, którym go udostępniasz; by zdjąć go z serwera, otwórz go i najpierw przestań udostępniać.
home-delete-member = Dokument trafia do kosza Glaukopis, skąd można go przywrócić. Inni zachowują swoje.
home-delete-confirm = Usuń dokument
home-deleted = „{ $name }” przeniesiono do kosza
home-delete-failed = Nie udało się usunąć dokumentu

## The trash

home-trash-title = Usunięte dokumenty
home-trash-none = Nie ma żadnych.
home-deleted-ago = Usunięty { $ago }
home-restore = Przywróć
home-restored = „{ $name }” jest z powrotem wśród dokumentów
home-restore-failed = Nie udało się przywrócić dokumentu
home-purge = Usuń na dobre
home-purge-title = Usunąć „{ $name }” na dobre?
home-purge-message = Tego, co dokument zawiera, nie da się potem przywrócić. Twoje pozycje pozostają nietknięte.
home-purge-failed = Nie udało się usunąć dokumentu

## Earlier versions of a document

home-history-title = Wcześniejsze wersje
home-history-about = Dokumentu „{ $name }”. Wersja otwiera się jako osobny dokument; ten pozostaje, jak jest.
home-history-none = Żadnej jeszcze nie zachowano. Wersja jest zachowywana co jakiś czas w trakcie pracy: gęsto dla tego, co niedawne, rzadziej dla tego, co dawne.
home-history-open = Otwórz kopię
# The name of the document an earlier version is opened as; "day" is the day it was kept.
home-history-copy-name = { $name }, stan z { $day }
home-history-unread = Nie udało się odczytać wcześniejszych wersji
home-history-open-failed = Nie udało się otworzyć tej wersji

## A document as one file

home-file-open = Importuj plik Glaukopis…
home-file-open-title = Importuj plik Glaukopis
# The kind of file, in the dialog that asks for one.
home-file-filter = Dokument Glaukopis
home-file-save-title = Eksportuj dokument jako plik
home-file-saved = „{ $name }” wyeksportowano jako plik
# Asked before a document is exported as a file or as Org, where it has sources, what is known of its elements, or pictures (record 0148).
home-whence-title = Eksportuj „{ $name }”
home-whence = Dołącz źródła i metadane
home-whence-export = Eksportuj
home-file-save-failed = Nie udało się wyeksportować dokumentu jako pliku
home-file-open-failed = Nie udało się zaimportować pliku dokumentu
home-file-opened = Z pliku powstał dokument „{ $name }”
home-file-opened-added = Z pliku powstał dokument „{ $name }”. Do twoich pozycji { $count ->
    [one] dodano jedno dzieło
    [few] dodano { $count } dzieła
    [many] dodano { $count } dzieł
   *[other] dodano { $count } dzieł
}.
home-file-problems = { $count ->
    [one] Jednego dzieła nie udało się wczytać do twoich pozycji. Jest cytowane tak, jak było w pliku.
    [few] { $count } dzieł nie udało się wczytać do twoich pozycji. Są cytowane tak, jak były w pliku.
    [many] { $count } dzieł nie udało się wczytać do twoich pozycji. Są cytowane tak, jak były w pliku.
   *[other] { $count } dzieł nie udało się wczytać do twoich pozycji. Są cytowane tak, jak były w pliku.
}
# The dialog that asks what is to be done with the works a document file cites.
home-file-references-title = Cytowane dzieła
home-file-references-about = Zanim powstanie „{ $name }”: masz te dzieła wśród swoich pozycji, ale nie takie, jakie są w pliku.
home-file-in-file = W pliku
home-file-same-id = Różni się od twojej pozycji
home-file-merged = Wśród twoich pozycji, scalone z tą
home-file-what-to-do = Działanie
home-file-keep-library = Zachowaj swoją
home-file-take-file = Weź tę z pliku
home-file-keep-both = Zachowaj obie
home-file-cite-library = Cytuj swoją
home-file-add-another = Dodaj tę z pliku jako osobne dzieło
home-file-same = { $count ->
    [one] Jedno dzieło jest wśród twoich pozycji takie, jakie jest w pliku.
    [few] { $count } dzieła są wśród twoich pozycji takie, jakie są w pliku.
    [many] { $count } dzieł jest wśród twoich pozycji takich, jakie są w pliku.
   *[other] { $count } dzieł jest wśród twoich pozycji takich, jakie są w pliku.
}
home-file-added = { $count ->
    [one] Jednego dzieła nie ma wśród twoich pozycji; zostanie do nich dodane.
    [few] { $count } dzieł nie ma wśród twoich pozycji; zostaną do nich dodane.
    [many] { $count } dzieł nie ma wśród twoich pozycji; zostaną do nich dodane.
   *[other] { $count } dzieł nie ma wśród twoich pozycji; zostaną do nich dodane.
}
home-file-make = Utwórz dokument

## A document as Org: its readable copy in a folder, and a new document made of an Org file

home-org-open = Importuj plik Org…
home-org-open-title = Importuj plik Org
# The kind of file, in the dialog that asks for one.
home-org-filter = Plik Org
home-org-open-failed = Nie udało się zaimportować pliku Org
# Said after an Org file was imported that cites works by keys that none of the references has.
home-org-loose = { $count ->
    [one] Ma jedno niepowiązane cytowanie.
    [few] Ma { $count } niepowiązane cytowania.
    [many] Ma { $count } niepowiązanych cytowań.
   *[other] Ma { $count } niepowiązanych cytowań.
}
home-org-save-title = Wybierz folder, do którego wyeksportować dokument jako Org
# Asked where the folder has files of the same names; $files: project.org, references.bib.
home-org-replace-title = Zastąpić { $files }?
home-org-replace-message = To już jest w folderze i zostanie utracone.
home-org-replace = Zastąp
home-org-saved = „{ $name }” wyeksportowano jako Org
home-org-save-failed = Nie udało się wyeksportować dokumentu jako Org

## Changes of the home undone and done again
home-redo = Ponów
# What was undone, as the message of the change said it.
home-undone = Cofnięto: { $what }
home-undo-failed = Nie udało się tego cofnąć

## What a change of the home says, with a way back
home-renamed = „{ $old }” nazywa się teraz „{ $name }”
home-project-made = Utworzono dokument „{ $name }”
home-folder-made = Utworzono folder „{ $name }”
home-moved-many-to = { $count ->
    [one] Przeniesiono { $count } rzecz do folderu { $folder }
    [few] Przeniesiono { $count } rzeczy do folderu { $folder }
    [many] Przeniesiono { $count } rzeczy do folderu { $folder }
   *[other] Przeniesiono { $count } rzeczy do folderu { $folder }
}
home-moved-many-out = { $count ->
    [one] { $count } rzecz nie jest już w żadnym folderze
    [few] { $count } rzeczy nie są już w żadnym folderze
    [many] { $count } rzeczy nie jest już w żadnym folderze
   *[other] { $count } rzeczy nie jest już w żadnym folderze
}
home-folder-deleted = Usunięto folder „{ $name }”; to, co w nim było, przeszło wyżej
home-deleted-many = { $count ->
    [one] Usunięto { $count } rzecz
    [few] Usunięto { $count } rzeczy
    [many] Usunięto { $count } rzeczy
   *[other] Usunięto { $count } rzeczy
}
home-not-in-trash = Dokumentu nie ma już w koszu.
home-folders-delete-title = { $count ->
    [one] Usunąć { $count } folder?
    [few] Usunąć { $count } foldery?
    [many] Usunąć { $count } folderów?
   *[other] Usunąć { $count } folderów?
}
home-folders-delete-message = Foldery i dokumenty w nich pozostają: przechodzą wyżej, tam, gdzie były foldery.
home-folders-delete-confirm = Usuń foldery
home-delete-many-title = { $count ->
    [one] Usunąć { $count } dokument?
    [few] Usunąć { $count } dokumenty?
    [many] Usunąć { $count } dokumentów?
   *[other] Usunąć { $count } dokumentów?
}
home-delete-many-message = Dokumenty trafiają do kosza Glaukopis, skąd można je przywrócić. Twoje pozycje pozostają nietknięte.
home-delete-many-message-phone = Dokumenty trafiają do kosza Glaukopis na twoich komputerach, skąd można je przywrócić.
home-delete-many-shared = Dokumenty trafiają do kosza Glaukopis, skąd można je przywrócić. Te, które udostępniasz, pozostają na serwerze i u innych.
home-delete-many-confirm = Usuń dokumenty

## The path over a side (stage 4 of the list, the path and the window as it was left)

# In the menu of all documents, under a folder with nothing in it.

## Stage 3 of the sides, the panes and the bars (agent "bars")
home-share = Udostępnij…

## Mind maps of other programs: Freeplane, FreeMind and XMind opened as documents, and documents saved as them and as OPML (agent "mindmaps")
home-mindmap-open = Importuj mapę myśli…
home-mindmap-open-title = Importuj mapę myśli
home-mindmap-filter = Mapa myśli (Freeplane, FreeMind, XMind)
home-mindmap-open-failed = Nie udało się zaimportować mapy myśli
home-menu-save-mindmap = Eksportuj jako mapę myśli…
home-mindmap-save-title = Eksportuj dokument jako mapę myśli
home-mindmap-filter-freeplane = Freeplane i FreeMind
home-mindmap-filter-xmind = XMind
home-mindmap-filter-opml = OPML
home-mindmap-saved = „{ $name }” wyeksportowano jako mapę myśli
home-mindmap-save-failed = Nie udało się wyeksportować dokumentu jako mapy myśli
home-mindmap-not-a-map = „{ $name }” nie jest mapą myśli Freeplane, FreeMind ani XMind.
# Said over the lines below, after a mind map was opened.
home-mindmap-left-out = Część tego, co zawiera mapa myśli, nie ma miejsca w dokumencie i została pominięta:
# Said over the lines below, after a document was saved as a mind map.
home-mindmap-left-out-saving = Część tego, co zawiera dokument, nie ma miejsca w mapie myśli i została pominięta:
home-mindmap-left-out-images = { $count ->
    [one] Jeden obraz
    [few] { $count } obrazy
    [many] { $count } obrazów
   *[other] { $count } obrazów
}
home-mindmap-left-out-pictures = { $count ->
    [one] Jeden obraz w tekście; jego podpis zachowano
    [few] { $count } obrazy w tekstach; ich podpisy zachowano
    [many] { $count } obrazów w tekstach; ich podpisy zachowano
   *[other] { $count } obrazów w tekstach; ich podpisy zachowano
}
home-mindmap-left-out-clouds = { $count ->
    [one] Jedna chmurka
    [few] { $count } chmurki
    [many] { $count } chmurek
   *[other] { $count } chmurek
}
home-mindmap-left-out-summaries = { $count ->
    [one] Jedno podsumowanie
    [few] { $count } podsumowania
    [many] { $count } podsumowań
   *[other] { $count } podsumowań
}
home-mindmap-left-out-boundaries = { $count ->
    [one] Jedna granica
    [few] { $count } granice
    [many] { $count } granic
   *[other] { $count } granic
}
home-mindmap-left-out-hyperlinks = { $count ->
    [one] Jeden odnośnik do strony internetowej lub pliku
    [few] { $count } odnośniki do stron internetowych lub plików
    [many] { $count } odnośników do stron internetowych lub plików
   *[other] { $count } odnośników do stron internetowych lub plików
}
home-mindmap-left-out-icons = { $count ->
    [one] Jedna ikona lub znacznik, którego Glaukopis nie zna
    [few] { $count } ikony lub znaczniki, których Glaukopis nie zna
    [many] { $count } ikon lub znaczników, których Glaukopis nie zna
   *[other] { $count } ikon lub znaczników, których Glaukopis nie zna
}
# "Kind", "Time" and "Left out" are the names of the attributes Glaukopis reads and writes, in every language.
home-mindmap-left-out-attributes = { $count ->
    [one] Jeden atrybut inny niż Kind, Time i Left out
    [few] { $count } atrybuty inne niż Kind, Time i Left out
    [many] { $count } atrybutów innych niż Kind, Time i Left out
   *[other] { $count } atrybutów innych niż Kind, Time i Left out
}
home-mindmap-left-out-labels = { $count ->
    [one] Jedna etykieta po pierwszej, która stała się częścią
    [few] { $count } etykiety po pierwszej, która stała się częścią
    [many] { $count } etykiet po pierwszej, która stała się częścią
   *[other] { $count } etykiet po pierwszej, która stała się częścią
}
home-mindmap-left-out-times = { $count ->
    [one] Jeden czas, którego nie dało się odczytać
    [few] { $count } czasy, których nie dało się odczytać
    [many] { $count } czasów, których nie dało się odczytać
   *[other] { $count } czasów, których nie dało się odczytać
}
home-mindmap-left-out-associations = { $count ->
    [one] Jedno powiązanie z tematem, którego nie ma
    [few] { $count } powiązania z tematami, których nie ma
    [many] { $count } powiązań z tematami, których nie ma
   *[other] { $count } powiązań z tematami, których nie ma
}
home-mindmap-left-out-references = { $count ->
    [one] Jeden odsyłacz do obrazu, tabeli lub części, który nie ma tam na co wskazać
    [few] { $count } odsyłacze do obrazów, tabel lub części, które nie mają tam na co wskazać
    [many] { $count } odsyłaczy do obrazów, tabel lub części, które nie mają tam na co wskazać
   *[other] { $count } odsyłaczy do obrazów, tabel lub części, które nie mają tam na co wskazać
}

## Favourite documents (plan: the data folder, more than one window, favourites and the copied space)

home-favourites = Ulubione
# How the documents of the list are sorted, in a menu at a button at its head: what they are sorted by, then which way.
home-sort = Sortuj
home-sort-name = Według nazwy
home-sort-changed = Według daty zmiany
home-sort-a-z = Od A do Z
home-sort-z-a = Od Z do A
home-sort-newest = Od najnowszych
home-sort-oldest = Od najstarszych
home-favourite-add = Dodaj do ulubionych
home-favourite-remove = Usuń z ulubionych

## More than one window (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

home-new-window = Nowe okno
home-open-window = Otwórz w nowym oknie

## A document, or elements of one, dropped on the row of another document or of one of its elements

# Asked before a whole document is moved into another. $name is the document dragged, $into the document it was dropped in.
home-into-title = Przenieść „{ $name }” do dokumentu „{ $into }”?
home-into-message = Staje się tam elementem, ze wszystkim, co jest pod nim, i nie jest już osobnym dokumentem. Dokument trafia do kosza, skąd można go przywrócić.
home-into-confirm = Przenieś
# Said where a shared document was dragged into another: it is not moved.
home-into-shared-title = Dokumentu „{ $name }” nie da się przenieść do innego dokumentu
home-into-shared-message = Jest udostępniony i piszą w nim inni. By go skopiować, przytrzymaj Ctrl podczas przeciągania.
# Said after it was done, with Undo. $name is a document or an element, $into a document.
home-moved-into = „{ $name }” przeniesiono do dokumentu „{ $into }”
home-copied-into = „{ $name }” skopiowano do dokumentu „{ $into }”
home-moved-many-into = { $count ->
    [one] Przeniesiono { $count } element do dokumentu „{ $into }”
    [few] Przeniesiono { $count } elementy do dokumentu „{ $into }”
    [many] Przeniesiono { $count } elementów do dokumentu „{ $into }”
   *[other] Przeniesiono { $count } elementów do dokumentu „{ $into }”
}
home-copied-many-into = { $count ->
    [one] Skopiowano { $count } element do dokumentu „{ $into }”
    [few] Skopiowano { $count } elementy do dokumentu „{ $into }”
    [many] Skopiowano { $count } elementów do dokumentu „{ $into }”
   *[other] Skopiowano { $count } elementów do dokumentu „{ $into }”
}

## The Inbox: the folder that is always there, in which what comes from outside is put as documents

home-inbox = Skrzynka
# In the menu of the Inbox and of each folder in it, ticked on the one that receives what comes from outside.
home-receive-here = Odbieraj tutaj
# On the row of the folder that receives.
home-receives = Odbiera
# Said after elements were dropped on a folder, with Undo: each is a document of its own there.
home-document-of = „{ $name }” jest teraz dokumentem w folderze { $folder }
home-documents-of = { $count ->
    [one] Utworzono { $count } dokument w folderze { $folder }
    [few] Utworzono { $count } dokumenty w folderze { $folder }
    [many] Utworzono { $count } dokumentów w folderze { $folder }
   *[other] Utworzono { $count } dokumentów w folderze { $folder }
}
# In the menu of a folder: files of this computer are made documents in it, text and images; any other file goes to Files.
home-add-files = Dodaj pliki…
# The title of the system's dialog in which the files are chosen.
home-add-files-title = Dodaj pliki
# In the menu of the Inbox: the notes of another program, each made a document.
home-import-notes = Importuj notatki…
