# Searching: in the text of a document, in the edit box of an element, and
# through everything. See locales/README.md and docs/adr/0017.

## The bar over a text

search-find = Najít
search-replace-with = Nahradit čím
search-replace = Nahradit
search-replace-all = Nahradit vše
search-previous = Předchozí
search-next = Další
search-close = Zavřít hledání
search-show-replace = I nahradit
search-hide-replace = Jen hledat
# Which of those found is shown: "3 of 17".
search-count = { $current } z { $count }
search-found = { $count ->
    [one] Nalezen jeden
    [few] Nalezeny { $count }
   *[other] Nalezeno { $count }
}
search-nothing = Nic nenalezeno
search-invalid = Není to regulární výraz
search-replaced = { $count ->
    [0] Nic nenahrazeno
    [one] Nahrazen jeden
    [few] Nahrazeny { $count }
   *[other] Nahrazeno { $count }
}

## The options

search-case = Rozlišovat velká a malá písmena
search-whole-words = Jen celá slova
search-accents = Nehledět na diakritiku
search-accents-sign = é=e
# The hint of the option: in a regular expression, \n and \p stand for the two breaks of a text.
search-regex = Regulární výraz: \n je konec řádku uvnitř odstavce, \p konec odstavce
search-selection = Jen ve vybraném textu
search-selection-none = Nejprve vyberte text, chcete-li hledat jen v něm
search-labels = I citace, vzorce a křížové odkazy
search-labels-outside = I citace, vzorce a křížové odkazy

## The search through everything

search-everything-field = Hledat v dokumentech
search-last-project = Poslední dokument
search-all-projects = Všechny dokumenty
search-reading = Čte se { $name }…
search-no-projects = Nejsou žádné dokumenty, v nichž by se dalo hledat.
search-more = { $count ->
    [one] a jeden další
    [few] a { $count } další
   *[other] a { $count } dalších
}
search-everything-found = { $count ->
    [one] Nalezen jeden
    [few] Nalezeny { $count }
   *[other] Nalezeno { $count }
} { $projects ->
    [one] v jednom dokumentu
    [few] ve { $projects } dokumentech
   *[other] v { $projects } dokumentech
}
# An association that has a name, with the elements at its ends and the sign of its arrow between: "Part 1 → Part 2", "Part 1 – Part 2" where it has none.
search-where-association = Spojení { $ends }
search-where-note = Poznámka k { $work }
# Said before what was found in a note.
search-in-note = poznámka
search-untitled = Bez názvu
search-could-not-read = { $name } nelze přečíst.
search-read-in-part = { $name } se podařilo přečíst jen zčásti a hledá se bez { $count ->
    [one] jedné změny, kterou
    [few] { $count } změn, které
   *[other] { $count } změn, které
} nelze přečíst.
