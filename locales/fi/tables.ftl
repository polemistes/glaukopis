# Tables in the text: making them, their tools, and what can be said of them.
# See locales/README.md.

## A table and its size, as its panel and the reading of a file show them.

tables-table = Taulukko
tables-size = { $rows ->
        [one] { $rows } rivi
       *[other] { $rows } riviä
    }, { $columns ->
        [one] { $columns } sarake
       *[other] { $columns } saraketta
    }
# The size, where only the first rows of what was read are shown.
tables-size-shown = { tables-size }. Alusta näytetään { $shown }.

## The bar over a table, and the menu on its cells.

tables-row = Rivi
tables-row-above = Rivi yläpuolelle
tables-row-below = Rivi alapuolelle
tables-row-remove = Poista rivi
tables-column = Sarake
tables-column-before = Sarake edelle
tables-column-after = Sarake jälkeen
tables-column-remove = Poista sarake
tables-join = Yhdistä solut
tables-split = Jaa solu
tables-headings = Otsikot
tables-first-row-headings = Otsikkorivi
tables-first-column-headings = Otsikkosarake
tables-cell-stands = Tasaus
tables-left = Vasen
tables-middle = Keskitetty
tables-right = Oikea
tables-the-table = Taulukon ominaisuudet…
tables-remove = Poista taulukko

## The panel of what can be said of a table as a whole.

tables-width = Leveys
tables-width-needed = Automaattinen
tables-width-half = Puolet
tables-width-three-quarters = Kolme neljäsosaa
tables-width-whole = Koko

## A table asked for by its size.

tables-ask = Lisää taulukko
tables-ask-heading = Taulukko
tables-ask-grid = Taulukon koko
tables-ask-by = { $rows } × { $columns }
tables-ask-rows = Rivit
tables-ask-columns = Sarakkeet
tables-ask-put = Lisää

## A table from a file.

tables-from-file = Taulukko tiedostosta
tables-sheet = Laskentataulukko
# A sheet of a file that has no name of its own.
tables-sheet-number = Laskentataulukko { $number }
tables-first-rows = Esikatselu
tables-caption = Taulukkoteksti
tables-caption-placeholder = Taulukkoteksti
tables-header-row = Otsikkorivi
tables-header-column = Otsikkosarake
tables-numbers-right = Lukuja sisältävät sarakkeet tasataan oikealle.
tables-put = Lisää
# The title of the window in which a file is chosen among the files of the computer.
tables-choose = Valitse taulukko
# What the files that can be chosen there are called.
tables-files = Taulukot
tables-unreadable = Tiedostoa { $file } ei voitu lukea taulukkona
tables-paste-rows = Tekstissä on { $rows } riviä. Tekstin taulukossa niitä voi olla enintään { $most }: se ei ole laskentataulukko. Mitään ei liitetty.
tables-paste-columns = Tekstissä on { $columns } saraketta. Tekstin taulukossa niitä voi olla enintään { $most }: se ei ole laskentataulukko. Mitään ei liitetty.
tables-cannot-stand = Taulukko ei voi olla tässä
tables-drop-on-text = Pudota taulukko tekstiin, johon se kuuluu

## Shown by the stylesheet, where the page has no element for the words.
