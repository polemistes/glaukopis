# Snippets, which was the notebook: what is collected outside all documents, each thing a snippet (record 0101).

## What is said of it, and of what arrives

notebook-title = Skrawki
# Said where what waits to be taken in could not be made documents.
notebook-unreadable = Nie udało się odczytać tego, co przyszło
# Said under notebook-unreadable of a text written in the window Quick document, by an earlier version or a later one: no document is made of it, and it is tried again at the next start.
notebook-note-unreadable = Szybki dokument zawiera coś, czego ta wersja Glaukopis nie potrafi odczytać. Jest zachowany i nic w nim nie zmieniono.
# Said under notebook-unreadable where a later version of Glaukopis has written in Snippets, in a form of the texts this version does not know.
notebook-later = Skrawki zapisała nowsza wersja Glaukopis. Zaktualizuj Glaukopis, aby je otworzyć.
notebook-redo = Ponów
notebook-name = Nazwa
notebook-write = Pisz albo wklej to, co udało się znaleźć
# What came from outside has arrived: from the plugin for Firefox, the window a thing is written in by itself, a cut of the screen, a phone.
notebook-arrived = Dodano do Skrzynki
notebook-arrived-from = Dodano do Skrzynki: { $title }
notebook-arrived-many = { $count ->
    [one] Dodano do Skrzynki jedną rzecz
    [few] Dodano do Skrzynki { $count } rzeczy
    [many] Dodano do Skrzynki { $count } rzeczy
   *[other] Dodano do Skrzynki { $count } rzeczy
}

## A snippet and its text

# A file a snippet holds, as it stands in the snippet: opened by two presses.
notebook-file-open-named = Otwórz { $name }
notebook-file-not-here = Pliku nie ma na tym urządzeniu

# Files that could not be taken in as snippets, said in one message.
notebook-files-not-taken = Niektórych plików nie udało się przyjąć

# Words selected in a file read in Glaukopis, or a part of a page marked, could not be made a document in the Inbox.
notebook-from-file-not-added = Nie udało się dodać do Skrzynki

## Sources

# Where a photograph was taken, in degrees.
notebook-source-north = { $degrees }° N
notebook-source-south = { $degrees }° S
notebook-source-east = { $degrees }° E
notebook-source-west = { $degrees }° W

notebook-source-reference = Pozycja
notebook-source-url = Adres
notebook-source-page-title = Tytuł
notebook-source-place = Miejsce
notebook-source-words = Źródło
notebook-source-file-name = Nazwa
notebook-source-file-changed = Ostatnia zmiana
# Of a photograph: when it was taken, and where.
notebook-source-file-taken = Data zdjęcia
notebook-source-file-where = Miejsce zdjęcia
notebook-source-element-project = Dokument
notebook-source-element = Element
notebook-source-copied = Skopiowano

# The lists under a snippet: where it came from (its sources), and what else is known of it, each a name and a value.
notebook-from = Skąd
notebook-about = Informacje
# Of a web page: the day it was read.
notebook-source-read = Odczytano
# The way a snippet came: one of notebook-way-….
notebook-about-way = Sposób dodania
# Of a snippet imported from another program: the program.
notebook-about-program = Program
notebook-about-device = Urządzenie
notebook-about-writer = Kto zebrał
# Of a thing shared on a phone: the app it came from.
notebook-about-app = Aplikacja
# Of a part of the screen cut: a window that showed in it, the one in front first, each a line.
notebook-about-window = Okno
# The title of such a window, and the program it is a window of, in brackets.
notebook-about-window-of = { $title } ({ $program })
notebook-about-camera = Aparat
# Of an image: its width and height in pixels.
notebook-about-pixels = Rozmiar
# Of a photograph: which way the camera was held.
notebook-about-turned = Obrót
notebook-about-caption = Podpis
notebook-way-written = Napisano tutaj
notebook-way-pasted = Wklejono
notebook-way-file = Plik
notebook-way-selection = Zaznaczenie w Firefoksie
notebook-way-area = Część strony w Firefoksie
notebook-way-image = Obraz w Firefoksie
notebook-way-page = Strona w Firefoksie
notebook-way-window = Szybki dokument
notebook-way-shared = Udostępniono na telefonie
notebook-way-camera = Aparat w telefonie
notebook-way-screen = Wycięto z ekranu
notebook-way-read = Przeczytano w pliku
notebook-way-import = Zaimportowano

## Folders and tags (the folders are the boxes of the code: record 0159)

## The words read in pictures, and what is made of them

# Words read in the images of snippets, kept for finding.
notebook-read-text = Odczytaj tekst
notebook-reading = { $count ->
    [one] Czytanie { $name }…
    [few] Czytanie { $name } ({ $done } z { $count })…
    [many] Czytanie { $name } ({ $done } z { $count })…
   *[other] Czytanie { $name } ({ $done } z { $count })…
}
notebook-reading-stop = Zatrzymaj
notebook-read-done = { $count ->
    [one] Odczytano tekst obrazu
    [few] Odczytano tekst { $count } obrazów
    [many] Odczytano tekst { $count } obrazów
   *[other] Odczytano tekst { $count } obrazów
}
notebook-read-failed = Nie udało się odczytać tekstu z { $name }
# A book from a stack: the words read in images made text snippets, and a PDF made of a stack's images.
notebook-make-text = Zamień w tekst
# The name of a text snippet made of the words read in an image, by the image's name.
notebook-text-of-image = { $name } (tekst)
notebook-made-text-none = Z tych obrazów nie odczytano żadnych słów
notebook-make-pdf = Utwórz PDF
notebook-making-pdf = { $count ->
    [one] Tworzenie pliku PDF: { $name }…
    [few] Tworzenie pliku PDF: { $name } ({ $done } z { $count })…
    [many] Tworzenie pliku PDF: { $name } ({ $done } z { $count })…
   *[other] Tworzenie pliku PDF: { $name } ({ $done } z { $count })…
}
notebook-pdf-made = { $count ->
    [one] Utworzono PDF o jednej stronie
    [few] Utworzono PDF o { $count } stronach
    [many] Utworzono PDF o { $count } stronach
   *[other] Utworzono PDF o { $count } stronach
}
notebook-pdf-without-words = Pod jego stronami nie ma słów: Tesseract, który je odczytuje, nie jest zainstalowany.
notebook-pdf-failed-pages = { $count ->
    [one] Nie udało się odczytać słów z jednej strony.
    [few] Nie udało się odczytać słów z { $count } stron.
    [many] Nie udało się odczytać słów z { $count } stron.
   *[other] Nie udało się odczytać słów z { $count } stron.
}
notebook-pdf-failed = Z { $name } nie udało się utworzyć pliku PDF

# A copy of the image without what the file says of itself (where and when a
# photograph was taken, with what, and by whom), which the snippet then shows.
notebook-without-details = Usuń metadane
notebook-without-details-nothing = Nie ma metadanych do usunięcia
notebook-without-details-failed = Nie udało się usunąć metadanych

## Notes from other programs

# What is read there are the other programs' notes; what is made of them are documents (notebook-import-done).
notebook-import-title = Importuj notatki
notebook-import-folder = Folder…
notebook-import-file = Plik…
notebook-import-programs = Folder z Obsidian, Joplin, Notion, Bear, Google Keep lub OneNote albo z plikami Markdown i tekstowymi; plik z Evernote (.enex) lub OneNote (.one) albo jeden plik Markdown.
notebook-import-choose-folder = Wybierz folder z notatkami
notebook-import-choose-file = Wybierz plik z notatkami
notebook-import-filter = Notatki
notebook-import-kind = { $kind ->
    [obsidian] Notatki z Obsidian
    [joplin] Notatki z Joplin
    [notion] Notatki z Notion
    [bear] Notatki z Bear
    [evernote] Notatki z Evernote
    [keep] Notatki z Google Keep
    [onenote] Notatki z OneNote
   *[markdown] Pliki Markdown i tekstowe
}
notebook-import-count = { $count ->
    [one] Jedna notatka
    [few] { $count } notatki
    [many] { $count } notatek
   *[other] { $count } notatek
}
notebook-import-files = { $count ->
    [0] bez obrazów i plików
    [one] jeden obraz lub plik
    [few] { $count } obrazy i pliki
    [many] { $count } obrazów i plików
   *[other] { $count } obrazów i plików
}
notebook-import-none = Nie znaleziono tu notatek.
notebook-import-to-know = Uwagi
notebook-import-unread = Nie udało się odczytać tego jako notatek.
notebook-import-do = Importuj
notebook-import-reading = Czytanie { $done } z { $count }: { $name }
# While a document is made of each note that was read.
notebook-import-making = Tworzenie dokumentów…
notebook-import-stop = Zatrzymaj
notebook-import-done = { $count ->
    [one] Zaimportowano jeden dokument do folderu { $folder }
    [few] Zaimportowano { $count } dokumenty do folderu { $folder }
    [many] Zaimportowano { $count } dokumentów do folderu { $folder }
   *[other] Zaimportowano { $count } dokumentów do folderu { $folder }
}
notebook-import-nothing = Nie znaleziono niczego do importu
notebook-import-problems = { $count ->
    [one] Jednej rzeczy nie udało się odczytać: { $first }
    [few] { $count } rzeczy nie udało się odczytać: { $first }
    [many] { $count } rzeczy nie udało się odczytać: { $first }
   *[other] { $count } rzeczy nie udało się odczytać: { $first }
}

## The files of what was taken in, put among the library's

notebook-pane-picture-not-moved = Nie udało się umieścić { $name } wśród plików

## The window in which a thing is written by itself, Quick document (record 0109): what is written goes to the Inbox as a document

# The title of the window.
notebook-note-window-title = Szybki dokument
notebook-note-window-placeholder = Napisz szybki dokument
notebook-note-window-send = Do Skrzynki
notebook-note-window-add-file = Dodaj plik…
# A button in the row of the window: takes away everything written in it, so that it is empty. Undo brings it back.
notebook-note-window-clear = Wyczyść
notebook-note-window-not-sent = Nie udało się umieścić tego w Skrzynce
# Said in a window that stays when what was written in it is sent: the field is empty again.
notebook-note-window-sent = Wysłano do Skrzynki

## Ways in

# Said when a file that is neither text nor image, which came into Snippets, was put among the files of the library instead (Files, beside Snippets). The button Show beside it opens Files at the file.
notebook-ways-in-put = { $count ->
    [one] Umieszczono w Plikach
    [few] Umieszczono { $count } pliki w Plikach
    [many] Umieszczono { $count } plików w Plikach
   *[other] Umieszczono { $count } plików w Plikach
}
# Said when a file that came into Snippets and is neither text nor image could not be put in Files.
notebook-ways-in-not-put = Nie udało się umieścić { $name } w Plikach

## The plugin

# What a page of the web said of itself, in the list About under a snippet taken from it by the plugin for Firefox: who wrote it.
notebook-about-author = Autor
# When the page was published, as the page wrote it.
notebook-about-published = Opublikowano
# The name of the website.
notebook-about-site = Witryna
notebook-about-language = Język
notebook-about-doi = DOI
# Of words selected in Firefox: the address that leads back to the very words on the page.
notebook-about-back = Adres tych słów
# Of an image taken from a page in Firefox: the image's own address.
notebook-about-image = Adres obrazu

## The pages of a PDF made a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of a PDF; a dialog follows.
notebook-pages-to-inbox = Strony do Skrzynki…
notebook-pages-title = Strony „{ $name }” do Skrzynki
# Under the title of the dialog.
notebook-pages-beside = Powstaje dokument z elementem dla każdej strony.
notebook-pages-range = Strony
notebook-pages-counting = Liczenie stron…
# The choice of every page of the PDF, with how many it has.
notebook-pages-all = { $count ->
    [one] Wszystkie, jedna strona
    [few] Wszystkie { $count } strony
    [many] Wszystkie { $count } stron
   *[other] Wszystkie { $count } stron
}
# Before the first page of a range, and before the last: from 4 to 9.
notebook-pages-from = Od
notebook-pages-to = do
notebook-pages-resolution = Rozdzielczość (dpi)
# Under the resolution.
notebook-pages-scans = Zeskanowane strony zachowują swój oryginalny obraz.
notebook-pages-go = Utwórz dokument
# In the line at the foot of the window, while the pictures are made.
notebook-pages-working = Tworzenie obrazów ze stron „{ $name }”…
notebook-pages-progress = Tworzenie obrazów ze stron „{ $name }”, strona { $done } z { $count }
# What a snippet made of a page is called where the PDF gives the page no number in print.
notebook-page-named = Strona { $number }
# The message when the document is made.
notebook-pages-made = { $count ->
    [one] Utworzono dokument z jedną stroną
    [few] Utworzono dokument z { $count } stronami
    [many] Utworzono dokument z { $count } stronami
   *[other] Utworzono dokument z { $count } stronami
}
notebook-pages-left-out = { $count ->
    [one] Jednej strony nie udało się narysować.
    [few] { $count } stron nie udało się narysować.
    [many] { $count } stron nie udało się narysować.
   *[other] { $count } stron nie udało się narysować.
}
notebook-pages-failed = Ze stron „{ $name }” nie udało się utworzyć dokumentu

## The image of a snippet edited (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of an image snippet and above its image: opens the image in the editor of images.
notebook-edit-image = Edytuj
# The message when the edited image has taken the place of the snippet's image, with Undo.
notebook-image-edited = Obraz został edytowany

# An image snippet split in two (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 4).
notebook-image-split = Obraz podzielono na dwa

# The images of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 5).
# In the menu of a stack and of image snippets selected.
notebook-split-pages = Podziel strony…
notebook-split-pages-title = Podziel strony „{ $name }”
notebook-split-pages-title-selected = Podziel strony zaznaczonych obrazów
# What the pages are of, where the images were selected and are in no one stack.
notebook-split-selected = zaznaczone obrazy
# How many of the images are to be split: "312 of 320 to be split".
notebook-split-pages-to-split = Do podziału: { $split } z { $count }
# The button that goes to the next image whose fold was not sure.
notebook-split-pages-unsure = { $count ->
    [one] Jeden niepewny
    [few] { $count } niepewne
    [many] { $count } niepewnych
   *[other] { $count } niepewnych
}
notebook-split-pages-not-sure = Nie wiadomo na pewno, gdzie jest zagięcie
notebook-split-pages-alike = To samo miejsce dla wszystkich
notebook-split-pages-order = Kolejność stron
notebook-split-pages-left-first = Najpierw lewa strona
notebook-split-pages-right-first = Najpierw prawa strona
notebook-split-pages-cut-away = Odetnij
notebook-split-pages-cut-none = Nic
notebook-split-pages-cut-little = Trochę
notebook-split-pages-cut-more = Więcej
notebook-split-pages-go = Podziel
# The mark in the corner of an image: pressed, it is to be split.
notebook-split-pages-mark = Podziel ten obraz
notebook-split-pages-large = Pokaż duży
notebook-split-pages-back = Wróć do wszystkich obrazów
notebook-split-pages-previous = Poprzedni obraz
notebook-split-pages-next = Następny obraz
notebook-split-pages-images = Obrazy
# The line at the foot of the window while the folds are looked for, and while the images are split.
notebook-split-looking = Szukanie zagięć w „{ $name }”, obraz { $done } z { $count }
notebook-split-working = Dzielenie stron „{ $name }”, obraz { $done } z { $count }
notebook-split-failed = Nie udało się podzielić stron „{ $name }”
# What the new stack is called: the old one's name with (pages) after it; for images selected, no stack.
notebook-split-pages-stack-named = { $name } (strony)
notebook-split-pages-stack = Strony
notebook-split-left-whole = { $count ->
    [one] Jednego obrazu nie udało się podzielić; jest tam w całości.
    [few] { $count } obrazów nie udało się podzielić; są tam w całości.
    [many] { $count } obrazów nie udało się podzielić; są tam w całości.
   *[other] { $count } obrazów nie udało się podzielić; są tam w całości.
}

# Straightening each page of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 7).
notebook-split-pages-straighten = Wyprostuj każdą stronę

# One edit to all the images of a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, later stage 8).
# The line at the foot of the window while the images are edited.
notebook-edit-all-working = Edycja obrazów „{ $name }”, obraz { $done } z { $count }
notebook-edit-all-failed = Nie udało się edytować obrazów „{ $name }”
notebook-edit-all-done = { $count ->
    [one] Edytowano jeden obraz
    [few] Edytowano { $count } obrazy
    [many] Edytowano { $count } obrazów
   *[other] Edytowano { $count } obrazów
}
notebook-edit-all-left = { $count ->
    [one] Jednego obrazu nie udało się edytować i jest taki, jaki był.
    [few] { $count } obrazów nie udało się edytować i są takie, jakie były.
    [many] { $count } obrazów nie udało się edytować i są takie, jakie były.
   *[other] { $count } obrazów nie udało się edytować i są takie, jakie były.
}

## Snippets converted into the Inbox, asked at the first start of a version that has no Snippets (`notebook/converting.ts`)

notebook-converting-title = Skrawki stają się Skrzynką
# $count is how many snippets and stacks there are.
notebook-converting-message = { $count ->
    [one] To, co przychodzi z zewnątrz, jest teraz dokumentem w folderze Skrzynka. Jedyna rzecz w Skrawkach staje się tam dokumentem.
    [few] To, co przychodzi z zewnątrz, jest teraz dokumentem w folderze Skrzynka. Skrawki i stosy ze Skrawków ({ $count }) stają się tam dokumentami: skrawek dokumentem, a stos dokumentem, którego elementami są jego skrawki.
    [many] To, co przychodzi z zewnątrz, jest teraz dokumentem w folderze Skrzynka. Skrawki i stosy ze Skrawków ({ $count }) stają się tam dokumentami: skrawek dokumentem, a stos dokumentem, którego elementami są jego skrawki.
   *[other] To, co przychodzi z zewnątrz, jest teraz dokumentem w folderze Skrzynka. Skrawki i stosy ze Skrawków ({ $count }) stają się tam dokumentami: skrawek dokumentem, a stos dokumentem, którego elementami są jego skrawki.
}
notebook-converting-not-kept = Ich znaczniki, teksty na początek, powiązania między skrawkami i to, gdzie leżały na planszy, nie zostają zachowane. Zostaje zachowany każdy tekst, obraz i źródło.
notebook-converting-looking = Czytanie Skrawków
notebook-converting-waiting = Czekanie na twoje inne komputery, by niczego nie konwertować dwa razy
notebook-converting-go-on = Konwertuj bez czekania
notebook-converting-going = Konwersja Skrawków: { $done } z { $count }
# Said after the converting, over a list of the names of the snippets and stacks that could not be made documents.
notebook-converting-failed-title = { $count ->
    [one] Jednej rzeczy ze Skrawków nie udało się przekonwertować
    [few] { $count } rzeczy ze Skrawków nie udało się przekonwertować
    [many] { $count } rzeczy ze Skrawków nie udało się przekonwertować
   *[other] { $count } rzeczy ze Skrawków nie udało się przekonwertować
}
notebook-converting-failed-message = Skrawki zostają na tym komputerze, jak były.
