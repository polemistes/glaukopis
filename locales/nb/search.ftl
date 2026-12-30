# Searching: in the text of a document, in the edit box of an element, and
# through everything. See locales/README.md and docs/adr/0017.

## The bar over a text

search-find = Søk
search-replace-with = Erstatt med
search-replace = Erstatt
search-replace-all = Erstatt alle
search-previous = Forrige
search-next = Neste
search-close = Lukk søket
search-show-replace = Erstatt også
search-hide-replace = Bare søk
# Which of those found is shown: "3 of 17".
search-count = { $current } av { $count }
search-found = { $count ->
    [one] Ett treff
   *[other] { $count } treff
}
search-nothing = Ingen treff
search-invalid = Ikke et regulært uttrykk
search-replaced = { $count ->
    [0] Ingenting erstattet
    [one] Ett erstattet
   *[other] { $count } erstattet
}

## The options

search-case = Skill mellom store og små bokstaver
search-whole-words = Bare hele ord
search-accents = Ignorer aksenter
search-accents-sign = é=e
# The hint of the option: in a regular expression, \n and \p stand for the two breaks of a text.
search-regex = Et regulært uttrykk: \n er linjeskift i et avsnitt, \p er avsnittsskift
search-selection = Bare i den markerte teksten
search-selection-none = Marker tekst først for å søke bare i den
search-labels = Også kildehenvisninger, formler og kryssreferanser
search-labels-outside = Også kildehenvisninger, formler og kryssreferanser

## The search through everything

search-everything-field = Søk i dokumentene
search-last-project = Det siste dokumentet
search-all-projects = Alle dokumenter
search-reading = Leser { $name } …
search-no-projects = Det er ingen dokumenter å søke i.
search-more = { $count ->
    [one] og ett til
   *[other] og { $count } til
}
search-everything-found = { $count ->
    [one] Ett treff
   *[other] { $count } treff
} { $projects ->
    [one] i ett dokument
   *[other] i { $projects } dokumenter
}
# An association that has a name, with the elements at its ends and the sign of its arrow between: "Part 1 → Part 2", "Part 1 – Part 2" where it has none.
search-where-association = Assosiasjonen { $ends }
search-where-note = Notat om { $work }
# Said before what was found in a note.
search-in-note = note
search-untitled = Uten navn
search-could-not-read = { $name } kunne ikke leses.
search-read-in-part = { $name } ble bare delvis lest, og søket mangler { $count ->
    [one] én endring
   *[other] { $count } endringer
} som ikke kunne leses.
