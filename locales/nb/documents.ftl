# Filer som hentes inn, hver for å bli et tre av elementer under
# elementet du står i (ADR 0012, 0037), på bokmål. Se locales/README.md.

documents-choose = En fil å hente inn
documents-filter = Tekstfiler
documents-filter-all = Alle filer
documents-title-element = Importer til dette elementet
documents-title-project = Importer et dokument
documents-reading = Leser { $file } …
documents-no-pandoc = Filer av dette slaget leses av Pandoc, som ikke er installert eller ikke ble funnet. Hvor det er, kan angis i innstillingene.
documents-unread = Filen kunne ikke leses.
documents-title = Tittel
documents-untitled = Uten navn

# Typen et dokument av en fil skal ha, over feltet der den velges.
documents-type = Dokumenttype

## Tallene som er skrevet inn i navnene, «3. Havet», «Kapittel 4: Vår»: en avkrysning, med noen av dem under, slik de er skrevet og slik de blir.

documents-numbers = Utelat numrene ({ $count })
# I stedet for navnet som blir igjen, der navnet ikke var annet enn tallet sitt: «Kapittel 4 → uten navn».
documents-numbers-no-name = uten navn

## Det filen har, under antallet av hvert.

documents-parts = { $count ->
    [one] Del
   *[other] Deler
}
documents-words = { $count ->
    [one] Ord
   *[other] Ord
}
documents-notes = { $count ->
    [one] Note
   *[other] Noter
}
documents-figures = { $count ->
    [one] Bilde
   *[other] Bilder
}
documents-tables = { $count ->
    [one] Tabell
   *[other] Tabeller
}
documents-equations = { $count ->
    [one] Ligning
   *[other] Ligninger
}

## Hvor ofte filen viser til verk i biblioteket, og til verk biblioteket ikke har.

documents-cited-in-library = Det vises til verk blant referansene dine { $cited ->
        [1] én gang
        [2] to ganger
       *[other] { $cited } ganger
    }.
documents-cited-not-in-library = Det vises til verk som ikke er blant referansene dine, { $missing ->
        [1] én gang
        [2] to ganger
       *[other] { $missing } ganger
    }.
documents-cited-both = Det vises til verk blant referansene dine { $cited ->
        [1] én gang
        [2] to ganger
       *[other] { $cited } ganger
    }, og til verk som ikke er blant dem, { $missing ->
        [1] én gang
        [2] to ganger
       *[other] { $missing } ganger
    }.

## Kildehenvisningene som ble funnet i det (ADR 0015).

documents-found = { $count ->
    [one] Én kildehenvisning ble funnet.
   *[other] { $count } kildehenvisninger ble funnet.
}
documents-found-made = { $count ->
    [one] Én kildehenvisning ble funnet, laget av et referanseverktøy.
   *[other] { $count } kildehenvisninger ble funnet, alle laget av et referanseverktøy.
}
documents-found-some-made = { $count } kildehenvisninger ble funnet, { $made } av dem laget av et referanseverktøy.
documents-at-once = Konverter Zotero-henvisninger der verket er blant referansene dine
documents-go-through-element = Gå gjennom kildehenvisningene når filen er hentet inn
documents-go-through-project = Gå gjennom kildehenvisningene når dokumentet er laget

## Å lage elementene.

documents-to-know = Merknader
documents-making = Henter inn filen …
documents-make-element = Importer
documents-make-project = Lag dokumentet
documents-failed = Filen kunne ikke hentes inn.

## Det et element arver som dokument

documents-inherited-from = Fra { $name }
