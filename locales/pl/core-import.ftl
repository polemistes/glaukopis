# What the core says of references brought in from elsewhere, in English.
# See locales/README.md.

## Where the references came from, as the list of them says: "3 references in pasted text".

core-import-pasted = wklejony tekst
core-import-files = { $count ->
    [one] { $count } plik
    [few] { $count } pliki
    [many] { $count } plików
   *[other] { $count } plików
}

## Files of BibTeX and BibLaTeX.

core-import-file-not-found = Nie znaleziono pliku „{ $name }”.
core-import-empty-entry = Wiersz { $line }: wpis „{ $key }” jest pusty i został pominięty.
# Where in a file a reference that has no key was found.
core-import-origin-line = wiersz { $line }
core-import-origin-key-line = { $key }, wiersz { $line }

## What went wrong as the references were taken in, each after the reference
## it concerns: Nagy 1979 “The Best of the Achaeans”.

core-import-title = „{ $title }”
core-import-merge-gone = { $reference }: wpisu, z którym miał być scalony, już nie ma

## PDF files.

core-import-not-a-pdf = { $name } nie jest plikiem PDF.
# The service is a name: Crossref, DataCite.
core-import-details-from = Dane pochodzą z { $service }.
core-import-number-unknown = W pliku znaleziono numer, ale bazy danych nic o nim nie wiedzą; dane pochodzą z samego pliku i trzeba je sprawdzić.
core-import-databases-failed = Nie udało się zapytać baz danych ({ $error }); dane pochodzą z samego pliku i trzeba je sprawdzić.

## Zotero.

core-import-zotero-my-library = Moja biblioteka
core-import-zotero-group = Grupa { $id }
core-import-zotero-the-library = biblioteka { $id } w Zotero
core-import-zotero-own-library = własna biblioteka użytkownika w Zotero
core-import-zotero-the-collection = kolekcja { $key } w Zotero
core-import-zotero-unknown-base = Nie znaleziono pliku „{ $name }”. Zotero odsyła do niego z folderu, który samo wybrało, a który nie jest tu znany.
core-import-zotero-empty-item = Element { $key } w Zotero jest pusty i został pominięty.
core-import-zotero-alone = { $count ->
    [one] Pominięto { $count } plik lub notatkę, bo w Zotero nie należy do żadnej pozycji.
    [few] Pominięto { $count } pliki i notatki, bo w Zotero nie należą do żadnej pozycji.
    [many] Pominięto { $count } plików i notatek, bo w Zotero nie należą do żadnej pozycji.
   *[other] Pominięto { $count } plików i notatek, bo w Zotero nie należą do żadnej pozycji.
}
# The role is Zotero's own name for it: "recipient", "reviewed author".
core-import-zotero-not-a-field = Zotero podaje { $name } jako { $role }, na co BibLaTeX nie ma pola. Nazwisko pominięto.
core-import-zotero-collaborator = Zotero podaje { $name } w roli „{ $role }”, na którą BibLaTeX nie ma pola. Nazwisko umieszczono wśród współpracowników, a roli nie zachowano.
core-import-zotero-collaborator-unnamed = Zotero podaje { $name } w roli, której nie nazywa, a BibLaTeX nie ma na to pola. Nazwisko umieszczono wśród współpracowników.
core-import-zotero-left-out = Pole Zotero „{ $field }” nie ma odpowiednika w BibLaTeX i zostało pominięte: { $value }

## Zotero's database.

core-import-zotero-no-database = baza danych Zotero ({ $file }) w { $path }
core-import-zotero-copying = kopiowanie { $path } do folderu tymczasowego
core-import-zotero-locked = Zotero trzyma { $path } pod blokadą, gdy działa, więc nie udało się tego odczytać. Zamknij Zotero i importuj ponownie
core-import-zotero-empty = plik jest pusty
core-import-zotero-disturbed = Zotero zapisywało swoją bazę danych w czasie, gdy była czytana. Jeśli czegoś brakuje, zamknij Zotero i importuj ponownie.
core-import-zotero-backup-read = Nie udało się odczytać bazy danych Zotero ({ $error }). Zamiast niej odczytano jej kopię zapasową, { $backup }: brakuje tego, co zmieniono w Zotero po zrobieniu kopii.
core-import-zotero-backup-read-locked = Zotero trzyma swoją bazę danych pod blokadą, gdy działa, więc nie udało się jej odczytać. Zamiast niej odczytano jej kopię zapasową, { $backup }: brakuje tego, co zmieniono w Zotero od jej utworzenia. Zamknij Zotero i importuj ponownie, by odczytać samą bazę.
core-import-zotero-not-a-database = { $path } nie jest bazą danych Zotero.
core-import-zotero-unreadable = Baza danych Zotero ma postać, której nie da się tu odczytać: { $what }. Jeśli zapisała ją stara wersja Zotero, jednorazowe otwarcie jej w bieżącej wersji ją uaktualni.
core-import-zotero-unreadable-version = Baza danych Zotero ma postać, której nie da się tu odczytać (wersja { $version } bazy Zotero): { $what }. Jeśli zapisała ją stara wersja Zotero, jednorazowe otwarcie jej w bieżącej wersji ją uaktualni.
core-import-zotero-no-table = brakuje tabeli „{ $table }”
core-import-zotero-no-column = tabela „{ $table }” nie ma kolumny „{ $column }”
# What is lacking where a table is not there: one of the six below.
core-import-zotero-no-optional = Baza danych Zotero nie ma tabeli „{ $table }” w znanej tu postaci: { $consequence }.
core-import-zotero-no-bin = elementów z kosza Zotero nie da się odróżnić od pozostałych
core-import-zotero-no-collections = kolekcje nie zostały odczytane
core-import-zotero-no-attachments = załączone pliki nie zostały odczytane
core-import-zotero-no-notes = notatki nie zostały odczytane
core-import-zotero-no-keywords = słowa kluczowe nie zostały odczytane
core-import-zotero-no-group-names = nazwy bibliotek grupowych nie są znane

## PDF files, as they are read for a reference.

core-import-pdf-empty = Plik „{ $name }” jest pusty.
core-import-pdf-not-a-pdf = Plik „{ $name }” nie jest plikiem PDF.
core-import-pdf-not-started = Nie udało się odczytać „{ $name }”, bo nie dało się uruchomić procesu, który by go czytał: { $message }
core-import-pdf-unreadable = Nie udało się odczytać pliku: jest uszkodzony, chroniony hasłem albo za duży.
core-import-pdf-scan = Plik nie ma warstwy tekstowej: to skan.
core-import-pdf-from-file = Dane pochodzą z samego pliku, nie z katalogu, i trzeba je sprawdzić.
core-import-pdf-from-metadata = W pliku nie znaleziono DOI ani ISBN; dane pochodzą z metadanych pliku i trzeba je sprawdzić.
core-import-pdf-unknown = W pliku nie znaleziono DOI ani ISBN, a jego metadane nie mówią, czym jest: dane trzeba uzupełnić.

## Tables, from files of text and of sheets.

core-import-table-too-large = Plik ma { $size } MB. Tabelę czyta się z pliku o wielkości najwyżej { $most } MB.
core-import-table-kinds = Tabele czyta się z plików CSV i innych tekstowych, w których wartości rozdziela przecinek, średnik lub tabulator, oraz z arkuszy LibreOffice (.ods) i Excela (.xlsx, .xls).
core-import-table-empty = W pliku nic nie ma.
# The rows are a number, or where the counting was given up, the message below.
core-import-table-rows = Tabela ma { $rows } wierszy. Tabela w tekście może mieć najwyżej { $most }: to nie arkusz kalkulacyjny.
core-import-table-columns = Tabela ma { $columns } kolumn. Tabela w tekście może mieć najwyżej { $most }: to nie arkusz kalkulacyjny.
core-import-table-more-than = ponad { $count }

## Files brought in, to become documents.

core-import-document-stopped = Wczytywanie zostało przerwane.
core-import-pdfs-stopped = Ustalanie, czym są pliki, zostało przerwane. Niczego nie dodano.
core-import-document-kind = „{ $file }” nie jest plikiem, który można wczytać. Wczytać można: Word (DOCX), OpenDocument (ODT), Markdown, HTML, LaTeX, RTF, EPUB, Org, reStructuredText, Typst i zwykły tekst.
core-import-document-too-large = „{ $file }” ma więcej niż 50 MB, a tyle nie da się wczytać.
core-import-document-too-deep = „{ $file }” jest zagnieżdżony zbyt głęboko, by go wczytać: jego części leżą jedna w drugiej głębiej, niż da się odczytać, na kilkuset poziomach. Stronę zapisaną z witryny można zapisać ponownie jako zwykły HTML albo skopiować jej tekst do nowego dokumentu.
# The kind is the kind of file: Word (DOCX), plain text.
core-import-document-unreadable = Nie udało się odczytać „{ $file }” jako { $kind }. Plik może być uszkodzony albo innego rodzaju, niż mówi jego nazwa. Pandoc, który go czyta, powiedział: { $message }
core-import-document-pandoc-unreadable = nie udało się odczytać tego, co Pandoc zrobił z „{ $file }”: { $error }
# The title of a document made of a file that has none, nor a name.
core-import-document-untitled = Bez tytułu
core-import-document-plain-text = zwykły tekst
core-import-document-notebook = notatnik Jupyter

## What the one who brings a file in should know of it.

core-import-document-found = { $count ->
    [one] { $made ->
        [all] Znaleziono { $count } cytowanie, które nie jest jeszcze powiązane z żadną z twoich pozycji; zrobił je program zarządzający bibliografią. Pozostaje tekstem, tak jak je zapisano, i można je przejrzeć po wczytaniu pliku, a także później.
       *[none] Znaleziono { $count } cytowanie, które nie jest jeszcze powiązane z żadną z twoich pozycji. Pozostaje tekstem, tak jak je zapisano, i można je przejrzeć po wczytaniu pliku, a także później.
    }
    [few] { $made ->
        [all] Znaleziono { $count } cytowania, które nie są jeszcze powiązane z twoimi pozycjami; wszystkie zrobił program zarządzający bibliografią. Pozostają tekstem, tak jak je zapisano, i można je przejrzeć po wczytaniu pliku, a także później.
        [some] Znaleziono { $count } cytowania, które nie są jeszcze powiązane z twoimi pozycjami; { $some } z nich zrobił program zarządzający bibliografią. Pozostają tekstem, tak jak je zapisano, i można je przejrzeć po wczytaniu pliku, a także później.
       *[none] Znaleziono { $count } cytowania, które nie są jeszcze powiązane z twoimi pozycjami. Pozostają tekstem, tak jak je zapisano, i można je przejrzeć po wczytaniu pliku, a także później.
    }
    [many] { $made ->
        [all] Znaleziono { $count } cytowań, które nie są jeszcze powiązane z twoimi pozycjami; wszystkie zrobił program zarządzający bibliografią. Pozostają tekstem, tak jak je zapisano, i można je przejrzeć po wczytaniu pliku, a także później.
        [some] Znaleziono { $count } cytowań, które nie są jeszcze powiązane z twoimi pozycjami; { $some } z nich zrobił program zarządzający bibliografią. Pozostają tekstem, tak jak je zapisano, i można je przejrzeć po wczytaniu pliku, a także później.
       *[none] Znaleziono { $count } cytowań, które nie są jeszcze powiązane z twoimi pozycjami. Pozostają tekstem, tak jak je zapisano, i można je przejrzeć po wczytaniu pliku, a także później.
    }
   *[other] { $made ->
        [all] Znaleziono { $count } cytowań, które nie są jeszcze powiązane z twoimi pozycjami; wszystkie zrobił program zarządzający bibliografią. Pozostają tekstem, tak jak je zapisano, i można je przejrzeć po wczytaniu pliku, a także później.
        [some] Znaleziono { $count } cytowań, które nie są jeszcze powiązane z twoimi pozycjami; { $some } z nich zrobił program zarządzający bibliografią. Pozostają tekstem, tak jak je zapisano, i można je przejrzeć po wczytaniu pliku, a także później.
       *[none] Znaleziono { $count } cytowań, które nie są jeszcze powiązane z twoimi pozycjami. Pozostają tekstem, tak jak je zapisano, i można je przejrzeć po wczytaniu pliku, a także później.
    }
}
core-import-document-endnote = { $count ->
    [one] { $count } cytowanie zrobione przez EndNote wczytano jako tekst, który pokazuje, i nie ma go wśród niepowiązanych cytowań: nie udało się odczytać tego, co EndNote mówi o dziełach.
    [few] { $count } cytowania zrobione przez EndNote wczytano jako tekst, który pokazują, i nie ma ich wśród niepowiązanych cytowań: nie udało się odczytać tego, co EndNote mówi o dziełach.
    [many] { $count } cytowań zrobionych przez EndNote wczytano jako tekst, który pokazują, i nie ma ich wśród niepowiązanych cytowań: nie udało się odczytać tego, co EndNote mówi o dziełach.
   *[other] { $count } cytowań zrobionych przez EndNote wczytano jako tekst, który pokazują, i nie ma ich wśród niepowiązanych cytowań: nie udało się odczytać tego, co EndNote mówi o dziełach.
}
core-import-document-bookmarks = { $count ->
    [one] Plik trzyma { $count } cytowanie w zakładce, a tego, co cytuje, nie udało się odczytać: pozostaje zwykłym tekstem. Zotero trzyma je inaczej, gdy tak każą jego ustawienia dokumentu.
    [few] Plik trzyma { $count } cytowania w zakładkach, a tego, co cytują, nie udało się odczytać: pozostają zwykłym tekstem. Zotero trzyma je inaczej, gdy tak każą jego ustawienia dokumentu.
    [many] Plik trzyma { $count } cytowań w zakładkach, a tego, co cytują, nie udało się odczytać: pozostają zwykłym tekstem. Zotero trzyma je inaczej, gdy tak każą jego ustawienia dokumentu.
   *[other] Plik trzyma { $count } cytowań w zakładkach, a tego, co cytują, nie udało się odczytać: pozostają zwykłym tekstem. Zotero trzyma je inaczej, gdy tak każą jego ustawienia dokumentu.
}
core-import-document-bibliography = Plik ma bibliografię pod nagłówkiem „{ $heading }”. Wczytano ją jako tekst, jak resztę. Glaukopis tworzy własną bibliografię z tego, co jest cytowane.
core-import-document-bibliography-made = Plik ma bibliografię, którą zrobił program zarządzający bibliografią. Wczytano ją jako tekst, jak resztę. Glaukopis tworzy własną bibliografię z tego, co jest cytowane.
core-import-document-tracked = Plik ma śledzone zmiany. Tekst wczytano w postaci, jaką ma po przyjęciu ich wszystkich.
core-import-document-comments = Plik ma komentarze na marginesie; pominięto je.
core-import-document-heading-notes = { $count ->
    [one] Przypis do nagłówka stoi na początku tekstu pod nim: nagłówek nie może mieć przypisu.
    [few] { $count } przypisy do nagłówków stoją na początku tekstu pod nimi: nagłówek nie może mieć przypisu.
    [many] { $count } przypisów do nagłówków stoi na początku tekstu pod nimi: nagłówek nie może mieć przypisu.
   *[other] { $count } przypisów do nagłówków stoi na początku tekstu pod nimi: nagłówek nie może mieć przypisu.
}
core-import-document-headings = { $count ->
    [one] { $count } nagłówek w cytacie, liście lub tabeli wczytano jako akapit pogrubiony.
    [few] { $count } nagłówki w cytatach, listach lub tabelach wczytano jako akapity pogrubione.
    [many] { $count } nagłówków w cytatach, listach lub tabelach wczytano jako akapity pogrubione.
   *[other] { $count } nagłówków w cytatach, listach lub tabelach wczytano jako akapity pogrubione.
}
core-import-document-rules = { $count ->
    [one] Pominięto { $count } linię poziomą.
    [few] Pominięto { $count } linie poziome.
    [many] Pominięto { $count } linii poziomych.
   *[other] Pominięto { $count } linii poziomych.
}
core-import-document-raw = { $count ->
    [one] Pominięto { $count } kawałek surowego HTML lub TeX-a.
    [few] Pominięto { $count } kawałki surowego HTML lub TeX-a.
    [many] Pominięto { $count } kawałków surowego HTML lub TeX-a.
   *[other] Pominięto { $count } kawałków surowego HTML lub TeX-a.
}
core-import-document-pictures-wanting = { $count ->
    [one] { $count } obrazu z pliku nie ma w odczytanym tekście, więc został pominięty. Może znajdować się w nagłówku lub stopce stron albo w rysunku.
    [few] { $count } obrazów z pliku nie ma w odczytanym tekście, więc zostały pominięte. Mogą znajdować się w nagłówku lub stopce stron albo w rysunku.
    [many] { $count } obrazów z pliku nie ma w odczytanym tekście, więc zostały pominięte. Mogą znajdować się w nagłówku lub stopce stron albo w rysunku.
   *[other] { $count } obrazów z pliku nie ma w odczytanym tekście, więc zostały pominięte. Mogą znajdować się w nagłówku lub stopce stron albo w rysunku.
}

## A picture of a file brought in that is left out, and why.

core-import-document-picture-left-out = Obraz „{ $name }” pominięto: { $why }.
core-import-document-picture-kind = jest typu, którego się nie czyta ({ $kind })
core-import-document-picture-not-read = obrazów tego typu się nie czyta
core-import-document-picture-unreadable = nie udało się go odczytać
core-import-document-picture-network = jest w sieci, a stamtąd niczego się nie pobiera
core-import-document-picture-not-taken-out = nie udało się go wydobyć z pliku
core-import-document-picture-outside = nie jest w pliku, lecz gdzie indziej na tym komputerze, a stamtąd się go nie bierze
core-import-document-picture-outside-folder = leży poza folderem wczytywanego pliku, a ten bierze tylko pliki ze swojego folderu i spod niego
core-import-document-picture-not-found = nie znaleziono go tam, gdzie wskazuje wczytywany plik
core-import-document-picture-too-large = ma więcej niż 50 MB
core-import-document-picture-file-unreadable = nie udało się odczytać pliku

## What a file brought in takes in from other files (LaTeX's \input, the includes
## of reStructuredText, Org, AsciiDoc and Typst), and what was left out.
## $name is the file as the file brought in names it.

core-import-document-include-outside = Dołączany plik „{ $name }” leży poza folderem wczytywanego pliku i został pominięty: wczytywany plik czyta tylko pliki ze swojego folderu i spod niego.
core-import-document-include-not-found = Dołączanego pliku „{ $name }” nie znaleziono w folderze wczytywanego pliku i został pominięty.
core-import-document-include-network = Dołączany plik „{ $name }” jest w sieci, a stamtąd niczego się nie pobiera: został pominięty.
core-import-document-include-unreadable = Dołączanego pliku „{ $name }” nie udało się odczytać jako tekstu (UTF-8) i został pominięty.
core-import-document-include-circle = Plik „{ $name }” dołącza sam siebie przez pliki, które dołącza; odczytano go raz.
core-import-document-include-too-deep = Plik „{ $name }” pominięto: dołączane pliki dołączają kolejne głębiej niż na { $count } poziomów.
core-import-document-include-too-large = Plik „{ $name }” pominięto: razem z dołączanymi plikami miałby więcej niż 50 MB.
# A Typst module imported as a whole (#import "file.typ" or #import "file.typ" as name).
core-import-document-include-module = Plik Typst „{ $name }” jest importowany w całości, pod własną nazwą, czego tu się nie czyta; został pominięty. To, co importuje się z niego po nazwie, jest czytane.

## A file of text that is neither UTF-8 nor UTF-16, brought in as references, a document or a table.

# $name is the name of the file.
core-import-read-as-western = „{ $name }” nie jest zapisany ani w UTF-8, ani w UTF-16, więc odczytano go jako zachodnioeuropejski (Windows-1252). Litery innych alfabetów mogły wyjść źle: dla pewności zapisz plik jako UTF-8 i wczytaj go ponownie.
