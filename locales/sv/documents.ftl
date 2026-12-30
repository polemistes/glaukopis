# Files that are brought in, each to become a tree of elements under
# the element in view (ADR 0012, 0037), in English. See locales/README.md.

documents-choose = Ett dokument att hämta in
documents-filter = Dokument
documents-filter-all = Alla filer
documents-title-element = Ett dokument in i elementet som visas
documents-title-project = Ett projekt av ett dokument
documents-reading = Läser { $file }…
documents-no-pandoc = Dokument av det här slaget läses av Pandoc, som inte är installerat eller inte kunde hittas. Var det finns kan anges i inställningarna.
documents-unread = Filen kunde inte läsas.
documents-title = Titel
# What a document made of a file is called when the file has no title.
documents-untitled = Utan titel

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
    [one] Not
   *[other] Noter
}
documents-figures = { $count ->
    [one] Figur
   *[other] Figurer
}
documents-tables = { $count ->
    [one] Tabell
   *[other] Tabeller
}
documents-equations = { $count ->
    [one] Ekvation
   *[other] Ekvationer
}

## How often the file cites works of the library, and works the library does not have.

documents-cited-in-library = Verk i ditt bibliotek hänvisas till { $cited ->
        [1] en gång
        [2] två gånger
       *[other] { $cited } gånger
    }.
documents-cited-not-in-library = Verk som inte finns i ditt bibliotek hänvisas till { $missing ->
        [1] en gång
        [2] två gånger
       *[other] { $missing } gånger
    }.
documents-cited-both = Verk i ditt bibliotek hänvisas till { $cited ->
        [1] en gång
        [2] två gånger
       *[other] { $cited } gånger
    }, verk som inte finns där { $missing ->
        [1] en gång
        [2] två gånger
       *[other] { $missing } gånger
    }.

## The citations that were found in it (ADR 0015).

documents-found = { $count ->
    [one] En källhänvisning hittades.
   *[other] { $count } källhänvisningar hittades.
}
documents-found-made = { $count ->
    [one] En källhänvisning hittades, gjord av ett program som håller referenser.
   *[other] { $count } källhänvisningar hittades, alla gjorda av ett program som håller referenser.
}
documents-found-some-made = { $count } källhänvisningar hittades, { $made } av dem gjorda av ett program som håller referenser.
documents-at-once = Gör genast källhänvisningar av dem som Zotero gjort till verk som ditt bibliotek har
documents-go-through-element = Gå igenom källhänvisningarna när dokumentet hämtas in
documents-go-through-project = Gå igenom källhänvisningarna när projektet görs

## Making the elements.

# Over what the one who brings the file in should know of it.
documents-to-know = Att veta
documents-making = Hämtar in dokumentet…
documents-make-element = Hämta in det
documents-make-project = Gör projektet
documents-failed = Dokumentet kunde inte hämtas in.

## What an element inherits as a document

# Under a setting an element does not make, which it takes from the element named, over it.
documents-inherited-from = Från { $name }
