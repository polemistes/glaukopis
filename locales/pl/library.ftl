# The library: the references, the form they are written in, and what
# brings them in, in English. The fields and types of the form are in
# fields.ftl. See locales/README.md.

## The form of a reference.

library-form-often-used = Często używane
library-form-add-field = Dodaj pole
library-form-citation-key = Klucz cytowania
# In the empty field of the citation key: what it is given if nothing is written.
library-form-key-made = tworzony z autora i roku
library-form-date-problem = Datę zapisz jako 1979, 1979-05 lub 1979-05-12; zakres jako 1979/1985.
library-form-remove-field = Usuń pole { $field }
# A button at a title: it is written in small letters but for its first word.
library-form-sentence = Jak w zdaniu

## The people of a reference, with the name of their field: “Author: family name”.

library-names-kept-whole = Jedno pole
library-names-prefix-suffix = Przedrostek i przyrostek
library-names-move-up = Przesuń w górę
library-names-move-down = Przesuń w dół
library-names-more = Więcej
library-names-name = Nazwa
library-names-name-of = { $role }: nazwa
library-names-family = Nazwisko
library-names-family-of = { $role }: nazwisko
library-names-given = Imiona
library-names-given-of = { $role }: imiona
library-names-prefix = Przedrostek
library-names-prefix-of = { $role }: przedrostek
library-names-suffix = Przyrostek
library-names-suffix-of = { $role }: przyrostek
# The button under a field of names. Its own words, not the field's label
# put in small letters, which is wrong in a language that writes nouns with
# a capital.
library-names-add = Dodaj osobę
library-names-add-of = { $role }: dodaj osobę

## Words for references, wherever they are shown.

library-untitled = Bez tytułu
library-no-author = Bez autora
library-no-title = Bez tytułu
library-in-library = Wśród twoich pozycji

## Why a reference is taken for another: “the same DOI and the same file”.

library-reason-doi = ten sam DOI
library-reason-isbn = ten sam ISBN
library-reason-identical = identyczne dane
# How far the title, the author and the year agree: the same, like (titles
# that differ in a few letters or a subtitle, an author in common, years a
# year apart), or none (one of them says nothing of it).
library-reason-alike = { $title ->
    [same] { $author ->
        [same] { $year ->
            [same] ten sam tytuł, autor i rok
            [like] ten sam tytuł i autor, rok różny o jeden
           *[none] ten sam tytuł i autor, rok tylko przy jednym
        }
        [like] { $year ->
            [same] ten sam tytuł i rok oraz wspólny autor
            [like] ten sam tytuł, wspólny autor, rok różny o jeden
           *[none] ten sam tytuł, wspólny autor, rok tylko przy jednym
        }
       *[none] { $year ->
            [same] ten sam tytuł i rok, autor tylko przy jednym
            [like] ten sam tytuł, rok różny o jeden, autor tylko przy jednym
           *[none] ten sam tytuł, autor i rok tylko przy jednym
        }
    }
   *[like] { $author ->
        [same] { $year ->
            [same] ten sam autor i rok oraz podobny tytuł
            [like] ten sam autor, podobny tytuł, rok różny o jeden
           *[none] ten sam autor, podobny tytuł, rok tylko przy jednym
        }
        [like] { $year ->
            [same] ten sam rok, podobny tytuł, wspólny autor
            [like] podobny tytuł, wspólny autor, rok różny o jeden
           *[none] podobny tytuł, wspólny autor, rok tylko przy jednym
        }
       *[none] { $year ->
            [same] ten sam rok, podobny tytuł, autor tylko przy jednym
            [like] podobny tytuł, rok różny o jeden, autor tylko przy jednym
           *[none] podobny tytuł, autor i rok tylko przy jednym
        }
    }
}
library-reason-file = ten sam plik
library-reason-name = podobna nazwa
library-reason-first-page = pierwsza strona się zgadza
library-reason-folder = w folderze o podobnej nazwie
library-reason-searched = z serwisów, po tytule
library-reason-words = po szukanych słowach
# Several reasons: those before the last, set apart by commas, and the last.
library-reasons = { $others } i { $last }

## The size of a file.

library-size-bytes = { $size } B
library-size-kilobytes = { $size } kB
library-size-megabytes = { $size } MB

## What may be in the library already, while a reference is written.

library-duplicate-certain = Masz już tę pozycję.
library-duplicate-probable = Możesz już mieć tę pozycję.
library-duplicate-use = Użyj tej

## Duplicates in the library.

library-duplicates-title = Duplikaty
library-duplicates-count = { $count ->
    [one] { $count } pozycja zdaje się być tu więcej niż raz
    [few] { $count } pozycje zdają się być tu więcej niż raz
    [many] { $count } pozycji zdaje się być tu więcej niż raz
   *[other] { $count } pozycji zdaje się być tu więcej niż raz
}
library-duplicates-none = Brak duplikatów
    .text = Żadna pozycja nie zdaje się być tu więcej niż raz.
library-duplicates-no-more = Nie ma więcej duplikatów
    .text = Cytowania scalonych pozycji cytują teraz te, które zachowano.
library-duplicates-how = Gdy pozycje są scalane w jedną, ta, którą zachowujesz, dostaje od pozostałych to, czego jej brakuje, a tam, gdzie się różnią, zachowuje swoje. Ich pliki i kolekcje są łączone, a to, co je cytowało, cytuje zachowaną.
library-duplicates-same = Te same
library-duplicates-probably-same = Prawdopodobnie te same
library-duplicates-keep-which = Którą zachować
library-duplicates-kept = Zachowana
library-duplicates-different = To nie duplikaty
library-duplicates-merge = Scal
library-duplicates-merging = Scalanie…
library-duplicates-failed = Nie udało się przeszukać pozycji pod kątem duplikatów
library-duplicates-merge-failed = Nie udało się ich scalić

## Importing references: what a file holds, against what the library has.

library-import = Importuj
library-import-title = Importuj pozycje
# What is imported, and from where: a file, Zotero.
library-import-subtitle = { $count ->
    [one] { $count } pozycja ({ $source })
    [few] { $count } pozycje ({ $source })
    [many] { $count } pozycji ({ $source })
   *[other] { $count } pozycji ({ $source })
}
library-import-review = { $count ->
    [one] { $count } pozycja, którą być może już masz
    [few] { $count } pozycje, które być może już masz
    [many] { $count } pozycji, które być może już masz
   *[other] { $count } pozycji, które być może już masz
}
library-import-new = { $count ->
    [one] { $count } nowa pozycja
    [few] { $count } nowe pozycje
    [many] { $count } nowych pozycji
   *[other] { $count } nowych pozycji
}
library-import-complete = { $count ->
    [one] { $count } pozycja, którą już masz, zyskuje dane
    [few] { $count } pozycje, które już masz, zyskują dane
    [many] { $count } pozycji, które już masz, zyskuje dane
   *[other] { $count } pozycji, które już masz, zyskuje dane
}
library-import-known = { $count ->
    [one] { $count } pozycja, którą już masz
    [few] { $count } pozycje, które już masz
    [many] { $count } pozycji, które już masz
   *[other] { $count } pozycji, które już masz
}
library-import-repeated = { $count ->
    [one] { $count } pozycja powtórzona w imporcie
    [few] { $count } pozycje powtórzone w imporcie
    [many] { $count } pozycji powtórzonych w imporcie
   *[other] { $count } pozycji powtórzonych w imporcie
}
# The fields a reference of the library would be given: “Would gain: Publisher, Place”.
library-import-would-gain = Zyskałaby: { $fields }
library-import-gains-file = Plik
library-import-gains-zotero = Klucz Zotero
library-import-what-to-do = Co zrobić
library-import-merge = To samo dzieło: uzupełnij moją
library-import-skip = To samo dzieło: zostaw moją, jak jest
library-import-add = Inne dzieło: dodaj
# One answer for every candidate in the same case: “For all 16 that are the same: …”.
library-import-all-certain = { $count ->
    [one] Dla tej { $count }, która jest ta sama:
    [few] Dla wszystkich { $count }, które są te same:
    [many] Dla wszystkich { $count }, które są te same:
   *[other] Dla wszystkich { $count }, które są te same:
}
library-import-all-probable = { $count ->
    [one] Dla tej { $count }, która prawdopodobnie jest ta sama:
    [few] Dla wszystkich { $count }, które prawdopodobnie są te same:
    [many] Dla wszystkich { $count }, które prawdopodobnie są te same:
   *[other] Dla wszystkich { $count }, które prawdopodobnie są te same:
}
library-import-all-merge = Uzupełnij moje
library-import-all-skip = Zostaw moje, jak są
library-import-all-add = Mimo to dodaj wszystkie
library-import-more = { $count ->
    [one] …i jeszcze jedna.
    [few] …i jeszcze { $count }.
    [many] …i jeszcze { $count }.
   *[other] …i jeszcze { $count }.
}
library-import-unread = { $count ->
    [one] { $count } części pliku nie udało się odczytać
    [few] { $count } części pliku nie udało się odczytać
    [many] { $count } części pliku nie udało się odczytać
   *[other] { $count } części pliku nie udało się odczytać
}
library-import-importing = Importowanie…
# How many are to be added, completed and left out: “3 to add, 1 to complete, 2 left out”.
library-import-counts = { $add } do dodania{ $merge ->
        [0] {""}
       *[other] , { $merge } do uzupełnienia
    }{ $skip ->
        [0] {""}
       *[other] , { $skip } do pominięcia
    }
library-import-failed = Import się nie powiódł.

## The library: the list of references, and what can be done with them.

library-references = Pozycje
library-unread = Nie udało się odczytać pozycji
library-all-references = Wszystkie pozycje
library-count = { $count ->
    [one] { $count } pozycja
    [few] { $count } pozycje
    [many] { $count } pozycji
   *[other] { $count } pozycji
}
library-selected = { $count ->
    [one] { $count } pozycja zaznaczona
    [few] { $count } pozycje zaznaczone
    [many] { $count } pozycji zaznaczonych
   *[other] { $count } pozycji zaznaczonych
}
library-selected-of = { $count ->
    [one] Zaznaczono { $selected } z { $count } pozycji
    [few] Zaznaczono { $selected } z { $count } pozycji
    [many] Zaznaczono { $selected } z { $count } pozycji
   *[other] Zaznaczono { $selected } z { $count } pozycji
}
library-new-reference = Nowa pozycja
library-search = Szukaj
library-search-in = Szukaj w „{ $name }”
library-search-clear = Wyczyść wyszukiwanie
library-sort = Sortuj
library-sort-author = Według autora
library-sort-year = Według roku
library-sort-title = Według tytułu
library-sort-added = Według daty dodania
library-sort-modified = Według daty zmiany
# Which way the references are sorted, under what they are sorted by: the words fit what that is.
library-sort-a-z = Od A do Z
library-sort-z-a = Od Z do A
library-sort-newest = Od najnowszych
library-sort-oldest = Od najstarszych

## The filters, beside the search: what kind of publication, who published it, and when.

library-filters = Filtruj
library-filters-on = { $count ->
    [one] Filtr: { $count } włączony
    [few] Filtr: { $count } włączone
    [many] Filtr: { $count } włączonych
   *[other] Filtr: { $count } włączonych
}
library-filter-kind = Typ
library-filter-publisher = Wydawca
library-filter-publisher-hint = Część nazwy
library-filter-any-publisher = Dowolny wydawca
library-filter-year = Rok
library-filter-from = Od
library-filter-to = Do
library-filter-clear = Wyczyść filtry
library-filter-nothing-here = Nie ma tu czego filtrować.
# When the filters let nothing through.
library-nothing-passes = Żadna widoczna pozycja nie przechodzi przez filtry.
library-import-export = Import i eksport
library-paste = Wklej pozycje…
library-add-pdfs = Dodaj pliki PDF…
library-import-zotero = Importuj z Zotero…
library-find-duplicates = Znajdź duplikaty…
library-map-library = Wszystkie pozycje jako elementy…
library-map-collection = Kolekcja „{ $name }” jako elementy…
library-export-library = Eksportuj wszystkie pozycje…
library-export-collection = Eksportuj „{ $name }”…
library-export-one = Eksportuj…
library-export-many = { $count ->
    [one] Eksportuj { $count } pozycję…
    [few] Eksportuj { $count } pozycje…
    [many] Eksportuj { $count } pozycji…
   *[other] Eksportuj { $count } pozycji…
}
library-export-title = Eksportuj pozycje
# What a file of exported references is called, before it is given a name.
library-export-file-references = pozycje
library-export-file-library = pozycje
library-exported = { $count ->
    [one] Wyeksportowano { $count } pozycję
    [few] Wyeksportowano { $count } pozycje
    [many] Wyeksportowano { $count } pozycji
   *[other] Wyeksportowano { $count } pozycji
}
library-export-failed = Eksport się nie powiódł
library-empty = Nie ma jeszcze pozycji
    .text = Pozycje, które tu dodasz, są dostępne we wszystkich twoich dokumentach. Zacznij od jednej albo wczytaj te, które już masz.
library-collection-empty = W tej kolekcji nie ma jeszcze nic
    .text = Przeciągnij tu pozycje albo dodaj nową.
library-nothing-found = Nic nie znaleziono
    .text = Żadna pozycja nie zawiera wszystkich tych słów.
library-open-file = Otwórz plik
library-file-open-failed = Nie udało się otworzyć pliku
library-add-to-collection = Dodaj do kolekcji
library-remove-from = Usuń z „{ $name }”
# Copying references as the usual reference style writes them in a bibliography.
library-copy = Kopiuj
library-copy-key = Kopiuj klucz cytowania
library-copied-key = Skopiowano „{ $key }”
library-copy-biblatex = Kopiuj jako BibLaTeX
library-copied = Skopiowano
library-copy-failed = Niczego nie skopiowano
# Said under "Nothing was copied": the reference style made nothing of what was to be copied.
library-copy-nothing-written = Styl cytowania niczego nie zapisał.
library-delete-one-title = Usunąć „{ $name }”?
library-delete-many-title = { $count ->
    [one] Usunąć { $count } pozycję?
    [few] Usunąć { $count } pozycje?
    [many] Usunąć { $count } pozycji?
   *[other] Usunąć { $count } pozycji?
}
# $projects is the number of documents that cite what is deleted, which keep copies of their own.
library-delete-one-message = Pozycja zostanie usunięta i zniknie ze wszystkich kolekcji.{ $projects ->
        [0] {""}
        [one] {" "}Jest cytowana w jednym dokumencie, który zachowuje jej kopię.
        [few] {" "}Jest cytowana w { $projects } dokumentach, które zachowują jej kopię.
        [many] {" "}Jest cytowana w { $projects } dokumentach, które zachowują jej kopię.
       *[other] {" "}Jest cytowana w { $projects } dokumentach, które zachowują jej kopię.
    }
library-delete-many-message = Zostaną usunięte i znikną ze wszystkich kolekcji.{ $projects ->
        [0] {""}
        [one] {" "}Dokument, który niektóre z nich cytuje, zachowuje ich kopie.
        [few] {" "}{ $projects } dokumenty, które niektóre z nich cytują, zachowują ich kopie.
        [many] {" "}{ $projects } dokumentów, które niektóre z nich cytują, zachowuje ich kopie.
       *[other] {" "}{ $projects } dokumentów, które niektóre z nich cytują, zachowuje ich kopie.
    }
# Said after the message above, where what is deleted has files.
library-delete-files = { $files ->
        [one] Do tego, co usuwasz, należy jeden plik. Zostaje wśród twoich plików, chyba że usuniesz też jego.
        [few] Do tego, co usuwasz, należą { $files } pliki. Zostają wśród twoich plików, chyba że usuniesz też je.
        [many] Do tego, co usuwasz, należy { $files } plików. Zostają wśród twoich plików, chyba że usuniesz też je.
       *[other] Do tego, co usuwasz, należy { $files } plików. Zostają wśród twoich plików, chyba że usuniesz też je.
    } Plik, który ma także inna pozycja, i tak zostaje.
library-delete-keep-files = Usuń, zachowaj pliki
library-delete-failed = Nie udało się usunąć pozycji
library-not-done = Nie udało się tego zrobić

## Collections.

library-collections = Kolekcje
# The documents that cite a work, in its pane.
library-cited-in = Cytowana w
library-not-cited = Niecytowana w żadnym dokumencie.
library-cited-reading = Czytanie dokumentów…
library-collections-hint = Kolekcje zbierają pozycje do jakiegoś tematu lub pracy. Pozycja może być w dowolnie wielu.
library-collection-new = Nowa kolekcja
library-collection-new-inside = Nowa kolekcja w środku
library-collection-new-under = Nowa kolekcja w „{ $name }”
library-collection-move-to = Przenieś do
library-collection-name = Nazwa kolekcji
library-collection-name-failed = Nie udało się nazwać kolekcji
library-collection-expand = Rozwiń
library-collection-collapse = Zwiń
library-collection-to-top = Przenieś na najwyższy poziom
library-collection-move-failed = Nie udało się przenieść kolekcji
library-collection-added = { $count ->
    [one] { $count } pozycję dodano do „{ $name }”
    [few] { $count } pozycje dodano do „{ $name }”
    [many] { $count } pozycji dodano do „{ $name }”
   *[other] { $count } pozycji dodano do „{ $name }”
}
library-collection-already = Już w „{ $name }”
library-collection-delete = Usuń kolekcję
library-collection-delete-title = Usunąć kolekcję „{ $name }”?
# The number is that of the collections inside the one that is deleted.
library-collection-delete-message = { $inside ->
    [0] Same pozycje zostają.
   *[other] Kolekcje w jej środku też zostaną usunięte. Same pozycje zostają.
}
library-collection-delete-failed = Nie udało się usunąć kolekcji
library-collection-count = { $count ->
    [one] { $count } kolekcja
    [few] { $count } kolekcje
    [many] { $count } kolekcji
   *[other] { $count } kolekcji
}

## The library, or a collection, as elements: a tree of elements at the top of a document, new or chosen.

library-map-title-library = Wszystkie pozycje jako elementy
library-map-title-collection = Kolekcja jako elementy
# The name a document made of the whole library is given.
library-map-library-name = Pozycje
library-map-name = Nazwa
library-map-name-hint = Nazwa elementu na samej górze i nowego dokumentu, jeśli dla niego powstaje.
library-map-into = Do dokumentu
library-map-new-project = Nowy dokument o tej nazwie
library-map-what-library = Kolekcje stają się elementami, zagnieżdżonymi tak, jak są, a każda pozycja elementem pod swoją kolekcją, z cytowaniem jej jako tekstem. Pozycje spoza kolekcji trafiają na samą górę.
library-map-what-collection = Kolekcje w jej obrębie stają się elementami, zagnieżdżonymi tak, jak są, a każda pozycja elementem pod swoją kolekcją, z cytowaniem jej jako tekstem.
# What they are made of, under the number of them.
library-map-collections = { $count ->
    [one] Kolekcja
    [few] Kolekcje
    [many] Kolekcji
   *[other] Kolekcji
}
library-map-references = { $count ->
    [one] Pozycja
    [few] Pozycje
    [many] Pozycji
   *[other] Pozycji
}
library-map-nothing = Nie ma pozycji, z których dałoby się zrobić elementy.
library-map-make = Utwórz elementy
library-map-making = Tworzenie elementów…
library-map-failed = Nie udało się utworzyć elementów.

## Bringing references in, from anywhere in the application.

library-files = { $count ->
    [one] { $count } plik
    [few] { $count } pliki
    [many] { $count } plików
   *[other] { $count } plików
}
library-open-failed = Nie udało się otworzyć pozycji
library-known = { $count ->
    [one] Już ją masz
    [few] Już je masz
    [many] Już je masz
   *[other] Już je masz
}
library-nothing-to-import = Nie ma czego importować
library-none-found = Nie znaleziono żadnych pozycji.
library-import-kinds = Pozycje czyta się z plików .bib i tworzy z plików PDF.
library-filter-bib = BibLaTeX i BibTeX
library-filter-all = Wszystkie pliki
library-files-read-failed = { $count ->
    [one] Nie udało się odczytać pliku
    [few] Nie udało się odczytać plików
    [many] Nie udało się odczytać plików
   *[other] Nie udało się odczytać plików
}
library-text-read-failed = Nie udało się odczytać tekstu
library-add-pdfs-title = Dodaj pliki PDF
library-pdfs-working = { $count ->
    [one] Ustalanie, czym jest plik…
    [few] Ustalanie, czym są { $count } pliki…
    [many] Ustalanie, czym jest { $count } plików…
   *[other] Ustalanie, czym jest { $count } plików…
}
# While PDF files are found out about, one after another.
library-pdfs-progress = { $done } z { $count }: { $name }
library-stop = Zatrzymaj
# What came of an import, as a list: “3 references added, 1 completed, 2 files stored”.
library-imported-added = { $count ->
    [one] dodano { $count } pozycję
    [few] dodano { $count } pozycje
    [many] dodano { $count } pozycji
   *[other] dodano { $count } pozycji
}
library-imported-completed = uzupełniono { $count }
library-imported-skipped = już wcześniej obecne: { $count }
library-imported-files = { $count ->
    [one] zachowano { $count } plik
    [few] zachowano { $count } pliki
    [many] zachowano { $count } plików
   *[other] zachowano { $count } plików
}
library-imported-nothing = Niczego nie zmieniono
library-paste-title = Wklej pozycje
library-paste-subtitle = BibLaTeX lub BibTeX, dowolnie wiele wpisów
library-paste-continue = Dalej
library-source-label = Źródło BibLaTeX

## Importing from Zotero.

library-zotero-title = Importuj z Zotero
# The file is the database of Zotero, zotero.sqlite, shown as code.
library-zotero-not-found = Na tym komputerze nie znaleziono Zotero w miejscach, gdzie zwykle trzyma swoje dane. Jeśli trzyma je gdzie indziej, wskaż gdzie: folder, w którym jest { $file }.
library-zotero-lead = Importowane pozycje są tu kopiowane razem z plikami. Zotero jest tylko czytane i nic w nim nie jest zmieniane; może być w tym czasie uruchomione.
library-zotero-look = Poszukaj Zotero na tym komputerze
library-zotero-choose = Folder danych Zotero
library-zotero-none-there = Tam nie ma Zotero.
library-zotero-unread = Nie udało się odczytać Zotero.
# Looking in the places where Zotero usually keeps its data failed; the reason is shown under it.
library-zotero-find-failed = Nie udało się przejrzeć miejsc, w których Zotero zwykle trzyma swoje dane. Jeśli wiesz, gdzie je trzyma, wskaż to miejsce.
library-zotero-collections-unread = Nie udało się odczytać kolekcji, więc importowane jest wszystko: { $reason }
library-zotero-library = Biblioteka
# A library of Zotero, with the number of its references.
library-zotero-library-option = { $name } ({ $count })
library-zotero-my-library = Moja biblioteka
library-zotero-what = Co importować
library-zotero-everything = Wszystko
library-zotero-with-files = Z załączonymi plikami
library-zotero-with-notes = Z notatkami, jako adnotacjami
library-zotero-elsewhere = Inne miejsce…
library-zotero-show-where = Wskaż gdzie…
library-zotero-reading = Czytanie…
library-zotero-read = { $count ->
    [0] Odczytano
    [one] Odczytano { $count } pozycję
    [few] Odczytano { $count } pozycje
    [many] Odczytano { $count } pozycji
   *[other] Odczytano { $count } pozycji
}

## Writing a reference.

library-dialog-edit = Edytuj pozycję
library-dialog-add = Dodaj pozycję
library-dialog-back = Wróć do formularza
library-dialog-open-failed = Nie udało się otworzyć pozycji.
library-dialog-save-failed = Nie udało się zapisać pozycji.
# The entry as BibLaTeX, as against the form.
library-source = Źródło
library-source-unread = Nie udało się odczytać źródła.

## A reference, beside the list.

library-pane-label = Pozycja
library-pane-more = Więcej
library-pane-saved = Zapisano
library-pane-editing = Edycja…
library-pane-not-saved = Niezapisane
library-pane-unread = Nie udało się odczytać pozycji.
library-pane-save-failed = Nie udało się zapisać zmian.
library-pane-files = Pliki
library-pane-attach = Załącz
library-pane-attach-title = Załącz pliki
library-pane-attach-failed = Nie udało się załączyć pliku
library-pane-attach-many-title = { $count ->
    [one] Załączyć { $count } plik do pozycji „{ $title }”?
    [few] Załączyć { $count } pliki do pozycji „{ $title }”?
    [many] Załączyć { $count } plików do pozycji „{ $title }”?
   *[other] Załączyć { $count } plików do pozycji „{ $title }”?
}
library-pane-attach-many-message = Każdy staje się plikiem tej pozycji. By dać wiele plików każdy jego własnej pozycji, przejrzyj je wśród plików.
library-pane-attach-many = { $count ->
    [one] Załącz { $count } plik
    [few] Załącz { $count } pliki
    [many] Załącz { $count } plików
   *[other] Załącz { $count } plików
}
library-pane-add-files = Dodaj z Plików…
library-pane-add-files-title = Dodaj pliki do pozycji „{ $title }”
library-pane-unassign-all = Odłącz od tej pozycji wszystkie ({ $count })
library-pane-unassign-all-title = { $count ->
    [one] Odłączyć { $count } plik od pozycji „{ $title }”?
    [few] Odłączyć wszystkie { $count } pliki od pozycji „{ $title }”?
    [many] Odłączyć wszystkie { $count } plików od pozycji „{ $title }”?
   *[other] Odłączyć wszystkie { $count } plików od pozycji „{ $title }”?
}
library-pane-unassign-all-message = Zostają wśród twoich plików, gdzie można je znaleźć i przydzielić innym pozycjom. Usunąć je można tylko tam.
library-pane-unassign-all-confirm = { $count ->
    [one] Odłącz { $count } plik
    [few] Odłącz { $count } pliki
    [many] Odłącz { $count } plików
   *[other] Odłącz { $count } plików
}
# Of a file that is attached, and not where it should be.
library-pane-missing = brakuje
library-pane-no-files = Brak plików. Załącz PDF albo upuść go tutaj.
library-pane-detach-failed = Nie udało się usunąć pliku
library-pane-unassign = Odłącz od tej pozycji
library-pane-unassign-title = Odłączyć „{ $name }” od tej pozycji?
library-pane-unassign-message = Zostaje wśród twoich plików, gdzie można go znaleźć i przydzielić innej pozycji. Usunąć go można tylko tam.
library-pane-leave-collection = Usuń z { $name }
library-pane-duplicate = Powiel
library-pane-edit-source = Edytuj źródło…
library-pane-source-subtitle = BibLaTeX
library-pane-source-failed = Nie udało się pokazać źródła
library-pane-added = Dodano { $date }
library-pane-added-changed = Dodano { $added } · zmieniono { $changed }

## Looking up a reference.

library-lookup-placeholder = Pobierz dane: DOI, ISBN albo słowa z tytułu i nazwisko autora
library-lookup-label = Pobierz dane pozycji
library-lookup-failed = Niczego nie udało się pobrać.
# Where the reference came from: a service such as Crossref.
library-lookup-filled = Wypełniono z { $source }.
library-lookup-filled-empty = Z { $source } wypełniono tylko pola, które były jeszcze puste, bo w pozostałych w tym czasie coś już wpisano.
library-lookup-fill-all = Wypełnij wszystkim, co tam jest
library-lookup-others = { $count ->
    [one] { $count } inny rekord
    [few] { $count } inne rekordy
    [many] { $count } innych rekordów
   *[other] { $count } innych rekordów
}
library-lookup-scope = Typ
library-lookup-any = Dowolny
library-lookup-books = Książki
library-lookup-articles = Artykuły
library-lookup-none = Nic nie znaleziono. Mniej słów może znaleźć więcej: nazwisko autora i słowo lub dwa z tytułu.
# What was asked for: a DOI, an ISBN, a number of arXiv or of PubMed.
library-lookup-unknown = Tam, gdzie pytano, nic nie wiadomo o tym { $kind ->
        [doi] DOI
        [isbn] ISBN
        [arxiv] numerze arXiv
       *[pmid] numerze PubMed
    }. Pozycję można wpisać ręcznie poniżej.

## What the writer writes about a work.

library-notes = Notatki
library-notes-yours = Twoje notatki
library-notes-on-work = Twoje notatki o tym dziele
library-notes-read = Przeczytaj swoje notatki
library-notes-write = Napisz notatkę
library-notes-write-on-work = Napisz notatkę o tym dziele
library-notes-not-in-library = Pozycja, której nie masz
library-notes-this-project = W tym dokumencie
library-notes-all-projects = We wszystkich dokumentach
library-notes-keep-for-all = Zachowaj dla wszystkich dokumentów
library-notes-write-for-all = Napisz dla wszystkich dokumentów
library-notes-carried = Pozycja przyszła z dokumentem i nie ma jej wśród twoich. To, co tu napisano, ma każdy, kto ma dokument.
library-notes-kept = Zachowane z pozycją. Idzie z dokumentem, który cytuje dzieło.
library-notes-unread = Nie udało się odczytać twoich notatek
library-notes-unsaved = Nie udało się zachować twojej notatki

## The switch at the head of the library: its references, Snippets, which stands in the library's place too, and its files.

## The columns of the library, which can be dragged wider or narrower.

library-resize-detail = Zmień rozmiar okienka

## Fewer words, stage 2 (agent "chrome")

# Importing a file of references: .bib, BibLaTeX or BibTeX.
library-import-bibtex = Importuj Bib(La)TeX…

# The files of a reference in its pane (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
