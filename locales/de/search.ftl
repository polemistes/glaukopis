# Searching: in the text of a document, in the edit box of an element, and
# through everything. See locales/README.md and docs/adr/0017.

## The bar over a text

search-find = Suchen
search-replace-with = Ersetzen durch
search-replace = Ersetzen
search-replace-all = Alle ersetzen
search-previous = Voriger
search-next = Nächster
search-close = Suche schließen
search-show-replace = Auch ersetzen
search-hide-replace = Nur suchen
# Which of those found is shown: "3 of 17".
search-count = { $current } von { $count }
search-found = { $count ->
    [one] Ein Treffer
   *[other] { $count } Treffer
}
search-nothing = Nichts gefunden
search-invalid = Kein regulärer Ausdruck
search-replaced = { $count ->
    [0] Nichts ersetzt
    [one] Eines ersetzt
   *[other] { $count } ersetzt
}

## The options

search-case = Groß- und Kleinschreibung beachten
search-whole-words = Nur ganze Wörter
search-accents = Akzente übergehen
search-accents-sign = é=e
# The hint of the option: in a regular expression, \n and \p stand for the two breaks of a text.
search-regex = Ein regulärer Ausdruck: \n ist ein Zeilenumbruch im Absatz, \p ein Absatzumbruch
search-selection = Nur im ausgewählten Text
search-selection-none = Wählen Sie zuerst Text aus, um nur darin zu suchen
search-labels = Auch Zitationen, Formeln und Verweise
search-labels-outside = Auch Zitationen, Formeln und Verweise

## The search through everything

search-everything-field = Die Dokumente durchsuchen
search-last-project = Das letzte Dokument
search-all-projects = Alle Dokumente
search-reading = { $name } wird gelesen…
search-no-projects = Es gibt keine Dokumente zu durchsuchen.
search-more = { $count ->
    [one] und ein weiterer
   *[other] und { $count } weitere
}
search-everything-found = { $count ->
    [one] Ein Treffer
   *[other] { $count } Treffer
} { $projects ->
    [one] in einem Dokument
   *[other] in { $projects } Dokumenten
}
# An association that has a name, with the elements at its ends and the sign of its arrow between: "Part 1 → Part 2", "Part 1 – Part 2" where it has none.
search-where-association = Die Verbindung { $ends }
search-where-note = Notiz zu { $work }
# Said before what was found in a note.
search-in-note = Anmerkung
search-untitled = Ohne Titel
search-could-not-read = { $name } konnte nicht gelesen werden.
search-read-in-part = { $name } wurde nur zum Teil gelesen und wird ohne { $count ->
    [one] eine Änderung
   *[other] { $count } Änderungen
} durchsucht, die nicht gelesen werden konnten.
