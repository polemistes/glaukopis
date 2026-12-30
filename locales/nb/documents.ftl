# Files that are brought in, each to become a tree of elements under
# the element in view (ADR 0012, 0037), in English. See locales/README.md.

documents-choose = En fil å hente inn
documents-filter = Tekstfiler
documents-filter-all = Alle filer
# Over the window, where a file is brought into an element: by its name, and where it has none.
documents-title-into = Importer til «{ $name }»
documents-title-element = Importer til dette elementet
documents-title-project = Importer et dokument
documents-reading = Leser { $file } …
documents-no-pandoc = Filer av denne typen leses av Pandoc, som ikke er installert eller ikke ble funnet. Hvor programmet er, kan angis i innstillingene.
documents-unread = Filen kunne ikke leses.
documents-title = Tittel
# What a document made of a file is called when the file has no title.
documents-untitled = Uten navn

# The type that a new document, or one made of a file, is to have, over the field where it is chosen; and the type that one has, first in the panel beside its pages.
documents-type = Dokumenttype
# Under it, where the type has levels: a row for each depth of headings in the file, 1 the outermost, before what those headings become, Chapter.
documents-heading-depth = Overskrift { $depth }

## The numbers written into its names, “3. The sea”, “Chapter 4: Spring”, and before its captions, “Figure 1:”: one check, off until it is checked, with a few of them under it, as they are written and as they will be. $count: how many names and captions have one.

documents-numbers = Utelat numrene ({ $count })
# In place of the name that is left, where the name was nothing but its number: “Chapter 4 → no name”.
documents-numbers-no-name = uten navn

## What the file holds, under the number of each.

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

## How often the file cites works of the library, and works the library does not have.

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

## The citations that were found in it (ADR 0015).

documents-found = { $count ->
    [one] Én kildehenvisning ble funnet.
   *[other] { $count } kildehenvisninger ble funnet.
}
documents-found-made = { $count ->
    [one] Én kildehenvisning ble funnet, laget av et referanseprogram.
   *[other] { $count } kildehenvisninger ble funnet, alle laget av et referanseprogram.
}
documents-found-some-made = { $count } kildehenvisninger ble funnet, { $made } av dem laget av et referanseprogram.
documents-at-once = Konverter kildehenvisninger fra Zotero der verket er blant referansene dine
documents-go-through-element = Gå gjennom kildehenvisningene når filen er hentet inn
documents-go-through-project = Gå gjennom kildehenvisningene når dokumentet er laget

## Making the elements.

# Over what the one who brings the file in should know of it.
documents-to-know = Merknader
documents-making = Henter inn filen …
documents-make-element = Importer
documents-make-project = Lag dokumentet
documents-failed = Filen kunne ikke hentes inn.

## What an element inherits as a document

# Under a setting an element does not make, which it takes from the element named, over it.
documents-inherited-from = Fra { $name }
