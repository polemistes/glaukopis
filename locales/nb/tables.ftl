# Tabeller i teksten: å lage dem, verktøyene deres og det som kan sies om dem.
# Se locales/README.md.

## En tabell og størrelsen, slik panelet og lesingen av en fil viser dem.

tables-table = Tabell
tables-size = { $rows ->
        [one] { $rows } rad
       *[other] { $rows } rader
    }, { $columns ->
        [one] { $columns } kolonne
       *[other] { $columns } kolonner
    }
# Størrelsen, der bare de første radene av det som ble lest, vises.
tables-size-shown = { tables-size }. De første { $shown } vises.

## Linjen over en tabell, og menyen på cellene.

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

## Panelet med det som kan sies om en tabell som helhet.

tables-width = Bredde
tables-width-needed = Automatisk
tables-width-half = Halv
tables-width-three-quarters = Tre firedeler
tables-width-whole = Hel

## En tabell bedt om etter størrelse.

tables-ask = Sett inn tabell
tables-ask-heading = En tabell
tables-ask-grid = Tabellstørrelse
tables-ask-by = { $rows } ganger { $columns }
tables-ask-rows = Rader
tables-ask-columns = Kolonner
tables-ask-put = Sett inn

## En tabell fra en fil.

tables-from-file = En tabell fra en fil
tables-sheet = Ark
# Et ark i en fil som ikke har eget navn.
tables-sheet-number = Ark { $number }
tables-first-rows = Forhåndsvisning
tables-caption = Tabelltekst
tables-caption-placeholder = Tabelltekst
tables-header-row = Overskriftsrad
tables-header-column = Overskriftskolonne
tables-numbers-right = Kolonner med tall settes til høyre.
tables-put = Sett inn
# Tittelen på vinduet der en fil velges blant filene på datamaskinen.
tables-choose = Velg en tabell
# Hva filene som kan velges der, kalles.
tables-files = Tabeller
tables-unreadable = { $file } kunne ikke leses som en tabell
tables-paste-rows = Teksten har { $rows } rader. En tabell i en tekst kan ha høyst { $most }: den er ikke et regneark. Ingenting ble limt inn.
tables-paste-columns = Teksten har { $columns } kolonner. En tabell i en tekst kan ha høyst { $most }: den er ikke et regneark. Ingenting ble limt inn.
tables-cannot-stand = En tabell kan ikke stå her
tables-drop-on-text = Slipp tabellen på teksten den hører til

## Vist av stilarket, der siden ikke har noe element for ordene.

tables-caption-empty = Tabelltekst
