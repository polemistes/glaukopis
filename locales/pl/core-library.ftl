# What the core says of the library of references, in English.
# See locales/README.md.

## The authors of a reference, as the lists show them.

core-library-two-names = { $first } i { $second }
core-library-three-names = { $first }, { $second } i { $third }
core-library-et-al = { $first } i in.
# The names of the editors, where a work has editors and no authors.
core-library-edited = { $count ->
    [one] { $names } (red.)
    [few] { $names } (red.)
    [many] { $names } (red.)
   *[other] { $names } (red.)
}

## Reading the library, and a reference as it is typed.

# A fault in the file of the library, and the line it is on.
core-library-line = wiersz { $line }: { $message }
core-library-line-sentence = Wiersz { $line }: { $message }.
core-library-key-changed = klucz „{ $from }” zmieniono na „{ $to }”
core-library-no-entry = Nie ma tu wpisu. Wpis zaczyna się od @ i typu, jak @book{"{"}klucz, …{"}"}.
core-library-many-entries = { $count ->
    [one] Jest tu { $count } wpis; oczekiwano jednego.
    [few] Są tu { $count } wpisy; oczekiwano jednego.
    [many] Jest tu { $count } wpisów; oczekiwano jednego.
   *[other] Jest tu { $count } wpisów; oczekiwano jednego.
}

## Changing a reference.

core-library-bad-key = „{ $key }” nie może być kluczem cytowania.
core-library-key-letters = Klucz cytowania może zawierać tylko litery, cyfry oraz - _ : . Spróbuj „{ $key }”.
core-library-key-taken = Klucz cytowania „{ $key }” jest już używany.
core-library-no-type = Pozycja nie ma typu publikacji.
core-library-not-a-type = „{ $kind }” nie jest typem publikacji.
core-library-merge-itself = Wpisu nie można scalić z nim samym.

## What was not found, shown after "not found: ".

core-library-the-reference = pozycja
core-library-the-stored-file = przechowywany plik { $path }
core-library-the-file = plik { $path }
core-library-file-is-program = „{ $name }” to program lub skrypt. Glaukopis nie uruchamia programów, więc go nie otwarto.
core-library-the-collection = kolekcja
core-library-the-collection-to-put-in = kolekcja, do której ją włożyć
core-library-the-collection-to-move-to = kolekcja, do której ją przenieść

## Collections.

core-library-collection-needs-name = Kolekcja musi mieć nazwę.
core-library-collection-exists = Jest tu już kolekcja o nazwie „{ $name }”.
core-library-collection-in-itself = Kolekcji nie można włożyć do niej samej.

## The files of references.

core-library-not-in-library = „{ $path }” nie jest ścieżką wśród plików
core-library-not-a-file = { $path } nie jest plikiem

## The files of the library and their folders.

core-library-the-file-of-library = plik
core-library-the-folder = folder
core-library-needs-name = Potrzebna jest nazwa.
core-library-name-too-long = Ta nazwa jest za długa.
core-library-folder-in-itself = Folderu nie można włożyć do niego samego.
# Why a file was not given to the reference chosen for it, when files are gone through.
core-library-assign-file-gone = Pliku nie przydzielono do jego pozycji: nie ma go już wśród twoich plików.
core-library-assign-reference-gone = Pliku „{ $name }” nie przydzielono do jego pozycji: nie masz już tej pozycji.
core-library-assign-stored-gone = Pliku „{ $name }” nie przydzielono do jego pozycji: nie ma go już tam, gdzie był przechowywany, { $path }.
# The library file has bytes that are not UTF-8, as an editor that saves in Latin-1 writes them; $aside is the name of the copy kept in the same folder.
core-library-not-utf8 = { $path } zawiera litery, które nie są w UTF-8, tak jak zapisuje je edytor używający innego kodowania. Są odczytywane jako � i tak zostaną zapisane; plik w dawnej postaci zachowano jako { $aside } w tym samym folderze.

# One place for files (ADR 0070).
# A file of a kind that has no thumbnail, or one that could not be read for it; the interface shows the kind's icon instead.
core-library-no-small = plików tego typu nie pokazuje się w pomniejszeniu
# An image of the old store of pictures whose file was not there when it was taken into the library.
core-library-picture-missing = Obrazu „{ $name }” nie przyjęto do plików: brakuje jego pliku.
# An image of the old store of pictures whose file does not hold what its name says.
core-library-picture-not-itself = Obrazu „{ $name }” nie przyjęto do plików: jego plik nie jest tym obrazem, którym był.
# Bookmarks in a file (sources in tabs, 2026-10-29).
core-library-too-many-bookmarks = Plik może mieć najwyżej { $most } zakładek.
core-library-bookmark-no-place = Zakładka musi być na którejś stronie pliku.
