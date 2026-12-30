# What the core says to the one who uses the application, in English.
# See locales/README.md.

## Errors, as they are shown after what was being done.

error-parse = nie udało się odczytać { $path }: { $message }
error-not-found = nie znaleziono: { $what }

## The programs the application works with: Pandoc, Typst, Tesseract.

program-missing = { $program } nie jest zainstalowany lub nie można go znaleźć
# A program that is there, but older than what Glaukopis needs.
program-too-old = Zainstalowany jest { $program } w wersji { $version }. Glaukopis potrzebuje wersji { $least } lub nowszej.
program-failed = { $program } zawiódł: { $message }
# What a program that failed without a word is said to have done: the status is "exit status: 1".
program-ended = zakończył się tak: { $status }
program-stopped = { $program } został zatrzymany.

## What was being done when the system said no, shown before what it said:
## "reading /home/…/library.bib: Permission denied".

io-reading = odczyt { $path }
io-writing = zapis { $path }
io-creating = tworzenie { $path }
io-creating-directory-in = tworzenie folderu w { $path }
io-creating-temporary-in = tworzenie pliku tymczasowego w { $path }
io-creating-temporary = tworzenie folderu tymczasowego
io-opening = otwieranie { $path }
io-removing = usuwanie { $path }
io-copying = kopiowanie { $path }
io-flushing = zapisywanie { $path } na dysk
io-replacing = zastępowanie { $path }
io-backing-up = tworzenie kopii zapasowej { $path }
io-setting-aside = odkładanie na bok { $path }
io-storing = zachowywanie { $path }
io-no-directory = { $path } nie ma folderu nadrzędnego
# $most is in megabytes.
io-too-large = { $path } ma więcej niż { $most } MB, a większych plików się nie czyta
io-not-an-archive = { $path } nie jest archiwum zip: { $error }

## A file of the application's own that could not be read: it is set aside,
## under its name with the time added, and the application goes on without
## it. Shown at the foot of the window.

# $path is where the file was; $aside the name it has now, in the same folder; $cause what was wrong with it.
core-set-aside = Nie udało się odczytać { $path }; plik odłożono na bok jako { $aside } w tym samym folderze, a Glaukopis pracuje dalej bez tego, co w nim było. Co było nie tak: { $cause }

## The network.

network-timeout = { $host } nie odpowiedział na czas
network-host-not-found = nie można znaleźć { $host }; czy jest połączenie z siecią?
network-unreachable = { $host } jest nieosiągalny
network-nothing-there = { $host } nie ma nic pod tym adresem
network-wait = { $host } prosi, by odczekać, zanim zapytamy znowu
network-status = { $host } odpowiedział błędem ({ $status })
# $most is in megabytes.
network-too-large = { $host } odpowiedział czymś większym, niż Glaukopis przyjmuje ({ $most } MB)
network-tls = nie udało się nawiązać bezpiecznego połączenia z { $host }: to urządzenie może nie ufać jego certyfikatowi albo coś po drodze, jak serwer proxy lub zapora, stoi na przeszkodzie
network-redirects = { $host } zbyt wiele razy odsyłał pytanie z jednego adresu pod inny
network-stalled = odpowiedź z { $host } przestała nadchodzić
network-not-understood = { $host } odpowiedział w sposób, którego nie dało się zrozumieć
# What else went wrong; what was said of it is in the log of the run.
network-failed = nie udało się zapytać { $host }; dlaczego, mówi dziennik tego uruchomienia
# A way of asking, GET or POST, that the application does not use.
network-method = { $method } nie jest sposobem pytania, którego się tu używa

## When the application is opened a second time.

core-in-use-title = Glaukopis jest już otwarty
core-in-use = Glaukopis jest już otwarty i pracuje w { $path }. Tylko jeden może tam pracować naraz, by jeden nie nadpisywał tego, co zapisał drugi. Pracuj dalej w tym, który jest otwarty.

## When the application cannot start: its data cannot be made or read.

core-start-failed-title = Glaukopis nie mógł się uruchomić
# What went wrong is given after the colon, as "creating /home/…/library: Permission denied".
core-start-failed = Glaukopis nie mógł się uruchomić. Co poszło nie tak: { $error }
# Said after core-start-failed, where the log of the run could be written.
core-start-failed-log = Więcej o tym, co się stało, jest w dzienniku tego uruchomienia, { $log }

## When something goes wrong inside Glaukopis itself.

# What the program said of itself is given after the colon, in English.
core-worker-panicked = Coś zawiodło wewnątrz Glaukopis i to, co było robione, zostało przerwane: { $message }. Więcej jest w dzienniku tego uruchomienia.

## The data folder chosen by the writer (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

core-data-cannot-open-title = Nie udało się otworzyć folderu
core-data-cannot-open = Glaukopis trzyma wszystko w { $path }, a tego folderu nie udało się otworzyć: { $error }
core-data-usual = Użyj zwykłego folderu
core-data-quit = Zakończ
core-data-move-failed = Wszystko zostaje w { $from }: nie udało się tego przenieść do { $to }. { $error }
# A file of the data folder that is not whole where it was copied to.
core-data-not-copied = { $path } nie skopiowano w całości.
core-data-inside = { $to } leży wewnątrz { $from } albo { $from } wewnątrz niego.

# Said in place of the window where the data folder was written by a later version than this one. Glaukopis then ends, with nothing changed.
core-data-later = Folder danych zapisała nowsza wersja Glaukopis. Zaktualizuj Glaukopis, aby go otworzyć.
