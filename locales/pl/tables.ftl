# Tables in the text: making them, their tools, and what can be said of them.
# See locales/README.md.

## A table and its size, as its panel and the reading of a file show them.

tables-table = Tabela
tables-size = { $rows ->
        [one] { $rows } wiersz
        [few] { $rows } wiersze
        [many] { $rows } wierszy
       *[other] { $rows } wierszy
    }, { $columns ->
        [one] { $columns } kolumna
        [few] { $columns } kolumny
        [many] { $columns } kolumn
       *[other] { $columns } kolumn
    }
# The size, where only the first rows of what was read are shown.
tables-size-shown = { tables-size }. Pokazane są pierwsze { $shown }.

## The bar over a table, and the menu on its cells.

tables-row = Wiersz
tables-row-above = Wiersz nad
tables-row-below = Wiersz pod
tables-row-remove = Usuń wiersz
tables-column = Kolumna
tables-column-before = Kolumna przed
tables-column-after = Kolumna po
tables-column-remove = Usuń kolumnę
tables-join = Scal komórki
tables-split = Podziel komórkę
tables-headings = Nagłówki
tables-first-row-headings = Wiersz nagłówka
tables-first-column-headings = Kolumna nagłówka
tables-cell-stands = Wyrównanie
tables-left = Do lewej
tables-middle = Do środka
tables-right = Do prawej
tables-the-table = Właściwości tabeli…
tables-remove = Usuń tabelę

## The panel of what can be said of a table as a whole.

tables-width = Szerokość
tables-width-needed = Automatyczna
tables-width-half = Połowa
tables-width-three-quarters = Trzy czwarte
tables-width-whole = Cała

## A table asked for by its size.

tables-ask = Wstaw tabelę
tables-ask-heading = Tabela
tables-ask-grid = Wielkość tabeli
tables-ask-by = { $rows } na { $columns }
tables-ask-rows = Wiersze
tables-ask-columns = Kolumny
tables-ask-put = Wstaw

## A table from a file.

tables-from-file = Tabela z pliku
tables-sheet = Arkusz
# A sheet of a file that has no name of its own.
tables-sheet-number = Arkusz { $number }
tables-first-rows = Podgląd
tables-caption = Podpis
tables-caption-placeholder = Podpis
tables-header-row = Wiersz nagłówka
tables-header-column = Kolumna nagłówka
tables-numbers-right = Kolumny z liczbami są wyrównane do prawej.
tables-put = Wstaw
# The title of the window in which a file is chosen among the files of the computer.
tables-choose = Wybierz tabelę
# What the files that can be chosen there are called.
tables-files = Tabele
tables-unreadable = Nie udało się odczytać { $file } jako tabeli
tables-paste-rows = Liczba wierszy w tym tekście: { $rows }. Tabela w tekście może ich mieć najwyżej { $most }: to nie arkusz kalkulacyjny. Niczego nie wklejono.
tables-paste-columns = Liczba kolumn w tym tekście: { $columns }. Tabela w tekście może ich mieć najwyżej { $most }: to nie arkusz kalkulacyjny. Niczego nie wklejono.
tables-cannot-stand = Nie można tu umieścić tabeli
tables-drop-on-text = Upuść tabelę na tekst, do którego należy

## Shown by the stylesheet, where the page has no element for the words.
