# Files that are brought in, each to become a tree of elements under
# the element in view (ADR 0012, 0037), in English. See locales/README.md.

documents-choose = Et dokument at hente ind
documents-filter = Dokumenter
documents-filter-all = Alle filer
documents-title-element = Et dokument ind i elementet i midten
documents-title-project = Et projekt af et dokument
documents-reading = Læser { $file }…
documents-no-pandoc = Dokumenter af denne type læses af Pandoc, som ikke er installeret eller ikke blev fundet. Hvor det er, kan angives i indstillingerne.
documents-unread = Filen kunne ikke læses.
documents-title = Titel
# What a document made of a file is called when the file has no title.
documents-untitled = Uden titel

## The numbers written into its names, “3. The sea”, “Chapter 4: Spring”, and before its captions, “Figure 1:”: one check, off until it is checked, with a few of them under it, as they are written and as they will be. $count: how many names and captions have one.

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
    [one] Figur
   *[other] Figurer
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

documents-cited-in-library = Værker i dit bibliotek citeres { $cited ->
        [1] én gang
        [2] to gange
       *[other] { $cited } gange
    }.
documents-cited-not-in-library = Værker, der ikke er i dit bibliotek, citeres { $missing ->
        [1] én gang
        [2] to gange
       *[other] { $missing } gange
    }.
documents-cited-both = Værker i dit bibliotek citeres { $cited ->
        [1] én gang
        [2] to gange
       *[other] { $cited } gange
    }, og værker, der ikke er i det, { $missing ->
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
documents-at-once = Lav straks kildehenvisninger af dem, Zotero har lavet, hvor dit bibliotek har værket
documents-go-through-element = Gennemgå kildehenvisningerne, når dokumentet er hentet ind
documents-go-through-project = Gennemgå kildehenvisningerne, når projektet er lavet

## Making the elements.

# Over what the one who brings the file in should know of it.
documents-to-know = Værd at vide
documents-making = Henter dokumentet ind…
documents-make-element = Hent det ind
documents-make-project = Lav projektet
documents-failed = Dokumentet kunne ikke hentes ind.

## What an element inherits as a document

# Under a setting an element does not make, which it takes from the element named, over it.
documents-inherited-from = Fra { $name }
