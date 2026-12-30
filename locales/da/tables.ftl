# Tables in the text: making them, their tools, and what can be said of them.
# See locales/README.md.

## A table and its size, as its panel and the reading of a file show them.

tables-table = Tabel
tables-size = { $rows ->
        [one] { $rows } række
       *[other] { $rows } rækker
    }, { $columns ->
        [one] { $columns } kolonne
       *[other] { $columns } kolonner
    }
# The size, where only the first rows of what was read are shown.
tables-size-shown = { tables-size }. De første { $shown } vises.

## The bar over a table, and the menu on its cells.

tables-row = Række
tables-row-above = En række over
tables-row-below = En række under
tables-row-remove = Fjern rækken
tables-column = Kolonne
tables-column-before = En kolonne før
tables-column-after = En kolonne efter
tables-column-remove = Fjern kolonnen
tables-join = Flet cellerne
tables-split = Opdel cellen
tables-headings = Overskrifter
tables-first-row-headings = Overskriftsrække
tables-first-column-headings = Overskriftskolonne
tables-cell-stands = Justering
tables-left = Venstre
tables-middle = Centreret
tables-right = Højre
tables-the-table = Tabelegenskaber…
tables-remove = Fjern tabellen

## The panel of what can be said of a table as a whole.

tables-width = Bredde
tables-width-needed = Auto
tables-width-half = Halv
tables-width-three-quarters = Tre fjerdedele
tables-width-whole = Hel

## A table asked for by its size.

tables-ask = Indsæt tabel
tables-ask-heading = En tabel
tables-ask-grid = Tabelstørrelse
tables-ask-by = { $rows } gange { $columns }
tables-ask-rows = Rækker
tables-ask-columns = Kolonner
tables-ask-put = Indsæt

## A table from a file.

tables-from-file = En tabel fra en fil
tables-sheet = Ark
# A sheet of a file that has no name of its own.
tables-sheet-number = Ark { $number }
tables-first-rows = Forhåndsvisning
tables-caption = Tabeltekst
tables-caption-placeholder = Tabeltekst
tables-header-row = Overskriftsrække
tables-header-column = Overskriftskolonne
tables-numbers-right = Kolonner med tal sættes til højre.
tables-put = Indsæt
# The title of the window in which a file is chosen among the files of the computer.
tables-choose = Vælg en tabel
# What the files that can be chosen there are called.
tables-files = Tabeller
tables-unreadable = { $file } kunne ikke læses som en tabel
tables-paste-rows = Teksten har { $rows } rækker. En tabel i en tekst kan højst have { $most }: den er ikke et regneark. Intet blev sat ind.
tables-paste-columns = Teksten har { $columns } kolonner. En tabel i en tekst kan højst have { $most }: den er ikke et regneark. Intet blev sat ind.
tables-cannot-stand = En tabel kan ikke stå her
tables-drop-on-text = Slip en tabel på den tekst, den hører til

## Shown by the stylesheet, where the page has no element for the words.
