# Files that are brought in, each to become a tree of elements under
# the element in view (ADR 0012, 0037), in English. See locales/README.md.

documents-choose = Un fișier de adus
documents-filter = Fișiere text
documents-filter-all = Toate fișierele
# Over the window, where a file is brought into an element: by its name, and where it has none.
documents-title-into = Importă în „{ $name }”
documents-title-element = Importă în acest element
documents-title-project = Importă un document
documents-reading = Se citește { $file }…
documents-no-pandoc = Fișierele de acest fel sunt citite de Pandoc, care nu este instalat sau nu a putut fi găsit. Unde se află se poate spune în setări.
documents-unread = Fișierul nu s-a putut citi.
documents-title = Titlu
# What a document made of a file is called when the file has no title.
documents-untitled = Fără titlu

# The type that a new document, or one made of a file, is to have, over the field where it is chosen; and the type that one has, first in the panel beside its pages.
documents-type = Tip de document
# Under it, where the type has levels: a row for each depth of headings in the file, 1 the outermost, before what those headings become, Chapter.
documents-heading-depth = Titlu { $depth }

## The numbers written into its names, “3. The sea”, “Chapter 4: Spring”, and before its captions, “Figure 1:”: one check, off until it is checked, with a few of them under it, as they are written and as they will be. $count: how many names and captions have one.

documents-numbers = Lasă afară numerele ({ $count })
# In place of the name that is left, where the name was nothing but its number: “Chapter 4 → no name”.
documents-numbers-no-name = fără nume

## What the file holds, under the number of each.

documents-parts = { $count ->
    [one] Parte
    [few] Părți
   *[other] Părți
}
documents-words = { $count ->
    [one] Cuvânt
    [few] Cuvinte
   *[other] Cuvinte
}
documents-notes = { $count ->
    [one] Notă
    [few] Note
   *[other] Note
}
documents-figures = { $count ->
    [one] Imagine
    [few] Imagini
   *[other] Imagini
}
documents-tables = { $count ->
    [one] Tabel
    [few] Tabele
   *[other] Tabele
}
documents-equations = { $count ->
    [one] Ecuație
    [few] Ecuații
   *[other] Ecuații
}

## How often the file cites works of the library, and works the library does not have.

documents-cited-in-library = Lucrări dintre referințele dumneavoastră sunt citate { $cited ->
        [one] o dată
        [2] de două ori
        [few] de { $cited } ori
       *[other] de { $cited } de ori
    }.
documents-cited-not-in-library = Lucrări care nu sunt printre referințele dumneavoastră sunt citate { $missing ->
        [one] o dată
        [2] de două ori
        [few] de { $missing } ori
       *[other] de { $missing } de ori
    }.
documents-cited-both = Lucrări dintre referințele dumneavoastră sunt citate { $cited ->
        [one] o dată
        [2] de două ori
        [few] de { $cited } ori
       *[other] de { $cited } de ori
    }, lucrări care nu sunt printre ele { $missing ->
        [one] o dată
        [2] de două ori
        [few] de { $missing } ori
       *[other] de { $missing } de ori
    }.

## The citations that were found in it (ADR 0015).

documents-found = { $count ->
    [one] S-a găsit o citare.
    [few] S-au găsit { $count } citări.
   *[other] S-au găsit { $count } de citări.
}
documents-found-made = { $count ->
    [one] S-a găsit o citare, făcută de un gestionar de referințe.
    [few] S-au găsit { $count } citări, toate făcute de un gestionar de referințe.
   *[other] S-au găsit { $count } de citări, toate făcute de un gestionar de referințe.
}
documents-found-some-made = { $count ->
    [one] S-a găsit o citare, { $made } dintre ele făcute de un gestionar de referințe.
    [few] S-au găsit { $count } citări, { $made } dintre ele făcute de un gestionar de referințe.
   *[other] S-au găsit { $count } de citări, { $made } dintre ele făcute de un gestionar de referințe.
}
documents-at-once = Convertește citările Zotero ale lucrărilor dintre referințele dumneavoastră
documents-go-through-element = Parcurge citările când se aduce fișierul
documents-go-through-project = Parcurge citările când se face documentul

## Making the elements.

# Over what the one who brings the file in should know of it.
documents-to-know = Observații
documents-making = Se aduce fișierul…
documents-make-element = Importă
documents-make-project = Fă documentul
documents-failed = Fișierul nu s-a putut aduce.

## What an element inherits as a document

# Under a setting an element does not make, which it takes from the element named, over it.
documents-inherited-from = De la { $name }
