# Searching: in the text of a document, in the edit box of an element, and
# through everything. See locales/README.md and docs/adr/0017.

## The bar over a text

search-find = Caută
search-replace-with = Înlocuiește cu
search-replace = Înlocuiește
search-replace-all = Înlocuiește tot
search-previous = Precedenta
search-next = Următoarea
search-close = Închide căutarea
search-show-replace = Și înlocuiește
search-hide-replace = Numai caută
# Which of those found is shown: "3 of 17".
search-count = { $current } din { $count }
search-found = { $count ->
    [one] Una găsită
    [few] { $count } găsite
   *[other] { $count } găsite
}
search-nothing = Nu s-a găsit nimic
search-invalid = Nu este o expresie regulată
search-replaced = { $count ->
    [0] Nimic înlocuit
    [one] Una înlocuită
    [few] { $count } înlocuite
   *[other] { $count } înlocuite
}

## The options

search-case = Potrivește majusculele
search-whole-words = Numai cuvinte întregi
search-accents = Ignoră diacriticele
search-accents-sign = ș=s
# The hint of the option: in a regular expression, \n and \p stand for the two breaks of a text.
search-regex = O expresie regulată: \n este un sfârșit de rând într-un paragraf, \p un sfârșit de paragraf
search-selection = Numai în textul selectat
search-selection-none = Selectați întâi un text, ca să căutați numai în el
search-labels = Și citările, formulele și trimiterile
search-labels-outside = Și citările, formulele și trimiterile

## The search through everything

search-everything-field = Caută în documente
search-last-project = Ultimul document
search-all-projects = Toate documentele
search-reading = Se citește { $name }…
search-no-projects = Nu sunt documente în care să se caute.
search-more = { $count ->
    [one] și încă una
    [few] și încă { $count }
   *[other] și încă { $count }
}
search-everything-found = { $count ->
    [one] Una găsită
    [few] { $count } găsite
   *[other] { $count } găsite
} { $projects ->
    [one] într-un document
    [few] în { $projects } documente
   *[other] în { $projects } de documente
}
# An association that has a name, with the elements at its ends and the sign of its arrow between: "Part 1 → Part 2", "Part 1 – Part 2" where it has none.
search-where-association = Asocierea { $ends }
search-where-note = Notă despre { $work }
# Said before what was found in a note.
search-in-note = notă
search-untitled = Fără titlu
search-could-not-read = { $name } nu s-a putut citi.
search-read-in-part = { $name } a fost citit numai în parte și se caută fără { $count ->
    [one] o modificare care nu s-a putut citi
    [few] { $count } modificări care nu s-au putut citi
   *[other] { $count } de modificări care nu s-au putut citi
}.
