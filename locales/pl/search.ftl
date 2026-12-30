# Searching: in the text of a document, in the edit box of an element, and
# through everything. See locales/README.md and docs/adr/0017.

## The bar over a text

search-find = Znajdź
search-replace-with = Zamień na
search-replace = Zamień
search-replace-all = Zamień wszystko
search-previous = Poprzednie
search-next = Następne
search-close = Zamknij wyszukiwanie
search-show-replace = Także zamień
search-hide-replace = Tylko znajdź
# Which of those found is shown: "3 of 17".
search-count = { $current } z { $count }
search-found = { $count ->
    [one] Znaleziono jedno
    [few] Znaleziono { $count }
    [many] Znaleziono { $count }
   *[other] Znaleziono { $count }
}
search-nothing = Nic nie znaleziono
search-invalid = To nie jest wyrażenie regularne
search-replaced = { $count ->
    [0] Nic nie zamieniono
    [one] Zamieniono jedno
    [few] Zamieniono { $count }
    [many] Zamieniono { $count }
   *[other] Zamieniono { $count }
}

## The options

search-case = Uwzględniaj wielkość liter
search-whole-words = Tylko całe słowa
search-accents = Pomijaj znaki diakrytyczne
search-accents-sign = ą=a
# The hint of the option: in a regular expression, \n and \p stand for the two breaks of a text.
search-regex = Wyrażenie regularne: \n to nowy wiersz w obrębie akapitu, \p to nowy akapit
search-selection = Tylko w zaznaczonym tekście
search-selection-none = Najpierw zaznacz tekst, by szukać tylko w nim
search-labels = Także cytowania, wzory i odsyłacze
search-labels-outside = Także cytowania, wzory i odsyłacze

## The search through everything

search-everything-field = Szukaj w dokumentach
search-last-project = Ostatni dokument
search-all-projects = Wszystkie dokumenty
search-reading = Czytanie { $name }…
search-no-projects = Nie ma dokumentów, w których można by szukać.
search-more = { $count ->
    [one] i jeszcze jedno
    [few] i jeszcze { $count }
    [many] i jeszcze { $count }
   *[other] i jeszcze { $count }
}
search-everything-found = { $count ->
    [one] Znaleziono jedno
    [few] Znaleziono { $count }
    [many] Znaleziono { $count }
   *[other] Znaleziono { $count }
} { $projects ->
    [one] w jednym dokumencie
    [few] w { $projects } dokumentach
    [many] w { $projects } dokumentach
   *[other] w { $projects } dokumentach
}
# An association that has a name, with the elements at its ends and the sign of its arrow between: "Part 1 → Part 2", "Part 1 – Part 2" where it has none.
search-where-association = Powiązanie { $ends }
search-where-note = Notatka: { $work }
# Said before what was found in a note.
search-in-note = przypis
search-untitled = Bez tytułu
search-could-not-read = Nie udało się odczytać { $name }.
search-read-in-part = { $name }: odczytano tylko część, a szuka się bez { $count ->
    [one] jednej zmiany, której
    [few] { $count } zmian, których
    [many] { $count } zmian, których
   *[other] { $count } zmian, których
} nie udało się odczytać.
