# Tables in the text: making them, their tools, and what can be said of them.
# See locales/README.md.

## A table and its size, as its panel and the reading of a file show them.

tables-table = Tabell
tables-size = { $rows ->
        [one] { $rows } rad
       *[other] { $rows } rader
    }, { $columns ->
        [one] { $columns } kolumn
       *[other] { $columns } kolumner
    }
# The size, where only the first rows of what was read are shown.
tables-size-shown = { tables-size }. De första { $shown } visas.

## The bar over a table, and the menu on its cells.

tables-row = Rad
tables-row-above = En rad över
tables-row-below = En rad under
tables-row-remove = Ta bort raden
tables-column = Kolumn
tables-column-before = En kolumn före
tables-column-after = En kolumn efter
tables-column-remove = Ta bort kolumnen
tables-join = Slå ihop cellerna
tables-split = Dela cellen
tables-headings = Rubriker
tables-first-row-headings = Rubrikrad
tables-first-column-headings = Rubrikkolumn
tables-cell-stands = Justering
tables-left = Vänster
tables-middle = Centrerat
tables-right = Höger
tables-the-table = Tabellegenskaper…
tables-remove = Ta bort tabellen

## The panel of what can be said of a table as a whole.

tables-width = Bredd
tables-width-needed = Automatisk
tables-width-half = Hälften
tables-width-three-quarters = Tre fjärdedelar
tables-width-whole = Hela

## A table asked for by its size.

tables-ask = Infoga tabell
tables-ask-heading = En tabell
tables-ask-grid = Tabellstorlek
tables-ask-by = { $rows } gånger { $columns }
tables-ask-rows = Rader
tables-ask-columns = Kolumner
tables-ask-put = Infoga

## A table from a file.

tables-from-file = En tabell från en fil
tables-sheet = Blad
# A sheet of a file that has no name of its own.
tables-sheet-number = Blad { $number }
tables-first-rows = Förhandsvisning
tables-caption = Tabelltext
tables-caption-placeholder = Tabelltext
tables-header-row = Rubrikrad
tables-header-column = Rubrikkolumn
tables-numbers-right = Kolumner som innehåller tal sätts till höger.
tables-put = Infoga
# The title of the window in which a file is chosen among the files of the computer.
tables-choose = Välj en tabell
# What the files that can be chosen there are called.
tables-files = Tabeller
tables-unreadable = { $file } kunde inte läsas som en tabell
tables-paste-rows = Texten har { $rows } rader. En tabell i en text kan ha högst { $most }: den är inget kalkylblad. Inget klistrades in.
tables-paste-columns = Texten har { $columns } kolumner. En tabell i en text kan ha högst { $most }: den är inget kalkylblad. Inget klistrades in.
tables-cannot-stand = En tabell kan inte stå här
tables-drop-on-text = Släpp en tabell på den text den hör till

## Shown by the stylesheet, where the page has no element for the words.
