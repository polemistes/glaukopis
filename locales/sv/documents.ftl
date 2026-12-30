# Files that are brought in, each to become a tree of elements under
# the element in view (ADR 0012, 0037), in English. See locales/README.md.

documents-choose = En fil att hämta in
documents-filter = Textfiler
documents-filter-all = Alla filer
# Over the window, where a file is brought into an element: by its name, and where it has none.
documents-title-into = Importera till ”{ $name }”
documents-title-element = Importera till det här elementet
documents-title-project = Importera ett dokument
documents-reading = Läser { $file }…
documents-no-pandoc = Filer av den här typen läses av Pandoc, som inte är installerat eller inte kunde hittas. Var det finns kan anges i inställningarna.
documents-unread = Filen kunde inte läsas.
documents-title = Titel
# What a document made of a file is called when the file has no title.
documents-untitled = Utan titel

# The type that a new document, or one made of a file, is to have, over the field where it is chosen; and the type that one has, first in the panel beside its pages.
documents-type = Dokumenttyp
# Under it, where the type has levels: a row for each depth of headings in the file, 1 the outermost, before what those headings become, Chapter.
documents-heading-depth = Rubrik { $depth }

## The numbers written into its names, “3. The sea”, “Chapter 4: Spring”, and before its captions, “Figure 1:”: one check, off until it is checked, with a few of them under it, as they are written and as they will be. $count: how many names and captions have one.

documents-numbers = Utelämna numren ({ $count })
# In place of the name that is left, where the name was nothing but its number: “Chapter 4 → no name”.
documents-numbers-no-name = inget namn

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
    [one] Bild
   *[other] Bilder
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

documents-cited-in-library = Filen hänvisar { $cited ->
        [1] en gång
        [2] två gånger
       *[other] { $cited } gånger
    } till verk bland dina referenser.
documents-cited-not-in-library = Filen hänvisar { $missing ->
        [1] en gång
        [2] två gånger
       *[other] { $missing } gånger
    } till verk som inte finns bland dina referenser.
documents-cited-both = Filen hänvisar { $cited ->
        [1] en gång
        [2] två gånger
       *[other] { $cited } gånger
    } till verk bland dina referenser och { $missing ->
        [1] en gång
        [2] två gånger
       *[other] { $missing } gånger
    } till verk som inte finns bland dem.

## The citations that were found in it (ADR 0015).

documents-found = { $count ->
    [one] En källhänvisning hittades.
   *[other] { $count } källhänvisningar hittades.
}
documents-found-made = { $count ->
    [one] En källhänvisning hittades, gjord av en referenshanterare.
   *[other] { $count } källhänvisningar hittades, alla gjorda av en referenshanterare.
}
documents-found-some-made = { $count } källhänvisningar hittades, { $made } av dem gjorda av en referenshanterare.
documents-at-once = Konvertera de källhänvisningar från Zotero som gäller verk bland dina referenser
documents-go-through-element = Gå igenom källhänvisningarna när filen hämtas in
documents-go-through-project = Gå igenom källhänvisningarna när dokumentet skapas

## Making the elements.

# Over what the one who brings the file in should know of it.
documents-to-know = Att notera
documents-making = Hämtar in filen…
documents-make-element = Importera
documents-make-project = Skapa dokumentet
documents-failed = Filen kunde inte hämtas in.

## What an element inherits as a document

# Under a setting an element does not make, which it takes from the element named, over it.
documents-inherited-from = Från { $name }
