# Files that are brought in, each to become a tree of elements under
# the element in view (ADR 0012, 0037), in English. See locales/README.md.

documents-choose = Een bestand om binnen te halen
documents-filter = Tekstbestanden
documents-filter-all = Alle bestanden
# Over the window, where a file is brought into an element: by its name, and where it has none.
documents-title-into = Importeren in ‘{ $name }’
documents-title-element = Importeren in dit element
documents-title-project = Een document importeren
documents-reading = { $file } wordt gelezen…
documents-no-pandoc = Bestanden van dit type worden gelezen door Pandoc, dat niet is geïnstalleerd of niet kon worden gevonden. Waar het staat, kan in de instellingen worden opgegeven.
documents-unread = Het bestand kon niet worden gelezen.
documents-title = Titel
# What a document made of a file is called when the file has no title.
documents-untitled = Zonder titel

# The type that a new document, or one made of a file, is to have, over the field where it is chosen; and the type that one has, first in the panel beside its pages.
documents-type = Documenttype
# Under it, where the type has levels: a row for each depth of headings in the file, 1 the outermost, before what those headings become, Chapter.
documents-heading-depth = Kop { $depth }

## The numbers written into its names, “3. The sea”, “Chapter 4: Spring”, and before its captions, “Figure 1:”: one check, off until it is checked, with a few of them under it, as they are written and as they will be. $count: how many names and captions have one.

documents-numbers = De nummers weglaten ({ $count })
# In place of the name that is left, where the name was nothing but its number: “Chapter 4 → no name”.
documents-numbers-no-name = geen naam

## What the file holds, under the number of each.

documents-parts = { $count ->
    [one] Deel
   *[other] Delen
}
documents-words = { $count ->
    [one] Woord
   *[other] Woorden
}
documents-notes = { $count ->
    [one] Noot
   *[other] Noten
}
documents-figures = { $count ->
    [one] Afbeelding
   *[other] Afbeeldingen
}
documents-tables = { $count ->
    [one] Tabel
   *[other] Tabellen
}
documents-equations = { $count ->
    [one] Vergelijking
   *[other] Vergelijkingen
}

## How often the file cites works of the library, and works the library does not have.

documents-cited-in-library = Werken uit je referenties worden { $cited ->
        [1] eenmaal
        [2] tweemaal
       *[other] { $cited } keer
    } geciteerd.
documents-cited-not-in-library = Werken die niet tussen je referenties staan, worden { $missing ->
        [1] eenmaal
        [2] tweemaal
       *[other] { $missing } keer
    } geciteerd.
documents-cited-both = Werken uit je referenties worden { $cited ->
        [1] eenmaal
        [2] tweemaal
       *[other] { $cited } keer
    } geciteerd, werken die er niet tussen staan { $missing ->
        [1] eenmaal
        [2] tweemaal
       *[other] { $missing } keer
    }.

## The citations that were found in it (ADR 0015).

documents-found = { $count ->
    [one] Er is één verwijzing gevonden.
   *[other] Er zijn { $count } verwijzingen gevonden.
}
documents-found-made = { $count ->
    [one] Er is één verwijzing gevonden, gemaakt door een referentieprogramma.
   *[other] Er zijn { $count } verwijzingen gevonden, alle gemaakt door een referentieprogramma.
}
documents-found-some-made = Er zijn { $count } verwijzingen gevonden, waarvan { $made } gemaakt door een referentieprogramma.
documents-at-once = Zotero-verwijzingen naar werken uit je referenties omzetten
documents-go-through-element = De verwijzingen doornemen wanneer het bestand is binnengehaald
documents-go-through-project = De verwijzingen doornemen wanneer het document is gemaakt

## Making the elements.

# Over what the one who brings the file in should know of it.
documents-to-know = Opmerkingen vooraf
documents-making = Het bestand wordt binnengehaald…
documents-make-element = Importeren
documents-make-project = Het document maken
documents-failed = Het bestand kon niet worden binnengehaald.

## What an element inherits as a document

# Under a setting an element does not make, which it takes from the element named, over it.
documents-inherited-from = Van { $name }
