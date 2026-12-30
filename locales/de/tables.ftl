# Tables in the text: making them, their tools, and what can be said of them.
# See locales/README.md.

## A table and its size, as its panel and the reading of a file show them.

tables-table = Tabelle
tables-size = { $rows ->
        [one] { $rows } Zeile
       *[other] { $rows } Zeilen
    }, { $columns ->
        [one] { $columns } Spalte
       *[other] { $columns } Spalten
    }
# The size, where only the first rows of what was read are shown.
tables-size-shown = { tables-size }. Die ersten { $shown } werden gezeigt.

## The bar over a table, and the menu on its cells.

tables-row = Zeile
tables-row-above = Eine Zeile darüber
tables-row-below = Eine Zeile darunter
tables-row-remove = Zeile entfernen
tables-column = Spalte
tables-column-before = Eine Spalte davor
tables-column-after = Eine Spalte danach
tables-column-remove = Spalte entfernen
tables-join = Zellen verbinden
tables-split = Zelle teilen
tables-headings = Überschriften
tables-first-row-headings = Kopfzeile
tables-first-column-headings = Kopfspalte
tables-cell-stands = Ausrichtung
tables-left = Links
tables-middle = Mitte
tables-right = Rechts
tables-the-table = Tabelleneigenschaften…
tables-remove = Tabelle entfernen

## The panel of what can be said of a table as a whole.

tables-width = Breite
tables-width-needed = Automatisch
tables-width-half = Die Hälfte
tables-width-three-quarters = Drei Viertel
tables-width-whole = Ganz

## A table asked for by its size.

tables-ask = Tabelle einfügen
tables-ask-heading = Eine Tabelle
tables-ask-grid = Größe der Tabelle
tables-ask-by = { $rows } mal { $columns }
tables-ask-rows = Zeilen
tables-ask-columns = Spalten
tables-ask-put = Einfügen

## A table from a file.

tables-from-file = Eine Tabelle aus einer Datei
tables-sheet = Blatt
# A sheet of a file that has no name of its own.
tables-sheet-number = Blatt { $number }
tables-first-rows = Vorschau
tables-caption = Beschriftung
tables-caption-placeholder = Beschriftung
tables-header-row = Kopfzeile
tables-header-column = Kopfspalte
tables-numbers-right = Spalten mit Zahlen werden rechtsbündig gesetzt.
tables-put = Einfügen
# The title of the window in which a file is chosen among the files of the computer.
tables-choose = Eine Tabelle wählen
# What the files that can be chosen there are called.
tables-files = Tabellen
tables-unreadable = { $file } konnte nicht als Tabelle gelesen werden
tables-paste-rows = Der Text hat { $rows } Zeilen. Eine Tabelle in einem Text kann höchstens { $most } haben: sie ist keine Tabellenkalkulation. Nichts wurde eingefügt.
tables-paste-columns = Der Text hat { $columns } Spalten. Eine Tabelle in einem Text kann höchstens { $most } haben: sie ist keine Tabellenkalkulation. Nichts wurde eingefügt.
tables-cannot-stand = Hier kann keine Tabelle stehen
tables-drop-on-text = Lassen Sie eine Tabelle auf den Text fallen, zu dem sie gehört

## Shown by the stylesheet, where the page has no element for the words.
