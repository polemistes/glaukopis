# Tables in the text: making them, their tools, and what can be said of them.
# See locales/README.md.

## A table and its size, as its panel and the reading of a file show them.

tables-table = Tabel
tables-size = { $rows ->
        [one] { $rows } rând
        [few] { $rows } rânduri
       *[other] { $rows } de rânduri
    }, { $columns ->
        [one] { $columns } coloană
        [few] { $columns } coloane
       *[other] { $columns } de coloane
    }
# The size, where only the first rows of what was read are shown.
tables-size-shown = { tables-size }. Se arată primele { $shown }.

## The bar over a table, and the menu on its cells.

tables-row = Rând
tables-row-above = Un rând deasupra
tables-row-below = Un rând dedesubt
tables-row-remove = Scoate rândul
tables-column = Coloană
tables-column-before = O coloană înainte
tables-column-after = O coloană după
tables-column-remove = Scoate coloana
tables-join = Unește celulele
tables-split = Desparte celula
tables-headings = Capete
tables-first-row-headings = Rând antet
tables-first-column-headings = Coloană antet
tables-cell-stands = Aliniere
tables-left = Stânga
tables-middle = Centru
tables-right = Dreapta
tables-the-table = Proprietățile tabelului…
tables-remove = Scoate tabelul

## The panel of what can be said of a table as a whole.

tables-width = Lățime
tables-width-needed = Automată
tables-width-half = Jumătate
tables-width-three-quarters = Trei sferturi
tables-width-whole = Întreagă

## A table asked for by its size.

tables-ask = Inserează un tabel
tables-ask-heading = Un tabel
tables-ask-grid = Mărimea tabelului
tables-ask-by = { $rows } pe { $columns }
tables-ask-rows = Rânduri
tables-ask-columns = Coloane
tables-ask-put = Inserează

## A table from a file.

tables-from-file = Un tabel dintr-un fișier
tables-sheet = Foaie
# A sheet of a file that has no name of its own.
tables-sheet-number = Foaia { $number }
tables-first-rows = Previzualizare
tables-caption = Legendă
tables-caption-placeholder = Legendă
tables-header-row = Rând antet
tables-header-column = Coloană antet
tables-numbers-right = Coloanele care cuprind numere se așază la dreapta.
tables-put = Inserează
# The title of the window in which a file is chosen among the files of the computer.
tables-choose = Alegeți un tabel
# What the files that can be chosen there are called.
tables-files = Tabele
tables-unreadable = { $file } nu s-a putut citi ca tabel
tables-paste-rows = { $rows ->
    [one] Textul are { $rows } rând.
    [few] Textul are { $rows } rânduri.
   *[other] Textul are { $rows } de rânduri.
} Un tabel dintr-un text poate avea cel mult { $most }: nu este o foaie de calcul. Nu s-a lipit nimic.
tables-paste-columns = { $columns ->
    [one] Textul are { $columns } coloană.
    [few] Textul are { $columns } coloane.
   *[other] Textul are { $columns } de coloane.
} Un tabel dintr-un text poate avea cel mult { $most }: nu este o foaie de calcul. Nu s-a lipit nimic.
tables-cannot-stand = Un tabel nu poate sta aici
tables-drop-on-text = Trageți un tabel pe textul căruia îi aparține

## Shown by the stylesheet, where the page has no element for the words.
