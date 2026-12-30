# Searching: in the text of a document, in the edit box of an element, and
# through everything. See locales/README.md and docs/adr/0017.

## The bar over a text

search-find = Zoeken
search-replace-with = Vervangen door
search-replace = Vervangen
search-replace-all = Alles vervangen
search-previous = Vorige
search-next = Volgende
search-close = Het zoeken sluiten
search-show-replace = Ook vervangen
search-hide-replace = Alleen zoeken
# Which of those found is shown: "3 of 17".
search-count = { $current } van { $count }
search-found = { $count ->
    [one] Eén gevonden
   *[other] { $count } gevonden
}
search-nothing = Niets gevonden
search-invalid = Geen reguliere expressie
search-replaced = { $count ->
    [0] Niets vervangen
    [one] Eén vervangen
   *[other] { $count } vervangen
}

## The options

search-case = Hoofdlettergevoelig
search-whole-words = Alleen hele woorden
search-accents = Accenten negeren
search-accents-sign = é=e
# The hint of the option: in a regular expression, \n and \p stand for the two breaks of a text.
search-regex = Een reguliere expressie: \n is een regeleinde binnen een alinea, \p een alinea-einde
search-selection = Alleen in de geselecteerde tekst
search-selection-none = Selecteer eerst tekst, om alleen daarin te zoeken
search-labels = Ook verwijzingen, formules en kruisverwijzingen
search-labels-outside = Ook verwijzingen, formules en kruisverwijzingen

## The search through everything

search-everything-field = In de documenten zoeken
search-last-project = Het laatste document
search-all-projects = Alle documenten
search-reading = { $name } wordt gelezen…
search-no-projects = Er zijn geen documenten om in te zoeken.
search-more = { $count ->
    [one] en nog één
   *[other] en nog { $count }
}
search-everything-found = { $count ->
    [one] Eén gevonden
   *[other] { $count } gevonden
} { $projects ->
    [one] in één document
   *[other] in { $projects } documenten
}
# An association that has a name, with the elements at its ends and the sign of its arrow between: "Part 1 → Part 2", "Part 1 – Part 2" where it has none.
search-where-association = De verbinding { $ends }
search-where-note = Notitie bij { $work }
# Said before what was found in a note.
search-in-note = noot
search-untitled = Zonder titel
search-could-not-read = { $name } kon niet worden gelezen.
search-read-in-part = { $name } is maar gedeeltelijk gelezen, en wordt doorzocht zonder { $count ->
    [one] één wijziging
   *[other] { $count } wijzigingen
} die niet { $count ->
    [one] kon
   *[other] konden
} worden gelezen.
