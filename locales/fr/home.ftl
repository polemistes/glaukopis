# The documents: the list of them, and what is done with them.

home-join = Rejoindre un projet partagé
home-from-document = Un projet à partir d’un document…
home-new = Nouveau projet

## The three forms of the page: the last used documents as cards, all of them as a list, all of them as a map around the owl

# Under the cards, when there are more documents than they show.
# The button that opens the menu of the page.
home-page-menu = Plus
home-search = Trouver un projet
# The field of the list searches what is written, in all documents or the last; its glass has a menu of what is searched.
home-search-what = Ce qui est recherché
home-search-last = Rechercher dans le dernier projet
home-search-none = Aucun projet ne porte ce nom.
home-list-none = Il n’y a pas de projets.

## Folders of documents

home-new-folder = Nouveau dossier
home-folder-rename-title = Renommer le dossier
home-folder-name-placeholder = Ce que le dossier contient
home-folder-name-missing = Donnez un nom au dossier.
home-menu-move = Déplacer dans un dossier
home-menu-out = Hors des dossiers
home-folder-open-at-start = Déplié au démarrage
home-folder-delete-title = Supprimer le dossier « { $name } » ?
home-folder-delete-message = Les dossiers et les projets qu’il contient sont gardés : ils remontent là où était le dossier.
home-folder-delete-confirm = Supprimer le dossier
home-folder-failed = Cela n’a pas pu être fait avec le dossier
home-moved-to = « { $name } » a été déplacé dans { $folder }
home-moved-out = « { $name } » n’est plus dans aucun dossier
home-move-failed = Le projet n’a pas pu être déplacé

## The pane at the left, which shows one of three lists
home-pane = La liste des projets
# On the button that shows the pane at the left, or hides it.
home-pane-toggle = La liste des projets
home-pane-between = Entre la liste des projets et le projet
# On the chevron before an element of the open document, in the pane: what is under it is shown, or hidden.
# Why the document that is open cannot be renamed or deleted from its menu.
home-open-now = Il est ouvert en ce moment
# On the menu of a document, or of an element of one, in the pane: shows it in a second pane, beside the document that is open.
home-open-beside = Ouvrir à côté
home-enter-beside = Entrer à côté
home-enter = Entrer
home-open = Ouvrir
home-close = Fermer
home-new-menu = Nouveau projet, nouveau dossier, rejoindre ou ouvrir un projet
home-start-recent = Ouverts récemment
home-fold = Replier
home-unfold = Déplier
# Under a document that is not open, in the pane, when what it holds could not be read.
home-tree-unreadable = Il n’a pas pu être lu
# Under a document that is not open, in the pane, when it holds no elements yet.
home-tree-empty = Rien dedans pour l’instant

## The owl map: the documents drawn around the owl, the folders as plain labels

# The button that shows all of the map at once.
# On a folder of the map: its documents are hidden, or shown.
# The map itself, as a list read aloud.
# The corner of a card that opens the document, and of a folder that shows it at the centre of the map.
# The corner of the folder at the centre: up to what holds it.
# The menus of the map and of a folder on it: a new one made here, its name written in place.
home-owl-new-project = Nouveau projet ici
home-owl-new-folder = Nouveau dossier ici

# The bar over the map, at a folder: what holds it.

## A map of the documents

home-map-menu = Un projet de tous les projets…
home-map-title = Un projet de tous les projets
home-map-about = Un nouveau projet : les dossiers comme éléments, et sous chaque dossier les projets qu’il contient.
home-map-name-default = Projets
home-map-what = Ce que la carte contient
home-map-names = Seulement les noms
home-map-names-hint = Un élément par projet, avec sa description comme texte.
home-map-everything = Avec tout ce qu’ils contiennent
home-map-everything-hint = Sous chaque projet tous ses éléments, avec leurs noms et leurs textes.
home-map-note = Les citations gardent leurs références. Un renvoi à une figure ou à une partie ne désigne rien dans le nouveau projet, et les commentaires restent en arrière.
home-map-reading = Lecture de « { $name } »…
home-map-working = Création de la carte…
home-map-make = Créer la carte
home-map-failed = La carte des projets n’a pas pu être créée

## When there are none yet

home-welcome = Bienvenue dans Glaukopis
home-welcome-text = Un logiciel d’écriture centré sur les idées
home-begin = Commencer un projet

## A document in the list

# "ago" is how long ago it was: "3 hours ago", "yesterday", "12 March".
# The button that opens the menu of a document.
home-more-for = Plus pour { $name }
home-deleted-projects = { $count ->
    [one] { $count } projet supprimé
    [many] { $count } projets supprimés
   *[other] { $count } projets supprimés
}

## The menu of a document

home-menu-rename = Renommer…
home-menu-duplicate = Dupliquer…
home-menu-history = Versions antérieures…
home-menu-save-file = Exporter comme fichier…
home-menu-save-org = Exporter en Org…

## Naming a document

home-rename-title = Renommer le projet
home-duplicate-title = Dupliquer le projet
home-name = Nom
home-name-placeholder = Le titre de travail du livre ou de l’article
home-name-missing = Donnez un nom au projet.
home-create = Créer
home-duplicate = Dupliquer
# The name a copy of a document is given, until it is given another.
home-copy-name = { $name }, copie
home-failed = Cela n’a pas marché.

## Deleting a document

home-delete-title = Supprimer « { $name } » ?
home-delete-message = Le projet est mis à la corbeille de Glaukopis, d’où il peut être ramené. Vos références ne sont pas touchées.
home-delete-owner = Le projet est mis à la corbeille de Glaukopis, d’où il peut être ramené. Il reste sur le serveur et chez ceux avec qui vous le partagez ; pour le retirer du serveur, ouvrez-le et cessez d’abord de le partager.
home-delete-member = Le projet est mis à la corbeille de Glaukopis, d’où il peut être ramené. Les autres gardent le leur.
home-delete-confirm = Supprimer le projet
home-deleted = « { $name } » a été mis à la corbeille
home-delete-failed = Le projet n’a pas pu être supprimé

## The trash

home-trash-title = Projets supprimés
home-trash-none = Il n’y en a aucun.
home-deleted-ago = Suppression : { $ago }
home-restore = Ramener
home-restored = « { $name } » est de retour parmi les projets
home-restore-failed = Le projet n’a pas pu être ramené
home-purge = Supprimer définitivement
home-purge-title = Supprimer « { $name } » définitivement ?
home-purge-message = Ce que le projet contient ne pourra plus être ramené après cela. Vos références ne sont pas touchées.
home-purge-failed = Le projet n’a pas pu être supprimé

## Earlier versions of a document

home-history-title = Versions antérieures
home-history-about = De « { $name } ». Une version s’ouvre comme un projet à part ; celui-ci reste tel quel.
home-history-none = Aucune n’a encore été gardée. Une version est gardée de temps en temps pendant que vous travaillez : souvent pour le récent, plus rarement pour l’ancien.
home-history-open = Ouvrir une copie
# The name of the document an earlier version is opened as; "day" is the day it was kept.
home-history-copy-name = { $name }, au { $day }
home-history-unread = Les versions antérieures n’ont pas pu être lues
home-history-open-failed = Cette version n’a pas pu être ouverte

## A document as one file

home-file-open = Importer un fichier de projet…
home-file-open-title = Importer un fichier de projet
# The kind of file, in the dialog that asks for one.
home-file-filter = Projet Glaukopis
home-file-save-title = Exporter le projet comme fichier
home-file-saved = « { $name } » a été exporté comme fichier
# Asked before a document is exported as a file or as Org, where it has sources, what is known of its elements, or pictures (record 0148).
home-whence-title = Exporter « { $name } »
home-whence = Inclure la provenance des choses
home-whence-export = Exporter
home-file-save-failed = Le projet n’a pas pu être exporté comme fichier
home-file-open-failed = Le fichier de projet n’a pas pu être importé
home-file-opened = « { $name } » a été fait à partir du fichier
home-file-opened-added = « { $name } » a été fait à partir du fichier. { $count ->
    [one] Une œuvre a été ajoutée
    [many] { $count } œuvres ont été ajoutées
   *[other] { $count } œuvres ont été ajoutées
} à votre bibliothèque.
home-file-problems = { $count ->
    [one] Une œuvre n’a pas pu être importée dans votre bibliothèque. Elle est citée telle qu’elle était dans le fichier.
    [many] { $count } œuvres n’ont pas pu être importées dans votre bibliothèque. Elles sont citées telles qu’elles étaient dans le fichier.
   *[other] { $count } œuvres n’ont pas pu être importées dans votre bibliothèque. Elles sont citées telles qu’elles étaient dans le fichier.
}
# The dialog that asks what is to be done with the works a document file cites.
home-file-references-title = Les œuvres que le projet cite
home-file-references-about = Avant que « { $name } » soit fait : ces œuvres sont dans votre bibliothèque, mais pas telles qu’elles sont dans le fichier.
home-file-in-file = Dans le fichier
home-file-same-id = Dans votre bibliothèque sous la même référence, écrite autrement
home-file-merged = Dans votre bibliothèque, fusionnée dans celle-ci
home-file-what-to-do = Ce qu’il faut en faire
home-file-keep-library = Garder celle de votre bibliothèque
home-file-take-file = Prendre celle du fichier dans votre bibliothèque
home-file-keep-both = Garder les deux
home-file-cite-library = Citer celle de votre bibliothèque
home-file-add-another = Ajouter celle du fichier comme une autre œuvre
home-file-same = { $count ->
    [one] Une œuvre est dans votre bibliothèque telle qu’elle est dans le fichier.
    [many] { $count } œuvres sont dans votre bibliothèque telles qu’elles sont dans le fichier.
   *[other] { $count } œuvres sont dans votre bibliothèque telles qu’elles sont dans le fichier.
}
home-file-added = { $count ->
    [one] Une œuvre n’est pas dans votre bibliothèque, et y est ajoutée.
    [many] { $count } œuvres ne sont pas dans votre bibliothèque, et y sont ajoutées.
   *[other] { $count } œuvres ne sont pas dans votre bibliothèque, et y sont ajoutées.
}
home-file-make = Créer le projet

## A document as Org: its readable copy in a folder, and a new document made of an Org file

home-org-open = Importer un fichier Org…
home-org-open-title = Importer un fichier Org
# The kind of file, in the dialog that asks for one.
home-org-filter = Fichier Org
home-org-open-failed = Le fichier Org n’a pas pu être importé
home-org-save-title = Choisir le dossier où exporter le projet en Org
home-org-saved = « { $name } » a été exporté en Org
home-org-save-failed = Le projet n’a pas pu être exporté en Org

## Changes of the home undone and done again
home-redo = Rétablir
# What was undone, as the message of the change said it.
home-undone = Annulé : { $what }
home-undo-failed = Cela n’a pas pu être annulé

## What a change of the home says, with a way back
home-renamed = « { $old } » s’appelle maintenant « { $name } »
home-project-made = « { $name } » a été créé
home-folder-made = Le dossier « { $name } » a été créé
home-moved-many-to = { $count ->
    [one] { $count } dossier ou projet a été déplacé dans { $folder }
    [many] { $count } dossiers ou projets ont été déplacés dans { $folder }
   *[other] { $count } dossiers ou projets ont été déplacés dans { $folder }
}
home-moved-many-out = { $count ->
    [one] { $count } dossier ou projet n’est plus dans aucun dossier
    [many] { $count } dossiers ou projets ne sont plus dans aucun dossier
   *[other] { $count } dossiers ou projets ne sont plus dans aucun dossier
}
home-folder-deleted = Le dossier « { $name } » a été supprimé ; ce qu’il contenait est remonté
home-deleted-many = { $count ->
    [one] { $count } dossier ou projet a été supprimé
    [many] { $count } dossiers ou projets ont été supprimés
   *[other] { $count } dossiers ou projets ont été supprimés
}
home-not-in-trash = Le projet n’est plus dans la corbeille.
home-folders-delete-title = { $count ->
    [one] Supprimer { $count } dossier ?
    [many] Supprimer { $count } dossiers ?
   *[other] Supprimer { $count } dossiers ?
}
home-folders-delete-message = Les dossiers et les projets qu’ils contiennent sont gardés : ils remontent là où étaient les dossiers.
home-folders-delete-confirm = Supprimer les dossiers
home-delete-many-title = { $count ->
    [one] Supprimer { $count } projet ?
    [many] Supprimer { $count } projets ?
   *[other] Supprimer { $count } projets ?
}
home-delete-many-message = Les projets sont mis à la corbeille de Glaukopis, d’où ils peuvent être ramenés. Vos références ne sont pas touchées.
home-delete-many-shared = Les projets sont mis à la corbeille de Glaukopis, d’où ils peuvent être ramenés. Ceux que vous partagez restent sur le serveur et chez les autres.
home-delete-many-confirm = Supprimer les projets

## The path over a side (stage 4 of the list, the path and the window as it was left)

# In the menu of all documents, under a folder with nothing in it.

## Stage 3 of the sides, the panes and the bars (agent "bars")
home-share = Partager…

## Mind maps of other programs: Freeplane, FreeMind and XMind opened as documents, and documents saved as them and as OPML (agent "mindmaps")
home-mindmap-open = Importer une carte mentale…
home-mindmap-open-title = Importer une carte mentale
home-mindmap-filter = Carte mentale (Freeplane, FreeMind, XMind)
home-mindmap-open-failed = La carte mentale n’a pas pu être importée
home-menu-save-mindmap = Exporter comme carte mentale…
home-mindmap-save-title = Exporter le projet comme carte mentale
home-mindmap-filter-freeplane = Freeplane et FreeMind
home-mindmap-filter-xmind = XMind
home-mindmap-filter-opml = OPML
home-mindmap-saved = « { $name } » a été exporté comme carte mentale
home-mindmap-save-failed = Le projet n’a pas pu être exporté comme carte mentale
home-mindmap-not-a-map = « { $name } » n’est pas une carte mentale de Freeplane, FreeMind ou XMind.
# Said over the lines below, after a mind map was opened.
home-mindmap-left-out = Une partie de ce que contient la carte mentale n’a pas sa place dans un projet, et a été laissée de côté :
# Said over the lines below, after a document was saved as a mind map.
home-mindmap-left-out-saving = Une partie de ce que contient le projet n’a pas sa place dans une carte mentale, et a été laissée de côté :
home-mindmap-left-out-images = { $count ->
    [one] Une image
    [many] { $count } images
   *[other] { $count } images
}
home-mindmap-left-out-pictures = { $count ->
    [one] Une image dans un texte ; sa légende a été gardée
    [many] { $count } images dans des textes ; leurs légendes ont été gardées
   *[other] { $count } images dans des textes ; leurs légendes ont été gardées
}
home-mindmap-left-out-clouds = { $count ->
    [one] Un nuage
    [many] { $count } nuages
   *[other] { $count } nuages
}
home-mindmap-left-out-summaries = { $count ->
    [one] Un résumé
    [many] { $count } résumés
   *[other] { $count } résumés
}
home-mindmap-left-out-boundaries = { $count ->
    [one] Une limite
    [many] { $count } limites
   *[other] { $count } limites
}
home-mindmap-left-out-hyperlinks = { $count ->
    [one] Un lien vers une page web ou un fichier
    [many] { $count } liens vers des pages web ou des fichiers
   *[other] { $count } liens vers des pages web ou des fichiers
}
home-mindmap-left-out-icons = { $count ->
    [one] Une icône ou un marqueur que Glaukopis ne connaît pas
    [many] { $count } icônes ou marqueurs que Glaukopis ne connaît pas
   *[other] { $count } icônes ou marqueurs que Glaukopis ne connaît pas
}
# "Kind", "Time" and "Left out" are the names of the attributes Glaukopis reads and writes, in every language.
home-mindmap-left-out-attributes = { $count ->
    [one] Un attribut autre que Kind, Time et Left out
    [many] { $count } attributs autres que Kind, Time et Left out
   *[other] { $count } attributs autres que Kind, Time et Left out
}
home-mindmap-left-out-labels = { $count ->
    [one] Une étiquette après la première, devenue le type
    [many] { $count } étiquettes après la première, devenue le type
   *[other] { $count } étiquettes après la première, devenue le type
}
home-mindmap-left-out-times = { $count ->
    [one] Une datation qui n’a pas pu être lue
    [many] { $count } datations qui n’ont pas pu être lues
   *[other] { $count } datations qui n’ont pas pu être lues
}
home-mindmap-left-out-associations = { $count ->
    [one] Une association vers un sujet absent
    [many] { $count } associations vers des sujets absents
   *[other] { $count } associations vers des sujets absents
}
home-mindmap-left-out-references = { $count ->
    [one] Un renvoi à une figure ou à une partie, qui n’y désigne rien
    [many] { $count } renvois à des figures ou à des parties, qui n’y désignent rien
   *[other] { $count } renvois à des figures ou à des parties, qui n’y désignent rien
}

## Favourite documents (plan: the data folder, more than one window, favourites and the copied space)

home-favourites = Favoris
# How the documents of the list are sorted, in a menu at a button at its head: what they are sorted by, then which way.
home-sort = Trier
home-sort-name = Par nom
home-sort-changed = Par date de modification
home-sort-a-z = De A à Z
home-sort-z-a = De Z à A
home-sort-newest = Les plus récents d’abord
home-sort-oldest = Les plus anciens d’abord
home-favourite-add = Ajouter aux favoris
home-favourite-remove = Retirer des favoris

## More than one window (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

home-new-window = Nouvelle fenêtre
home-open-window = Ouvrir dans une nouvelle fenêtre

## A document, or elements of one, dropped on the row of another document or of one of its elements

## The Inbox: the folder that is always there, in which what comes from outside is put as documents
