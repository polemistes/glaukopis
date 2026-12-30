# Files that are brought in, each to become a tree of elements under
# the element in view (ADR 0012, 0037), in English. See locales/README.md.

documents-choose = Un document à importer
documents-filter = Documents
documents-filter-all = Tous les fichiers
documents-title-element = Un document dans l’élément affiché
documents-title-project = Un projet à partir d’un document
documents-reading = Lecture de { $file }…
documents-no-pandoc = Les documents de ce type sont lus par Pandoc, qui n’est pas installé ou n’a pas pu être trouvé. Où il se trouve peut être indiqué dans les réglages.
documents-unread = Le fichier n’a pas pu être lu.
documents-title = Titre
# What a document made of a file is called when the file has no title.
documents-untitled = Sans titre

## The numbers written into its names, “3. The sea”, “Chapter 4: Spring”, and before its captions, “Figure 1:”: one check, off until it is checked, with a few of them under it, as they are written and as they will be. $count: how many names and captions have one.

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
    [one] Figure
    [many] Figures
   *[other] Figures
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

documents-cited-in-library = Les œuvres de votre bibliothèque sont citées { $cited ->
        [1] une fois
        [2] deux fois
       *[other] { $cited } fois
    }.
documents-cited-not-in-library = Les œuvres qui ne sont pas dans votre bibliothèque sont citées { $missing ->
        [1] une fois
        [2] deux fois
       *[other] { $missing } fois
    }.
documents-cited-both = Les œuvres de votre bibliothèque sont citées { $cited ->
        [1] une fois
        [2] deux fois
       *[other] { $cited } fois
    }, celles qui n’y sont pas { $missing ->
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
documents-at-once = Faire tout de suite des citations de celles que Zotero a faites d’œuvres que votre bibliothèque a
documents-go-through-element = Passer les citations en revue quand le document est importé
documents-go-through-project = Passer les citations en revue quand le projet est fait

## Making the elements.

# Over what the one who brings the file in should know of it.
documents-to-know = À savoir
documents-making = Importation du document…
documents-make-element = L’importer
documents-make-project = Créer le projet
documents-failed = Le document n’a pas pu être importé.

## What an element inherits as a document

# Under a setting an element does not make, which it takes from the element named, over it.
documents-inherited-from = De « { $name } »
