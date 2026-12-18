# Tables in the text: making them, their tools, and what can be said of them.
# See locales/README.md.

## A table and its size, as its panel and the reading of a file show them.

tables-table = Table
tables-size = { $rows ->
        [one] { $rows } row
       *[other] { $rows } rows
    }, { $columns ->
        [one] { $columns } column
       *[other] { $columns } columns
    }
# The size, where only the first rows of what was read are shown.
tables-size-shown = { tables-size }. The first { $shown } are shown.

## The bar over a table, and the menu on its cells.

tables-row = Row
tables-row-above = A row above
tables-row-below = A row below
tables-row-remove = Remove the row
tables-column = Column
tables-column-before = A column before
tables-column-after = A column after
tables-column-remove = Remove the column
tables-join = Join the cells
tables-split = Split the cell
tables-headings = Headings
tables-first-row-headings = Header row
tables-first-column-headings = Header column
tables-cell-stands = Alignment
tables-left = Left
tables-middle = Centre
tables-right = Right
tables-the-table = Table properties…
tables-remove = Remove the table

## The panel of what can be said of a table as a whole.

tables-width = Width
tables-width-needed = Auto
tables-width-half = Half
tables-width-three-quarters = Three quarters
tables-width-whole = Whole

## A table asked for by its size.

tables-ask = Insert table
tables-ask-heading = A table
tables-ask-grid = Table size
tables-ask-by = { $rows } by { $columns }
tables-ask-rows = Rows
tables-ask-columns = Columns
tables-ask-put = Insert

## A table from a file.

tables-from-file = A table from a file
tables-sheet = Sheet
# A sheet of a file that has no name of its own.
tables-sheet-number = Sheet { $number }
tables-first-rows = Preview
tables-caption = Caption
tables-caption-placeholder = Caption
tables-header-row = Header row
tables-header-column = Header column
tables-numbers-right = Columns that hold numbers are set to the right.
tables-put = Insert
# The title of the window in which a file is chosen among the files of the computer.
tables-choose = Choose a table
# What the files that can be chosen there are called.
tables-files = Tables
tables-unreadable = { $file } could not be read as a table
tables-paste-rows = The text has { $rows } rows. A table in a text can have { $most } at most: it is not a spreadsheet. Nothing was pasted.
tables-paste-columns = The text has { $columns } columns. A table in a text can have { $most } at most: it is not a spreadsheet. Nothing was pasted.
tables-cannot-stand = A table cannot stand here
tables-drop-on-text = Drop a table on the text it belongs to

## Shown by the stylesheet, where the page has no element for the words.

tables-caption-empty = Caption
