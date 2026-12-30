# Files that are brought in, each to become a tree of elements under
# the element in view (ADR 0012, 0037), in English. See locales/README.md.

documents-choose = Eit dokument å hente inn
documents-filter = Dokument
documents-filter-all = Alle filer
documents-title-element = Eit dokument inn i elementet du står i
documents-title-project = Eit prosjekt av eit dokument
documents-reading = Les { $file } …
documents-no-pandoc = Dokument av dette slaget blir lesne av Pandoc, som ikkje er installert eller ikkje vart funne. Kvar det er, kan seiast i innstillingane.
documents-unread = Fila kunne ikkje lesast.
documents-title = Tittel
# What a document made of a file is called when the file has no title.
documents-untitled = Utan namn

## The numbers written into its names, “3. The sea”, “Chapter 4: Spring”, and before its captions, “Figure 1:”: one check, off until it is checked, with a few of them under it, as they are written and as they will be. $count: how many names and captions have one.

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
    [one] Figur
   *[other] Figurar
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

documents-cited-in-library = Det blir vist til verk i biblioteket ditt { $cited ->
        [1] éin gong
        [2] to gonger
       *[other] { $cited } gonger
    }.
documents-cited-not-in-library = Det blir vist til verk som ikkje er i biblioteket ditt, { $missing ->
        [1] éin gong
        [2] to gonger
       *[other] { $missing } gonger
    }.
documents-cited-both = Det blir vist til verk i biblioteket ditt { $cited ->
        [1] éin gong
        [2] to gonger
       *[other] { $cited } gonger
    }, og til verk som ikkje er i det, { $missing ->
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
documents-at-once = Lag kjeldetilvisingar med ein gong av dei Zotero har laga, der biblioteket ditt har verket
documents-go-through-element = Gå gjennom kjeldetilvisingane når dokumentet er henta inn
documents-go-through-project = Gå gjennom kjeldetilvisingane når prosjektet er laga

## Making the elements.

# Over what the one who brings the file in should know of it.
documents-to-know = Verdt å vite
documents-making = Hentar inn dokumentet …
documents-make-element = Hent det inn
documents-make-project = Lag prosjektet
documents-failed = Dokumentet kunne ikkje hentast inn.

## What an element inherits as a document

# Under a setting an element does not make, which it takes from the element named, over it.
documents-inherited-from = Frå { $name }
