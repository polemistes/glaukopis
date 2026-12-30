# Files that are brought in, each to become a tree of elements under
# the element in view (ADR 0012, 0037), in English. See locales/README.md.

documents-choose = Ei fil å hente inn
documents-filter = Tekstfiler
documents-filter-all = Alle filer
# Over the window, where a file is brought into an element: by its name, and where it has none.
documents-title-into = Importer til «{ $name }»
documents-title-element = Importer til dette elementet
documents-title-project = Importer eit dokument
documents-reading = Les { $file } …
documents-no-pandoc = Filer av denne typen blir lesne av Pandoc, som ikkje er installert eller ikkje vart funne. Kvar programmet er, kan du oppgi i innstillingane.
documents-unread = Fila kunne ikkje lesast.
documents-title = Tittel
# What a document made of a file is called when the file has no title.
documents-untitled = Utan namn

# The type that a new document, or one made of a file, is to have, over the field where it is chosen; and the type that one has, first in the panel beside its pages.
documents-type = Dokumenttype
# Under it, where the type has levels: a row for each depth of headings in the file, 1 the outermost, before what those headings become, Chapter.
documents-heading-depth = Overskrift { $depth }

## The numbers written into its names, “3. The sea”, “Chapter 4: Spring”, and before its captions, “Figure 1:”: one check, off until it is checked, with a few of them under it, as they are written and as they will be. $count: how many names and captions have one.

documents-numbers = Utelat numra ({ $count })
# In place of the name that is left, where the name was nothing but its number: “Chapter 4 → no name”.
documents-numbers-no-name = utan namn

## What the file holds, under the number of each.

documents-parts = { $count ->
    [one] Del
   *[other] Delar
}
documents-words = { $count ->
    [one] Ord
   *[other] Ord
}
documents-notes = { $count ->
    [one] Note
   *[other] Notar
}
documents-figures = { $count ->
    [one] Bilete
   *[other] Bilete
}
documents-tables = { $count ->
    [one] Tabell
   *[other] Tabellar
}
documents-equations = { $count ->
    [one] Likning
   *[other] Likningar
}

## How often the file cites works of the library, and works the library does not have.

documents-cited-in-library = Det er vist til verk blant referansane dine { $cited ->
    [1] éin gong
    [2] to gonger
   *[other] { $cited } gonger
}.
documents-cited-not-in-library = Det er vist til verk som ikkje er blant referansane dine, { $missing ->
    [1] éin gong
    [2] to gonger
   *[other] { $missing } gonger
}.
documents-cited-both = Det er vist til verk blant referansane dine { $cited ->
    [1] éin gong
    [2] to gonger
   *[other] { $cited } gonger
}, og til verk som ikkje er blant dei, { $missing ->
    [1] éin gong
    [2] to gonger
   *[other] { $missing } gonger
}.

## The citations that were found in it (ADR 0015).

documents-found = { $count ->
    [one] Éi kjeldetilvising vart funnen.
   *[other] { $count } kjeldetilvisingar vart funne.
}
documents-found-made = { $count ->
    [one] Éi kjeldetilvising vart funnen, laga av eit referanseprogram.
   *[other] { $count } kjeldetilvisingar vart funne, alle laga av eit referanseprogram.
}
documents-found-some-made = { $count } kjeldetilvisingar vart funne, { $made } av dei laga av eit referanseprogram.
documents-at-once = Konverter kjeldetilvisingar frå Zotero der verket er blant referansane dine
documents-go-through-element = Gå gjennom kjeldetilvisingane når fila er henta inn
documents-go-through-project = Gå gjennom kjeldetilvisingane når dokumentet er laga

## Making the elements.

# Over what the one who brings the file in should know of it.
documents-to-know = Merknader
documents-making = Hentar inn fila …
documents-make-element = Importer
documents-make-project = Lag dokumentet
documents-failed = Fila kunne ikkje hentast inn.

## What an element inherits as a document

# Under a setting an element does not make, which it takes from the element named, over it.
documents-inherited-from = Frå { $name }
