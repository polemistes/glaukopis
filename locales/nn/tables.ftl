# Tables in the text: making them, their tools, and what can be said of them.
# See locales/README.md.

## A table and its size, as its panel and the reading of a file show them.

tables-table = Tabell
tables-size = { $rows ->
        [one] { $rows } rad
       *[other] { $rows } rader
    }, { $columns ->
        [one] { $columns } kolonne
       *[other] { $columns } kolonnar
    }
# The size, where only the first rows of what was read are shown.
tables-size-shown = { tables-size }. Dei første { $shown } blir viste.

## The bar over a table, and the menu on its cells.

tables-row = Rad
tables-row-above = Ei rad over
tables-row-below = Ei rad under
tables-row-remove = Fjern rada
tables-column = Kolonne
tables-column-before = Ein kolonne framfor
tables-column-after = Ein kolonne etter
tables-column-remove = Fjern kolonnen
tables-join = Slå saman cellene
tables-split = Del cella
tables-headings = Overskrifter
tables-first-row-headings = Overskriftsrad
tables-first-column-headings = Overskriftskolonne
tables-cell-stands = Justering
tables-left = Venstre
tables-middle = Midtstilt
tables-right = Høgre
tables-the-table = Tabelleigenskapar …
tables-remove = Fjern tabellen

## The panel of what can be said of a table as a whole.

tables-width = Breidd
tables-width-needed = Automatisk
tables-width-half = Halv
tables-width-three-quarters = Tre firedelar
tables-width-whole = Heil

## A table asked for by its size.

tables-ask = Set inn tabell
tables-ask-heading = Ein tabell
tables-ask-grid = Tabellstorleik
tables-ask-by = { $rows } gonger { $columns }
tables-ask-rows = Rader
tables-ask-columns = Kolonnar
tables-ask-put = Set inn

## A table from a file.

tables-from-file = Ein tabell frå ei fil
tables-sheet = Ark
# A sheet of a file that has no name of its own.
tables-sheet-number = Ark { $number }
tables-first-rows = Førehandsvising
tables-caption = Tabelltekst
tables-caption-placeholder = Tabelltekst
tables-header-row = Overskriftsrad
tables-header-column = Overskriftskolonne
tables-numbers-right = Kolonnar med tal blir sette til høgre.
tables-put = Set inn
# The title of the window in which a file is chosen among the files of the computer.
tables-choose = Vel ein tabell
# What the files that can be chosen there are called.
tables-files = Tabellar
tables-unreadable = { $file } kunne ikkje lesast som ein tabell
tables-paste-rows = Teksten har { $rows } rader. Ein tabell i ein tekst kan ha høgst { $most }: den er ikkje eit rekneark. Ingenting vart lima inn.
tables-paste-columns = Teksten har { $columns } kolonnar. Ein tabell i ein tekst kan ha høgst { $most }: den er ikkje eit rekneark. Ingenting vart lima inn.
tables-cannot-stand = Ein tabell kan ikkje stå her
tables-drop-on-text = Slepp tabellen på teksten den høyrer til

## Shown by the stylesheet, where the page has no element for the words.
