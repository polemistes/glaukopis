# Søk: i teksten til et kart, i redigeringsboksen til et element, og
# gjennom alt. Se locales/README.md og docs/adr/0017.

## Linjen over en tekst

search-find = Søk
search-replace-with = Erstatt med
search-replace = Erstatt
search-replace-all = Erstatt alle
search-previous = Forrige
search-next = Neste
search-close = Lukk søket
search-show-replace = Erstatt også
search-hide-replace = Bare søk
# Hvilket av treffene som vises: «3 av 17».
search-count = { $current } av { $count }
search-found = { $count ->
    [one] Ett treff
   *[other] { $count } treff
}
search-nothing = Ingen treff
search-invalid = Ikke et regulært uttrykk
search-replaced = { $count ->
    [0] Ingenting erstattet
    [one] Ett erstattet
   *[other] { $count } erstattet
}

## Valgene

search-case = Store og små bokstaver slik de er skrevet
search-whole-words = Bare hele ord
search-accents = Bokstaver med og uten aksenter regnes like
search-accents-sign = é=e
# Hint for valget: i et regulært uttrykk står \n og \p for de to skiftene i en tekst.
search-regex = Et regulært uttrykk: \n er linjeskift i et avsnitt, \p er avsnittsskift
search-selection = Bare i den markerte teksten
search-selection-none = Marker tekst først for å søke bare i den
search-labels = Også henvisninger, formler og ord som viser til noe
search-labels-outside = Også det som står utenfor tekstene

## Søket gjennom alt

search-everything-field = Søk i prosjektene
search-last-project = Det siste prosjektet
search-all-projects = Alle prosjekter
search-reading = Leser { $name } …
search-no-projects = Det er ingen prosjekter å søke i.
search-more = { $count ->
    [one] og ett til
   *[other] og { $count } til
}
search-in-project = { $count ->
    [one] Ett i dette prosjektet
   *[other] { $count } i dette prosjektet
}
search-everything-found = { $count ->
    [one] Ett treff
   *[other] { $count } treff
} { $projects ->
    [one] i ett prosjekt
   *[other] i { $projects } prosjekter
}
search-everything-found-notebook = { $count ->
    [one] Ett treff
   *[other] { $count } treff
} { $projects ->
    [0] i Snutter
    [one] i ett prosjekt og i Snutter
   *[other] i { $projects } prosjekter og i Snutter
}
search-where-details = Opplysningene om dokumentet
# En assosiasjon som har et navn, med elementene i endene og tegnet for pilen imellom: «Del 1 → Del 2», «Del 1 – Del 2» der den ikke har noen.
search-where-association = Assosiasjonen { $ends }
search-where-note = Det du tenker om { $work }
# Står foran det som ble funnet i en note.
search-in-note = note
# Står foran det som ble funnet i et bilde: navnet, eller ordene som er lest i det.
search-in-image = bilde
search-untitled = Uten navn
search-could-not-read = { $name } kunne ikke leses.
search-read-in-part = { $name } ble bare delvis lest, og søkes uten { $count ->
    [one] én endring
   *[other] { $count } endringer
} som ikke kunne leses.
