# Files that are brought in, each to become a tree of elements under
# the element in view (ADR 0012, 0037), in English. See locales/README.md.

documents-choose = Un fichier à importer
documents-filter = Fichiers texte
documents-filter-all = Tous les fichiers
# Over the window, where a file is brought into an element: by its name, and where it has none.
documents-title-into = Importer dans « { $name } »
documents-title-element = Importer dans cet élément
documents-title-project = Importer un document
documents-reading = Lecture de { $file }…
documents-no-pandoc = Les fichiers de ce type sont lus par Pandoc, qui n’est pas installé ou n’a pas pu être trouvé. Où il se trouve peut être indiqué dans les réglages.
documents-unread = Le fichier n’a pas pu être lu.
documents-title = Titre
# What a document made of a file is called when the file has no title.
documents-untitled = Sans titre

# The type that a new document, or one made of a file, is to have, over the field where it is chosen; and the type that one has, first in the panel beside its pages.
documents-type = Type de document
# Under it, where the type has levels: a row for each depth of headings in the file, 1 the outermost, before what those headings become, Chapter.
documents-heading-depth = Titre { $depth }

## The numbers written into its names, “3. The sea”, “Chapter 4: Spring”, and before its captions, “Figure 1:”: one check, off until it is checked, with a few of them under it, as they are written and as they will be. $count: how many names and captions have one.

documents-numbers = Laisser de côté les numéros ({ $count })
# In place of the name that is left, where the name was nothing but its number: “Chapter 4 → no name”.
documents-numbers-no-name = sans nom

## What the file holds, under the number of each.

documents-parts = { $count ->
    [one] Partie
    [many] Parties
   *[other] Parties
}
documents-words = { $count ->
    [one] Mot
    [many] Mots
   *[other] Mots
}
documents-notes = { $count ->
    [one] Note
    [many] Notes
   *[other] Notes
}
documents-figures = { $count ->
    [one] Image
    [many] Images
   *[other] Images
}
documents-tables = { $count ->
    [one] Tableau
    [many] Tableaux
   *[other] Tableaux
}
documents-equations = { $count ->
    [one] Équation
    [many] Équations
   *[other] Équations
}

## How often the file cites works of the library, and works the library does not have.

documents-cited-in-library = Des œuvres parmi vos références sont citées { $cited ->
        [1] une fois
        [2] deux fois
       *[other] { $cited } fois
    }.
documents-cited-not-in-library = Des œuvres qui ne sont pas parmi vos références sont citées { $missing ->
        [1] une fois
        [2] deux fois
       *[other] { $missing } fois
    }.
documents-cited-both = Des œuvres parmi vos références sont citées { $cited ->
        [1] une fois
        [2] deux fois
       *[other] { $cited } fois
    }, des œuvres qui n’y sont pas { $missing ->
        [1] une fois
        [2] deux fois
       *[other] { $missing } fois
    }.

## The citations that were found in it (ADR 0015).

documents-found = { $count ->
    [one] Une citation a été trouvée.
    [many] { $count } citations ont été trouvées.
   *[other] { $count } citations ont été trouvées.
}
documents-found-made = { $count ->
    [one] Une citation a été trouvée, faite par un logiciel de gestion bibliographique.
    [many] { $count } citations ont été trouvées, toutes faites par un logiciel de gestion bibliographique.
   *[other] { $count } citations ont été trouvées, toutes faites par un logiciel de gestion bibliographique.
}
documents-found-some-made = { $count } citations ont été trouvées, dont { $made } faites par un logiciel de gestion bibliographique.
documents-at-once = Convertir les citations Zotero des œuvres parmi vos références
documents-go-through-element = Passer les citations en revue quand le fichier est importé
documents-go-through-project = Passer les citations en revue quand le document est créé

## Making the elements.

# Over what the one who brings the file in should know of it.
documents-to-know = Remarques
documents-making = Importation du fichier…
documents-make-element = Importer
documents-make-project = Créer le document
documents-failed = Le fichier n’a pas pu être importé.

## What an element inherits as a document

# Under a setting an element does not make, which it takes from the element named, over it.
documents-inherited-from = De « { $name } »
