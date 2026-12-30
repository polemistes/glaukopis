# Tables in the text: making them, their tools, and what can be said of them.
# See locales/README.md.

## A table and its size, as its panel and the reading of a file show them.

tables-table = Tabell
tables-size = { $rows ->
        [one] { $rows } rad
       *[other] { $rows } rader
    }, { $columns ->
        [one] { $columns } kolonne
       *[other] { $columns } kolonner
    }
# The size, where only the first rows of what was read are shown.
tables-size-shown = { tables-size }. De første { $shown } vises.

## The bar over a table, and the menu on its cells.

tables-row = Rad
tables-row-above = En rad over
tables-row-below = En rad under
tables-row-remove = Fjern raden
tables-column = Kolonne
tables-column-before = En kolonne foran
tables-column-after = En kolonne etter
tables-column-remove = Fjern kolonnen
tables-join = Slå sammen cellene
tables-split = Del cellen
tables-headings = Overskrifter
tables-first-row-headings = Overskriftsrad
tables-first-column-headings = Overskriftskolonne
tables-cell-stands = Justering
tables-left = Venstre
tables-middle = Midtstilt
tables-right = Høyre
tables-the-table = Tabellegenskaper …
tables-remove = Fjern tabellen

## The panel of what can be said of a table as a whole.

tables-width = Bredde
tables-width-needed = Automatisk
tables-width-half = Halv
tables-width-three-quarters = Tre firedeler
tables-width-whole = Hel

## A table asked for by its size.

tables-ask = Sett inn tabell
tables-ask-heading = En tabell
tables-ask-grid = Tabellstørrelse
tables-ask-by = { $rows } ganger { $columns }
tables-ask-rows = Rader
tables-ask-columns = Kolonner
tables-ask-put = Sett inn

## A table from a file.

tables-from-file = En tabell fra en fil
tables-sheet = Ark
# A sheet of a file that has no name of its own.
tables-sheet-number = Ark { $number }
tables-first-rows = Forhåndsvisning
tables-caption = Tabelltekst
tables-caption-placeholder = Tabelltekst
tables-header-row = Overskriftsrad
tables-header-column = Overskriftskolonne
tables-numbers-right = Kolonner med tall settes til høyre.
tables-put = Sett inn
# The title of the window in which a file is chosen among the files of the computer.
tables-choose = Velg en tabell
# What the files that can be chosen there are called.
tables-files = Tabeller
tables-unreadable = { $file } kunne ikke leses som en tabell
tables-paste-rows = Teksten har { $rows } rader. En tabell i en tekst kan ha høyst { $most }: den er ikke et regneark. Ingenting ble limt inn.
tables-paste-columns = Teksten har { $columns } kolonner. En tabell i en tekst kan ha høyst { $most }: den er ikke et regneark. Ingenting ble limt inn.
tables-cannot-stand = En tabell kan ikke stå her
tables-drop-on-text = Slipp tabellen på teksten den hører til

## Shown by the stylesheet, where the page has no element for the words.
