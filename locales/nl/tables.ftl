# Tables in the text: making them, their tools, and what can be said of them.
# See locales/README.md.

## A table and its size, as its panel and the reading of a file show them.

tables-table = Tabel
tables-size = { $rows ->
        [one] { $rows } rij
       *[other] { $rows } rijen
    }, { $columns ->
        [one] { $columns } kolom
       *[other] { $columns } kolommen
    }
# The size, where only the first rows of what was read are shown.
tables-size-shown = { tables-size }. De eerste { $shown } worden getoond.

## The bar over a table, and the menu on its cells.

tables-row = Rij
tables-row-above = Een rij erboven
tables-row-below = Een rij eronder
tables-row-remove = De rij verwijderen
tables-column = Kolom
tables-column-before = Een kolom ervoor
tables-column-after = Een kolom erna
tables-column-remove = De kolom verwijderen
tables-join = De cellen samenvoegen
tables-split = De cel splitsen
tables-headings = Koppen
tables-first-row-headings = Koprij
tables-first-column-headings = Kopkolom
tables-cell-stands = Uitlijning
tables-left = Links
tables-middle = Midden
tables-right = Rechts
tables-the-table = Tabeleigenschappen…
tables-remove = De tabel verwijderen

## The panel of what can be said of a table as a whole.

tables-width = Breedte
tables-width-needed = Automatisch
tables-width-half = De helft
tables-width-three-quarters = Driekwart
tables-width-whole = Volledig

## A table asked for by its size.

tables-ask = Tabel invoegen
tables-ask-heading = Een tabel
tables-ask-grid = Grootte van de tabel
tables-ask-by = { $rows } bij { $columns }
tables-ask-rows = Rijen
tables-ask-columns = Kolommen
tables-ask-put = Invoegen

## A table from a file.

tables-from-file = Een tabel uit een bestand
tables-sheet = Werkblad
# A sheet of a file that has no name of its own.
tables-sheet-number = Werkblad { $number }
tables-first-rows = Voorbeeld
tables-caption = Bijschrift
tables-caption-placeholder = Bijschrift
tables-header-row = Koprij
tables-header-column = Kopkolom
tables-numbers-right = Kolommen met getallen worden rechts uitgelijnd.
tables-put = Invoegen
# The title of the window in which a file is chosen among the files of the computer.
tables-choose = Een tabel kiezen
# What the files that can be chosen there are called.
tables-files = Tabellen
tables-unreadable = { $file } kon niet als tabel worden gelezen
tables-paste-rows = De tekst heeft { $rows } rijen. Een tabel in een tekst kan er hoogstens { $most } hebben: het is geen rekenblad. Er is niets geplakt.
tables-paste-columns = De tekst heeft { $columns } kolommen. Een tabel in een tekst kan er hoogstens { $most } hebben: het is geen rekenblad. Er is niets geplakt.
tables-cannot-stand = Hier kan geen tabel staan
tables-drop-on-text = Laat een tabel vallen op de tekst waar ze bij hoort

## Shown by the stylesheet, where the page has no element for the words.
