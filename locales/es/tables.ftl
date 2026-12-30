# Tables in the text: making them, their tools, and what can be said of them.
# See locales/README.md.

## A table and its size, as its panel and the reading of a file show them.

tables-table = Tabla
tables-size = { $rows ->
        [one] { $rows } fila
        [many] { $rows } de filas
       *[other] { $rows } filas
    }, { $columns ->
        [one] { $columns } columna
        [many] { $columns } de columnas
       *[other] { $columns } columnas
    }
# The size, where only the first rows of what was read are shown.
tables-size-shown = { tables-size }. Se muestran las { $shown } primeras.

## The bar over a table, and the menu on its cells.

tables-row = Fila
tables-row-above = Una fila arriba
tables-row-below = Una fila abajo
tables-row-remove = Quitar la fila
tables-column = Columna
tables-column-before = Una columna antes
tables-column-after = Una columna después
tables-column-remove = Quitar la columna
tables-join = Unir las celdas
tables-split = Dividir la celda
tables-headings = Encabezados
tables-first-row-headings = Fila de encabezado
tables-first-column-headings = Columna de encabezado
tables-cell-stands = Alineación
tables-left = Izquierda
tables-middle = Centro
tables-right = Derecha
tables-the-table = Propiedades de la tabla…
tables-remove = Quitar la tabla

## The panel of what can be said of a table as a whole.

tables-width = Ancho
tables-width-needed = Automático
tables-width-half = La mitad
tables-width-three-quarters = Tres cuartos
tables-width-whole = Entero

## A table asked for by its size.

tables-ask = Insertar tabla
tables-ask-heading = Una tabla
tables-ask-grid = Tamaño de la tabla
tables-ask-by = { $rows } por { $columns }
tables-ask-rows = Filas
tables-ask-columns = Columnas
tables-ask-put = Insertar

## A table from a file.

tables-from-file = Una tabla de un archivo
tables-sheet = Hoja
# A sheet of a file that has no name of its own.
tables-sheet-number = Hoja { $number }
tables-first-rows = Vista previa
tables-caption = Leyenda
tables-caption-placeholder = Leyenda
tables-header-row = Fila de encabezado
tables-header-column = Columna de encabezado
tables-numbers-right = Las columnas con números se alinean a la derecha.
tables-put = Insertar
# The title of the window in which a file is chosen among the files of the computer.
tables-choose = Elegir una tabla
# What the files that can be chosen there are called.
tables-files = Tablas
tables-unreadable = { $file } no se pudo leer como tabla
tables-paste-rows = El texto tiene { $rows } filas. Una tabla de un texto puede tener { $most } como máximo: no es una hoja de cálculo. No se pegó nada.
tables-paste-columns = El texto tiene { $columns } columnas. Una tabla de un texto puede tener { $most } como máximo: no es una hoja de cálculo. No se pegó nada.
tables-cannot-stand = Aquí no puede ir una tabla
tables-drop-on-text = Suelte una tabla sobre el texto al que pertenece

## Shown by the stylesheet, where the page has no element for the words.
