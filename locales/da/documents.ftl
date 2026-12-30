# Files that are brought in, each to become a tree of elements under
# the element in view (ADR 0012, 0037), in English. See locales/README.md.

documents-choose = En fil at hente ind
documents-filter = Tekstfiler
documents-filter-all = Alle filer
# Over the window, where a file is brought into an element: by its name, and where it has none.
documents-title-into = Importer i »{ $name }«
documents-title-element = Importer i dette element
documents-title-project = Importer et dokument
documents-reading = Læser { $file }…
documents-no-pandoc = Filer af denne type læses af Pandoc, som ikke er installeret eller ikke blev fundet. Hvor det er, kan angives i indstillingerne.
documents-unread = Filen kunne ikke læses.
documents-title = Titel
# What a document made of a file is called when the file has no title.
documents-untitled = Uden titel

# The type that a new document, or one made of a file, is to have, over the field where it is chosen; and the type that one has, first in the panel beside its pages.
documents-type = Dokumenttype
# Under it, where the type has levels: a row for each depth of headings in the file, 1 the outermost, before what those headings become, Chapter.
documents-heading-depth = Overskrift { $depth }

## The numbers written into its names, “3. The sea”, “Chapter 4: Spring”, and before its captions, “Figure 1:”: one check, off until it is checked, with a few of them under it, as they are written and as they will be. $count: how many names and captions have one.

documents-numbers = Udelad numrene ({ $count })
# In place of the name that is left, where the name was nothing but its number: “Chapter 4 → no name”.
documents-numbers-no-name = intet navn

## What the file holds, under the number of each.

documents-parts = { $count ->
    [one] Del
   *[other] Dele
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
    [one] Billede
   *[other] Billeder
}
documents-tables = { $count ->
    [one] Tabel
   *[other] Tabeller
}
documents-equations = { $count ->
    [one] Ligning
   *[other] Ligninger
}

## How often the file cites works of the library, and works the library does not have.

documents-cited-in-library = Værker blandt dine referencer citeres { $cited ->
        [1] én gang
        [2] to gange
       *[other] { $cited } gange
    }.
documents-cited-not-in-library = Værker, der ikke er blandt dine referencer, citeres { $missing ->
        [1] én gang
        [2] to gange
       *[other] { $missing } gange
    }.
documents-cited-both = Værker blandt dine referencer citeres { $cited ->
        [1] én gang
        [2] to gange
       *[other] { $cited } gange
    }, og værker, der ikke er blandt dem, { $missing ->
        [1] én gang
        [2] to gange
       *[other] { $missing } gange
    }.

## The citations that were found in it (ADR 0015).

documents-found = { $count ->
    [one] Der blev fundet én kildehenvisning.
   *[other] Der blev fundet { $count } kildehenvisninger.
}
documents-found-made = { $count ->
    [one] Der blev fundet én kildehenvisning, lavet af et referenceprogram.
   *[other] Der blev fundet { $count } kildehenvisninger, alle lavet af et referenceprogram.
}
documents-found-some-made = Der blev fundet { $count } kildehenvisninger, { $made } af dem lavet af et referenceprogram.
documents-at-once = Konvertér de kildehenvisninger fra Zotero, hvis værker er blandt dine referencer
documents-go-through-element = Gennemgå kildehenvisningerne, når filen er hentet ind
documents-go-through-project = Gennemgå kildehenvisningerne, når dokumentet er lavet

## Making the elements.

# Over what the one who brings the file in should know of it.
documents-to-know = Værd at vide
documents-making = Henter filen ind…
documents-make-element = Importer
documents-make-project = Lav dokumentet
documents-failed = Filen kunne ikke hentes ind.

## What an element inherits as a document

# Under a setting an element does not make, which it takes from the element named, over it.
documents-inherited-from = Fra { $name }
