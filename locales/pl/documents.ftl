# Files that are brought in, each to become a tree of elements under
# the element in view (ADR 0012, 0037), in English. See locales/README.md.

documents-choose = Plik do wczytania
documents-filter = Pliki tekstowe
documents-filter-all = Wszystkie pliki
# Over the window, where a file is brought into an element: by its name, and where it has none.
documents-title-into = Import do elementu „{ $name }”
documents-title-element = Import do tego elementu
documents-title-project = Import dokumentu
documents-reading = Czytanie { $file }…
documents-no-pandoc = Pliki tego typu czyta Pandoc, który nie jest zainstalowany lub nie został znaleziony. Gdzie jest, można podać w ustawieniach.
documents-unread = Nie udało się odczytać pliku.
documents-title = Tytuł
# What a document made of a file is called when the file has no title.
documents-untitled = Bez tytułu

# The type that a new document, or one made of a file, is to have, over the field where it is chosen; and the type that one has, first in the panel beside its pages.
documents-type = Typ dokumentu
# Under it, where the type has levels: a row for each depth of headings in the file, 1 the outermost, before what those headings become, Chapter.
documents-heading-depth = Nagłówek { $depth }

## The numbers written into its names, “3. The sea”, “Chapter 4: Spring”, and before its captions, “Figure 1:”: one check, off until it is checked, with a few of them under it, as they are written and as they will be. $count: how many names and captions have one.

documents-numbers = Pomiń numery ({ $count })
# In place of the name that is left, where the name was nothing but its number: “Chapter 4 → no name”.
documents-numbers-no-name = bez nazwy

## What the file holds, under the number of each.

documents-parts = { $count ->
    [one] Część
    [few] Części
    [many] Części
   *[other] Części
}
documents-words = { $count ->
    [one] Słowo
    [few] Słowa
    [many] Słów
   *[other] Słów
}
documents-notes = { $count ->
    [one] Przypis
    [few] Przypisy
    [many] Przypisów
   *[other] Przypisów
}
documents-figures = { $count ->
    [one] Obraz
    [few] Obrazy
    [many] Obrazów
   *[other] Obrazów
}
documents-tables = { $count ->
    [one] Tabela
    [few] Tabele
    [many] Tabel
   *[other] Tabel
}
documents-equations = { $count ->
    [one] Równanie
    [few] Równania
    [many] Równań
   *[other] Równań
}

## How often the file cites works of the library, and works the library does not have.

documents-cited-in-library = Dzieła, które masz wśród swoich pozycji, są cytowane { $cited ->
        [1] raz
        [2] dwa razy
       *[other] { $cited } razy
    }.
documents-cited-not-in-library = Dzieła, których nie ma wśród twoich pozycji, są cytowane { $missing ->
        [1] raz
        [2] dwa razy
       *[other] { $missing } razy
    }.
documents-cited-both = Dzieła, które masz wśród swoich pozycji, są cytowane { $cited ->
        [1] raz
        [2] dwa razy
       *[other] { $cited } razy
    }, a te, których wśród nich nie ma, { $missing ->
        [1] raz
        [2] dwa razy
       *[other] { $missing } razy
    }.

## The citations that were found in it (ADR 0015).

documents-found = { $count ->
    [one] Znaleziono jedno cytowanie.
    [few] Znaleziono { $count } cytowania.
    [many] Znaleziono { $count } cytowań.
   *[other] Znaleziono { $count } cytowań.
}
documents-found-made = { $count ->
    [one] Znaleziono jedno cytowanie, zrobione przez program zarządzający bibliografią.
    [few] Znaleziono { $count } cytowania, wszystkie zrobione przez program zarządzający bibliografią.
    [many] Znaleziono { $count } cytowań, wszystkie zrobione przez program zarządzający bibliografią.
   *[other] Znaleziono { $count } cytowań, wszystkie zrobione przez program zarządzający bibliografią.
}
documents-found-some-made = { $count ->
    [one] Znaleziono { $count } cytowanie, { $made } z nich zrobił program zarządzający bibliografią.
    [few] Znaleziono { $count } cytowania, { $made } z nich zrobił program zarządzający bibliografią.
    [many] Znaleziono { $count } cytowań, { $made } z nich zrobił program zarządzający bibliografią.
   *[other] Znaleziono { $count } cytowań, { $made } z nich zrobił program zarządzający bibliografią.
}
documents-at-once = Przekonwertuj cytowania z Zotero, które dotyczą twoich pozycji
documents-go-through-element = Przejrzyj cytowania po wczytaniu pliku
documents-go-through-project = Przejrzyj cytowania, gdy dokument powstanie

## Making the elements.

# Over what the one who brings the file in should know of it.
documents-to-know = Uwagi
documents-making = Wczytywanie pliku…
documents-make-element = Importuj
documents-make-project = Utwórz dokument
documents-failed = Nie udało się wczytać pliku.

## What an element inherits as a document

# Under a setting an element does not make, which it takes from the element named, over it.
documents-inherited-from = Z elementu „{ $name }”
