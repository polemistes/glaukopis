# A document: its view, the bar over it, what is done to elements, and
# the panels at the side with the references and the pictures.

project-list-unreadable = Les documents n’ont pas pu être lus

## The view of a document

project-open-failed = Le document n’a pas pu être ouvert
# Shown under the words above when nothing more is known of why.
project-open-failed-detail = Le document n’a pas pu être ouvert.
# Said in the place of a document that is not opened because a later version of Glaukopis has written in it, in a form of the texts this version does not know.
project-later = Ce document a été écrit par une version plus récente de Glaukopis. Mettez Glaukopis à jour pour l’ouvrir.
# Said where a document has images or tables with captions as an earlier version wrote them.
project-earlier = Ce document est tel qu’une version antérieure de Glaukopis l’a écrit, et n’a pas été converti : il ne peut donc pas être ouvert. Rien n’y est changé.
# The same on a phone, which converts nothing.
project-earlier-phone = Ce document a été écrit par une version antérieure de Glaukopis. Ouvrez-le d’abord sur un ordinateur.
# Asked at the start, before anything else is shown, where documents made by an earlier version of Glaukopis are on the computer: they are converted to this version, or the program is left with nothing changed. "Convert" and "Quit" are the two buttons of the question.
project-shaping-title = Documents d’une version antérieure
project-shaping-message = { $count ->
    [one] Un document a été créé par une version antérieure de Glaukopis. Il va être converti pour cette version, et il est conservé tel qu’il était parmi ses versions antérieures.
    [many] { $count } documents ont été créés par une version antérieure de Glaukopis. Ils vont être convertis pour cette version, et chacun est conservé tel qu’il était parmi ses versions antérieures.
   *[other] { $count } documents ont été créés par une version antérieure de Glaukopis. Ils vont être convertis pour cette version, et chacun est conservé tel qu’il était parmi ses versions antérieures.
}
project-shaping-convert = Convertir
project-shaping-quit = Quitter
# Said in the otherwise empty window at the start, while the documents are read to see whether any was made by an earlier version.
project-shaping-looking = Examen des documents
# Said in the otherwise empty window while the documents are converted: how many are done, of how many.
project-shaping-converting = Conversion des documents : { $done } sur { $count }
# Said in the otherwise empty window before the documents are converted, where the writer has more computers that are synchronized: what they have sent is fetched first. Beside it stands "Convert without waiting".
project-shaping-waiting = Attente de vos autres ordinateurs, pour que rien de ce qu’ils ont envoyé ne soit laissé de côté
# Said after the converting, over a list of the names of the documents that could not be converted. "Try again" and "Go on" are the two buttons.
project-shaping-failed-title = { $count ->
    [one] Un document n’a pas pu être converti
    [many] { $count } documents n’ont pas pu être convertis
   *[other] { $count } documents n’ont pas pu être convertis
}
project-shaping-failed-message = { $count ->
    [one] Il est gardé tel qu’il était, et un nouvel essai est fait quand il est ouvert.
    [many] Ils sont gardés tels qu’ils étaient, et un nouvel essai est fait pour chacun quand il est ouvert.
   *[other] Ils sont gardés tels qu’ils étaient, et un nouvel essai est fait pour chacun quand il est ouvert.
}
project-shaping-go-on = Continuer
project-fetching = Récupération du document
project-fetching-on-the-way = Il arrive du serveur.
project-not-saved = Non enregistré
# Said where a document that is shown no longer cannot be written to the disk.
project-kept-open = Les dernières modifications de « { $name } » n’ont pas pu être enregistrées. Le document reste ouvert jusqu’à ce qu’elles le soient.
project-redo = Rétablir
project-view-this = Vue de ce document
project-diagram = Diagramme
project-text = Texte
project-one-at-a-time = Une à la fois
project-side-by-side = Vue scindée
# The menu of the Split view button: what the second side shows.
project-beside-this = Cet élément, en diagramme et en texte
project-beside-element = Un autre élément…
project-beside-project = Un autre document…
project-beside-element-title = À côté : choisir un élément
project-beside-show = Afficher à côté
project-beside-title = À côté : choisir un document
project-close-side = Fermer la vue
project-references = Références
project-pictures = Images
project-side-tabs = Ce que montre le volet du document
project-between-maps = Entre les deux côtés
project-between-pictures = Entre les côtés et les images
project-between-references = Entre les côtés et le volet du document

## When the sharing ends from the other side

project-unshared = Le document n’est plus partagé
project-unshared-this = Ce document n’est plus partagé
project-left-out = Vous n’êtes plus parmi les collaborateurs
project-unshared-unfetched = Il n’avait pas été récupéré, il n’y en a donc rien sur cet ordinateur.
project-unshared-not-removed = Le document n’avait pas été récupéré, et n’a pas pu être retiré de la liste des documents
project-unshared-kept = La personne qui le partageait l’a retiré du serveur. Vous gardez le document tel qu’il est maintenant, et pouvez continuer à y travailler de votre côté.
project-left-out-kept = Vous gardez le document tel qu’il est maintenant, et pouvez continuer à y travailler de votre côté. Ce que les autres écrivent après cela ne vous parvient pas.
project-understood = Compris

## Files dropped on the document

project-drop-picture = Déposez une image sur l’élément auquel elle appartient
project-cited-in = { $count ->
    [one] La référence est citée dans « { $name } »
    [many] { $count } références sont citées dans « { $name } »
   *[other] { $count } références sont citées dans « { $name } »
}
# As above, where the element has no name.
project-cited-in-element = { $count ->
    [one] La référence est citée dans « l’élément »
    [many] { $count } références sont citées dans « l’élément »
   *[other] { $count } références sont citées dans « l’élément »
}

## The bar over a document: where one is, and what is done with the element in view

# The name of an element that has none.
project-untitled = Sans titre
project-where = Où vous êtes
# The tooltip of the crumb of the parent of the element in view, in the path over a side.
project-up-hint = Remonter à « { $name } » · Alt+Maj+↑
# Up to the element over the one in view: the arrow before the path over a side, the item in the menu of the element in view, and the small round button by it in the diagram.
project-leave-map = Remonter à « { $name } »
# The owl before the name of the document itself, in the first pane: up to all the documents.
# The sign of a document, read aloud, where it is shared.
project-badge-shared = { $name }, partagé par vous
project-badge-joined = { $name }, rejoint
# Said over the other pane while elements of one document are dragged over it.
project-copy-to-project = Copier dans « { $name } »
project-move-to-project = Déplacer dans « { $name } »
project-document-into = Importer un fichier ici…
# Where an element came from: its sources and what is known of it, from its menu (record 0142).
project-from = D’où il vient…
project-from-title = D’où vient « { $name } »
project-copied-to = Copié dans « { $name } »
project-moved-to = Déplacé dans « { $name } »
project-other-projects = Autres documents
project-send-failed = Impossible d’écrire dans « { $project } ». Rien n’a été changé ici.
project-send-no-element = L’élément n’est plus dans ce document-là.

## What is done to elements, in the diagram and in the text

project-write-text = Écrire son texte
project-associate = Associer à…
project-leave-out = Non imprimé
# Of an element that is in no running text, and is printed where a box on the pages shows it: in its menu, and where it stands.
project-only-in-boxes = Seulement dans des cadres
# Whether the element's name is printed as a heading: as the document says (by the level in Look), or said of the element.
project-printed = Nom comme titre
project-printed-usual = Selon le document
project-printed-yes = Affiché
project-printed-no = Non affiché
# What an element is set as in its document, in place of what it is by where it stands: a level (Part, Chapter) or an other part (Preface).
project-set-as = Définir comme
# Of the top of a project: a part is put in under it.
project-insert-part = Partie
project-set-as-stands = Tel quel
project-set-as-levels = Niveaux
project-set-as-others = Autres parties
project-set-as-more = Plus…
project-set-as-own = Une partie à vous…
project-set-as-own-title = Une partie à vous
project-set-as-own-called = Nom
project-set-as-own-create = Créer
# Whether the name of an element has a number before it, as 2.1: as the document has it (by its type), or said of the element.
project-number = Numéro
project-number-usual = Comme dans le document
project-number-yes = Avec un numéro
project-number-no = Sans numéro
# Copying or moving elements to the document itself, to one of its trees, or to another document.
project-copy-to = Copier dans
project-cut = Couper
project-join = Fusionner
project-joined = { $count ->
    [one] { $count } élément fusionné
    [many] { $count } éléments fusionnés
   *[other] { $count } éléments fusionnés
}
project-cut-not-removed = Ce qui a été coupé a été collé, mais n’a pas pu être retiré du document d’où il venait
project-copy = Copier
# Pasting what was copied under the element the menu is of.
project-paste-under = Coller dessous
project-move-to = Déplacer dans
# Opening a dialog with the tree of the document, to choose where the elements go: first in Copy to and Move to.
project-choose-where = Choisir où…
# The title of the dialog that chooses where elements are copied to: the name of the one copied, or how many.
project-pick-copy-title = { $count ->
    [one] Copier « { $name } » dans
    [many] Copier { $count } éléments dans
   *[other] Copier { $count } éléments dans
}
project-pick-move-title = { $count ->
    [one] Déplacer « { $name } » dans
    [many] Déplacer { $count } éléments dans
   *[other] Déplacer { $count } éléments dans
}
# The buttons of the dialog, saying what will be done with the element chosen.
project-pick-copy = Copier ici
project-pick-move = Déplacer ici
project-pick-find = Trouver un élément par son nom
project-pick-none = Aucun élément ne porte ce nom
# Why an element cannot be chosen, when it is hovered.
project-pick-itself = Un élément ne peut pas aller en lui-même, ni dans ce qui est dessous
project-tidy-branch = Ranger cette branche
project-place-automatically = Placer automatiquement
project-itself-stays = Le document lui-même reste
project-itself-stays-detail = Supprimez le document depuis la liste.
# One element was deleted, with the elements that were under it.
project-deleted = { $under ->
    [0] « { $name } » a été supprimé
    [one] « { $name } » a été supprimé, avec { $under } élément dessous
    [many] « { $name } » a été supprimé, avec { $under } éléments dessous
   *[other] « { $name } » a été supprimé, avec { $under } éléments dessous
}
project-deleted-many = { $count ->
    [one] { $count } élément supprimé
    [many] { $count } éléments supprimés
   *[other] { $count } éléments supprimés
}

project-delete-busy-title = Quelqu’un écrit ici
# $names: those who are at what would be deleted, as a list.
project-delete-busy-message = { $names } { $count ->
    [one] est
    [many] sont
   *[other] sont
} en train de travailler dans ce qui serait supprimé. Ce qui s’y écrit en ce moment serait perdu avec, et ne pourrait pas être ramené.
project-delete-busy-confirm = Supprimer quand même

## An element, open for writing, and as it is shown when the pointer rests on it

project-element = Élément
project-name-placeholder = Nom
project-write-here = Écrivez ici. Tapez @ pour citer.
project-words = { $count ->
    [one] { $count } mot
    [many] { $count } mots
   *[other] { $count } mots
}
project-read-on = Double-cliquez pour lire la suite
project-left-out-of-document = Non imprimé

## The panels at the side: the references and the pictures

# The two choices of the references: those the document cites anywhere in it, or every one of the library.
project-references-cited = Citées
# The two choices of the images: those the texts of the document show, or every one of the library.
project-pictures-used = Utilisées
# The second choice of both lists.
project-all = Toutes
project-nothing-found = Rien trouvé
project-edit-reference = Modifier la référence…
# The label of the plus that opens the menu of adding references: a new one, or from files and text.
project-add-references = Ajouter des références
project-which-references = Quelles références
project-search-references = Rechercher des références
project-library-empty = Pas encore de références
project-library-empty-hint = Ajoutez une référence, ou importez celles que vous avez.
project-no-references = Pas encore de références
project-no-references-hint = Ce que vous citez en écrivant est listé ici. Pour citer, choisissez Citer au-dessus du texte, ou tapez @.
project-cited-in-heading = Citée dans
project-not-cited = Pas citée dans ce document.
project-references-drag = Glissez une référence dans un texte pour l’y citer, ou sur un élément pour la citer à la fin de son texte.
# The count is of the references the document cites that the library lacks.
project-references-foreign = { $count ->
    [one] { $count } référence de ce document n’est pas parmi les vôtres.
    [many] { $count } références de ce document ne sont pas parmi les vôtres.
   *[other] { $count } références de ce document ne sont pas parmi les vôtres.
}
project-open-picture = Ouvrir…
project-put-into-text = La mettre dans le texte
project-add-pictures = Ajouter des images depuis des fichiers
project-which-pictures = Quelles images
project-search-pictures = Rechercher des images
project-a-picture = Une image
project-not-on-computer = Pas sur cet ordinateur
# An image whose file has no Description (files.ftl): its caption, which stands in the text, is another thing.
project-nothing-said = Pas de description
project-no-pictures = Pas encore d’images
project-no-pictures-hint = Les images des textes du document sont listées ici. Chaque image parmi vos fichiers se trouve sous Toutes.
project-pictures-drag = Glissez une image dans un texte pour l’y mettre, ou sur un élément pour la mettre à la fin de son texte.
# The count is of the images that are used and are not among the files of this computer.
project-pictures-absent-project = { $count ->
    [one] { $count } image de ce document n’est pas sur cet ordinateur.
    [many] { $count } images de ce document ne sont pas sur cet ordinateur.
   *[other] { $count } images de ce document ne sont pas sur cet ordinateur.
}

## Shared by the diagram and the text

# A count of elements that stands alone, as a label of what is dragged.
project-elements = { $count ->
    [one] { $count } élément
    [many] { $count } éléments
   *[other] { $count } éléments
}
# One of the others who work on a shared document is at an element.
project-other-here = { $name } est ici
project-link-placeholder = Mots
project-link-label = Mots de l’association
# The menu of an association, in the diagram and in the margin of the text.
project-link-arrow = Flèche
project-link-arrow-none = Aucune
# An arrow that points at the element named.
project-link-arrow-to = Vers « { $name } »
project-link-arrow-both = Dans les deux sens
project-link-colour = Couleur
project-link-colour-none = Aucune

## A copy and its original.
copy-title = La copie et son original
copy-from = Copié de « { $name } »
copy-original-changed = L’original a changé depuis la copie, ou depuis la dernière fois que cela a été vu.
copy-original-same = L’original est tel qu’il était lors de la copie.
copy-original-unknown = On ne sait pas si l’original a changé depuis la copie : la copie a été faite avant que cela ne soit gardé.
copy-original-gone = L’original n’est plus là.
copy-how-shown = Ci-dessous, barré, ce que seul l’original a, et marqué, ce que seule cette copie a.
copy-alike = Leurs noms et leurs textes sont semblables. Ils peuvent différer par ce qui n’est pas des mots : citations, images, marques.
copy-only-original = Seulement dans l’original
copy-only-copy = Seulement dans cette copie
copy-go = Aller à l’original
copy-seen = Garder cette copie telle quelle
copy-take = Prendre le nom et le texte de l’original
copy-changed-mark = L’original a changé depuis la copie
copy-compare = Comparer avec l’original…
copy-copied-from = Copié de « { $name } »
copy-copied-from-changed = Copié de « { $name } », qui a changé depuis

## How far the writing of an element has come, as its writer says.
status = État
status-idea = Idée
status-draft = Brouillon
status-done = Terminé
status-none = Aucun état
# Of an element, where its status is shown: "Draft · 340 words".
status-of = { $status } · { $count ->
    [one] { $count } mot
    [many] { $count } mots
   *[other] { $count } mots
}
status-count-idea = { $count ->
    [one] { $count } idée
    [many] { $count } idées
   *[other] { $count } idées
}
status-count-draft = { $count ->
    [one] { $count } brouillon
    [many] { $count } brouillons
   *[other] { $count } brouillons
}
status-count-done = { $count ->
    [one] { $count } terminé
    [many] { $count } terminés
   *[other] { $count } terminés
}
# The words of the drafts and of what is done, in a document.
status-words-written = { $count ->
    [one] { $count } mot écrit
    [many] { $count } mots écrits
   *[other] { $count } mots écrits
}
status-progress = Avancement

## The path over each side, and the sides (stage 4 of the list, the path and the window as it was left)
# The chevron at the start of a path, which opens the menu of all documents.
# The crumb … in a path too long for its cell, whose menu has the crumbs hidden behind it.
project-path-hidden = Le reste du chemin
project-switch-sides = Intervertir les côtés

## Stage 3 of the sides, the panes and the bars (agent "bars")
project-bar-document = Document
project-badge-offline = le serveur ne peut pas être joint
project-badge-refused = le serveur n’accepte pas les dernières modifications

## Export and print from the bar of a side (record 0091)
# The buttons in the bar of a side that print and export its document, whether the typesetting pane is open or not.
project-bar-print = Imprimer…
project-bar-export = Exporter…
# Beside Print… in More: the document printed as a booklet, the pages two to a sheet, folded and stapled.
project-bar-print-booklet = Imprimer en livret…
# Told at once when a document is printed with the typesetting pane closed, while the pages are set.
project-print-setting = Composition des pages…

## Fewer words, stage 2 (agent "chrome")

project-add-child = Ajouter un sous-élément
project-add-sibling = Ajouter un élément de même niveau
project-delete-promote = Supprimer et remonter les sous-éléments
# An element deleted, and what is under its name kept: the text at the end of what stands before it,
# the sub-elements one level up.
project-delete-keep-text = Supprimer, garder le texte
project-delete-keep-all = Supprimer, garder le texte et les sous-éléments
project-delete-with = Supprimer avec les sous-éléments

## A file shown in a side of the window (2026-10-26).

project-show-file = Afficher le fichier
# Where a work has several files: one item for each, by its name.
project-show-file-named = Afficher « { $name } »
# Over the document pane while the side that has the focus shows a file: the document is that of the other side.
project-document-of-other = Le document de l’autre côté

# One place for files (ADR 0070): what the list of all the images says where there are none.
project-library-no-images = Il n’y a pas d’images parmi vos fichiers
project-library-no-images-hint = Ajoutez des images depuis des fichiers, ou déposez-les sur un texte.

# The tabs opened (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
project-beside-tabs = Les onglets du document
project-beside-surface = Une surface

# An element that is typeset by itself, with pages of its own.
# In the menu of an element; checked on one that is, where choosing it turns it off, and grey at the top, which always is.
project-make-document = Composer à partir d’ici
# In the same menu: what is written in a new box on the pages goes in this element. Checked where it does.
project-new-texts-here = Nouveaux textes ici
# The sign of such an element, in the path, the list and the diagram.
project-the-document = Composé à partir d’ici
