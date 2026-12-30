# Files that are brought in, each to become a tree of elements under
# the element in view (ADR 0012, 0037), in English. See locales/README.md.

documents-choose = Un document de adus
documents-filter = Documente
documents-filter-all = Toate fișierele
documents-title-element = Un document în elementul afișat
documents-title-project = Un proiect dintr-un document
documents-reading = Se citește { $file }…
documents-no-pandoc = Documentele de acest fel sunt citite de Pandoc, care nu este instalat sau nu a putut fi găsit. Unde se află se poate spune în setări.
documents-unread = Fișierul nu s-a putut citi.
documents-title = Titlu
# What a document made of a file is called when the file has no title.
documents-untitled = Fără titlu

## The numbers written into its names, “3. The sea”, “Chapter 4: Spring”, and before its captions, “Figure 1:”: one check, off until it is checked, with a few of them under it, as they are written and as they will be. $count: how many names and captions have one.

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
    [one] Figură
    [few] Figuri
   *[other] Figuri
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

documents-cited-in-library = Lucrări din biblioteca dumneavoastră sunt citate { $cited ->
        [one] o dată
        [2] de două ori
        [few] de { $cited } ori
       *[other] de { $cited } de ori
    }.
documents-cited-not-in-library = Lucrări care nu sunt în biblioteca dumneavoastră sunt citate { $missing ->
        [one] o dată
        [2] de două ori
        [few] de { $missing } ori
       *[other] de { $missing } de ori
    }.
documents-cited-both = Lucrări din biblioteca dumneavoastră sunt citate { $cited ->
        [one] o dată
        [2] de două ori
        [few] de { $cited } ori
       *[other] de { $cited } de ori
    }, lucrări care nu sunt în ea { $missing ->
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
    [one] S-a găsit o citare, făcută de un program care ține referințe.
    [few] S-au găsit { $count } citări, toate făcute de un program care ține referințe.
   *[other] S-au găsit { $count } de citări, toate făcute de un program care ține referințe.
}
documents-found-some-made = { $count ->
    [one] S-a găsit o citare, { $made } dintre ele făcute de un program care ține referințe.
    [few] S-au găsit { $count } citări, { $made } dintre ele făcute de un program care ține referințe.
   *[other] S-au găsit { $count } de citări, { $made } dintre ele făcute de un program care ține referințe.
}
documents-at-once = Fă dintr-odată citări din cele făcute de Zotero pentru lucrări pe care biblioteca le are
documents-go-through-element = Parcurge citările când se aduce documentul
documents-go-through-project = Parcurge citările când se face proiectul

## Making the elements.

# Over what the one who brings the file in should know of it.
documents-to-know = De știut
documents-making = Se aduce documentul…
documents-make-element = Adu documentul
documents-make-project = Fă proiectul
documents-failed = Documentul nu s-a putut aduce.

## What an element inherits as a document

# Under a setting an element does not make, which it takes from the element named, over it.
documents-inherited-from = De la { $name }
