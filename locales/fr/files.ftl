# The files of the library, images among them: in folders of their own,
# each file belonging to no reference, to one or to several. The view stands
# in the library's place.

files-title = Fichiers
files-all = Tous les fichiers
files-file = Fichier
files-unread = Les fichiers n’ont pas pu être lus
files-count = { $count ->
    [one] { $count } fichier
    [many] { $count } fichiers
   *[other] { $count } fichiers
}
files-shown-of = { $shown } sur { $count ->
    [one] { $count } fichier
    [many] { $count } fichiers
   *[other] { $count } fichiers
}
files-selected-of = { $selected ->
    [one] { $selected } sélectionné sur { $count }
    [many] { $selected } sélectionnés sur { $count }
   *[other] { $selected } sélectionnés sur { $count }
}
files-selected = { $count ->
    [one] { $count } fichier sélectionné
    [many] { $count } fichiers sélectionnés
   *[other] { $count } fichiers sélectionnés
}

## The types of files (a type, never a kind: kind is a paragraph's and a run of words').

files-kind = Type de fichier
files-kind-pdf = PDF
files-kind-picture = Image
files-kind-document = Fichier texte
files-kind-font = Police
files-kind-other = Autre fichier

## Taking in.

files-add = Ajouter des fichiers…
files-add-title = Ajouter des fichiers
files-add-folder = Ajouter un dossier…
files-add-folder-title = Ajouter un dossier
files-more = D’autres façons d’ajouter
files-taking-in = { $count ->
    [one] Ajout d’un fichier…
    [many] Ajout de { $count } fichiers et dossiers…
   *[other] Ajout de { $count } fichiers et dossiers…
}
files-taking-in-progress = Ajout de { $done } sur { $count } : { $name }
files-taken-in = { $count ->
    [one] Un fichier ajouté
    [many] { $count } fichiers ajoutés
   *[other] { $count } fichiers ajoutés
}
files-same = { $count } déjà là
files-folders-made = { $count ->
    [one] un dossier créé
    [many] { $count } dossiers créés
   *[other] { $count } dossiers créés
}
files-problems = { $count ->
    [one] un n’a pas pu être lu
    [many] { $count } n’ont pas pu être lus
   *[other] { $count } n’ont pas pu être lus
}
files-taken-none = Rien n’a été ajouté
files-take-in-failed = Les fichiers n’ont pas pu être ajoutés

## Empty, searched and filtered.

files-empty = Pas encore de fichiers
files-empty-text = Ajoutez des fichiers ou un dossier, ou déposez-les ici. Tout type de fichier est gardé, et un dossier garde les dossiers qu’il contient.
files-folder-empty = Rien dans ce dossier
files-folder-empty-text = Déposez des fichiers ici, ou faites-les glisser ici depuis un autre dossier.
files-search = Rechercher dans les fichiers
files-search-in = Rechercher dans { $name }
files-search-clear = Effacer la recherche
files-nothing-found = Rien trouvé
files-nothing-found-text = Aucun fichier n’a ces mots dans son nom, ni dans sa référence.
files-nothing-passes = Aucun fichier ici ne passe les filtres.
files-filters = Filtrer
files-filters-on = { $count ->
    [one] Filtre : { $count } actif
    [many] Filtre : { $count } actifs
   *[other] Filtre : { $count } actifs
}
files-filter-kind = Type
files-filter-all = Tous les types
files-filter-pdf = PDF
files-filter-picture = Images
files-filter-document = Fichiers texte
files-filter-font = Polices
files-filter-other = Autres fichiers
files-filter-unassigned = Sans référence seulement
files-filter-search-all = Rechercher dans tous les dossiers
# A row of a type over the folders, with no file of it.
files-type-empty = Aucun fichier de ce type
files-filter-clear = Effacer les filtres
files-sort = Trier
files-sort-name = Par nom
files-sort-reference = Par référence
files-sort-added = Par date d’ajout
files-sort-size = Par taille
# Which way the files are sorted, in the menu of Sort under what they are sorted by: the words fit what that is.
files-sort-a-z = De A à Z
files-sort-z-a = De Z à A
files-sort-newest = Les plus récents d’abord
files-sort-oldest = Les plus anciens d’abord
files-sort-largest = Les plus grands d’abord
files-sort-smallest = Les plus petits d’abord
files-sort-pdfs-first = Les PDF d’abord
files-sort-others-first = Les autres fichiers d’abord

## The list.

files-no-reference = Sans référence
files-missing = manquant
files-reveal = Afficher dans le gestionnaire de fichiers
files-move = Déplacer…
files-move-to = Déplacer vers
files-move-failed = Le fichier n’a pas pu être déplacé
files-at-top = Premier niveau

## Folders.

files-folders = Dossiers
files-folders-hint = Les dossiers rangent les fichiers : une place pour chaque fichier. Un dossier ajouté garde les dossiers qu’il contient.
files-folder-new = Nouveau dossier
files-folder-new-in = Nouveau dossier dans { $name }
files-folder-new-inside = Nouveau dossier à l’intérieur
files-folder-name = Nom du dossier
files-folder-name-failed = Le dossier n’a pas pu être nommé
files-folder-move-to = Déplacer vers
files-folder-to-top = Tout en haut
files-folder-move-failed = Le dossier n’a pas pu être déplacé
files-folder-expand = Ouvrir
files-folder-collapse = Fermer
files-folder-delete = Supprimer le dossier
files-folder-delete-title = Supprimer le dossier « { $name } » ?
files-folder-delete-empty = Le dossier est vide.
files-folder-delete-subfolders = { $count ->
    [one] Le dossier contient un sous-dossier. Que doit-il en advenir ?
    [many] Le dossier contient { $count } sous-dossiers. Que doit-il en advenir ?
   *[other] Le dossier contient { $count } sous-dossiers. Que doit-il en advenir ?
}
files-folder-move-up = Remonter d’un niveau
files-folder-delete-all-under = Supprimer tous les dossiers qu’il contient
files-folder-delete-files = { $count ->
    [one] Le dossier contient un fichier. Que doit-il en advenir ?
    [many] Le dossier contient { $count } fichiers. Que doit-il en advenir ?
   *[other] Le dossier contient { $count } fichiers. Que doit-il en advenir ?
}
files-folder-delete-files-under = { $count ->
    [one] Le dossier et les dossiers qu’il contient ont un fichier. Que doit-il en advenir ?
    [many] Le dossier et les dossiers qu’il contient ont { $count } fichiers. Que doit-il en advenir ?
   *[other] Le dossier et les dossiers qu’il contient ont { $count } fichiers. Que doit-il en advenir ?
}
# Said after the question above, where files to be deleted belong to references.
files-folder-delete-files-assigned = { $count ->
    [one] L’un d’eux appartient à une référence, qui le perdrait.
    [many] { $count } d’entre eux appartiennent à des références, qui les perdraient.
   *[other] { $count } d’entre eux appartiennent à des références, qui les perdraient.
}
files-folder-files-to-parent = Placer dans le dossier parent
files-folder-files-delete = Supprimer
files-folder-delete-failed = Le dossier n’a pas pu être supprimé

## The pane of a file.

files-name = Nom
files-references = Références
files-unassigned = Sans référence : le fichier n’appartient à aucune référence.
files-assign = Attribuer à une référence…
files-assign-title = Attribuer « { $name } » à une référence
files-assign-failed = Le fichier n’a pas pu être attribué
files-unassign = Retirer de « { $name } »
files-unassign-failed = Le fichier n’a pas pu être retiré de la référence
files-about = Détails du fichier
files-size = Taille du fichier
files-pages = Pages
# $text is one of the three below.
files-pdf-pages = { $count ->
    [one] { $count } page · { $text }
    [many] { $count } pages · { $text }
   *[other] { $count } pages · { $text }
}
files-pdf-has-text = avec texte
files-pdf-no-text = sans texte
# Shown as the pages of a PDF that could not be looked at; the reason is what the reading said.
files-pdf-unread = n’a pas pu être lu : { $reason }
files-pdf-some-text = { $count ->
    [one] une page sans texte
    [many] { $count } pages sans texte
   *[other] { $count } pages sans texte
}
files-added = Ajouté
files-origin = Provenance
files-searchable = Rendre interrogeable…
files-read-into = Importer son texte…
files-read-text = Lire le texte…
# A copy of an image without what the file says of itself: where and when a
# photograph was taken, with what, and by whom.
files-without-details = Copie sans métadonnées
files-without-details-done = Gardée sous le nom { $name }
files-without-details-nothing = Aucune métadonnée à retirer
files-without-details-failed = Les métadonnées n’ont pas pu être retirées
files-bring-in = Importer comme éléments…
files-rename-failed = Le fichier n’a pas pu être renommé

## Removing.

files-remove = Retirer
files-remove-title = Retirer « { $name } » ?
files-remove-message = Le fichier est supprimé.
files-remove-message-assigned = { $count ->
    [one] Le fichier appartient à { $names }, qui le perd. Il est supprimé.
    [many] Le fichier appartient à { $count } références, { $names }, qui le perdent. Il est supprimé.
   *[other] Le fichier appartient à { $count } références, { $names }, qui le perdent. Il est supprimé.
}
files-remove-many-title = Retirer { $count } fichiers ?
files-remove-many-message = Les fichiers sont supprimés.
files-remove-many-assigned = { $count ->
    [one] L’un d’eux appartient à une référence, qui le perd. Ils sont supprimés.
    [many] { $count } d’entre eux appartiennent à des références, qui les perdent. Ils sont supprimés.
   *[other] { $count } d’entre eux appartiennent à des références, qui les perdent. Ils sont supprimés.
}
files-remove-failed = Le fichier n’a pas pu être retiré
# Said in the question where removing the files leaves folders empty; folders empty before are not counted.
files-remove-folders-left = { $count ->
    [one] Un dossier en reste vide.
    [many] { $count } dossiers en restent vides.
   *[other] { $count } dossiers en restent vides.
}
files-remove-with-folders = Retirer, avec les dossiers vides
files-remove-keep-folders = Retirer, garder les dossiers
files-removing = Retrait de { $count } fichiers…
files-removed = { $count ->
    [0] Aucun fichier retiré
    [one] Un fichier retiré
    [many] { $count } fichiers retirés
   *[other] { $count } fichiers retirés
}
files-removed-folders = { $count ->
    [one] un dossier vide avec eux
    [many] { $count } dossiers vides avec eux
   *[other] { $count } dossiers vides avec eux
}
# When references are deleted: their files go too, unless another reference has them.
files-remove-with-files = Supprimer avec les fichiers

## Choosing a reference.

files-choose-reference = Choisir une référence
files-choose-search = Rechercher par auteur, titre ou année
files-choose-references = Références
files-choose-none = Aucune référence n’a ces mots.
files-choose-empty = Vous n’avez pas encore de références.
files-choose-more = … et { $count } de plus : recherchez pour les trouver
files-choose-files = Fichiers
files-choose-files-search = Rechercher par nom, ou par l’œuvre à laquelle un fichier appartient
files-choose-files-none = Aucun fichier ne correspond
files-choose-add = { $count ->
    [0] Ajouter des fichiers
    [one] Ajouter un fichier
    [many] Ajouter { $count } fichiers
   *[other] Ajouter { $count } fichiers
}
files-added-to = { $count ->
    [one] Un fichier ajouté à « { $title } »
    [many] { $count } fichiers ajoutés à « { $title } »
   *[other] { $count } fichiers ajoutés à « { $title } »
}
files-choose-new = Nouvelle référence…
files-choose = Choisir

## Nothing selected.

files-none-selected = Aucun fichier sélectionné
files-none-selected-text = Sélectionnez un fichier pour voir ses détails.
# $name is the folder in view, or “All files”.
files-tally = { $name } : { $count ->
    [one] { $count } fichier
    [many] { $count } fichiers
   *[other] { $count } fichiers
}, { $unassigned } sans référence

## The going-through: files given to their references.

files-go-through-head = Attribuer les fichiers à des références…
files-go-through-chosen = { $count ->
    [one] Le passer en revue…
    [many] Passer ces { $count } en revue…
   *[other] Passer ces { $count } en revue…
}
files-go-through-nothing = Tous les fichiers ici appartiennent à une référence
files-folder-go-through = Passer en revue les fichiers sans référence…
# The bar at the head of the files, while files of the folder in view belong to no reference.
files-unassigned-here = { $count ->
    [one] Un fichier ici n’appartient à aucune référence.
    [many] { $count } fichiers ici n’appartiennent à aucune référence.
   *[other] { $count } fichiers ici n’appartiennent à aucune référence.
}
files-unassigned-go = Les passer en revue…
files-unassigned-hide = Cacher
files-going-title = Attribuer les fichiers à des références
files-going-subtitle = { $count ->
    [one] Un fichier
    [many] { $count } fichiers
   *[other] { $count } fichiers
}
files-going-finding = { $count ->
    [one] Recherche de ce qu’est le fichier…
    [many] Recherche de ce que sont les { $count } fichiers…
   *[other] Recherche de ce que sont les { $count } fichiers…
}
files-going-progress = { $done } sur { $count } : { $name }
files-going-finding-hint = Dans chaque fichier sont cherchés un identifiant et un titre, son nom est lu, et sa première page est comparée à vos références. Ce qui est trouvé est gardé tant que l’application reste ouverte.
files-going-stop = Arrêter
files-going-failed = Ce que sont les fichiers n’a pas pu être découvert
files-going-all-certain = { $count ->
    [one] Celui trouvé avec certitude :
    [many] Les { $count } trouvés avec certitude :
   *[other] Les { $count } trouvés avec certitude :
}
files-going-all-probable = { $count ->
    [one] Celui jugé probable :
    [many] Les { $count } jugés probables :
   *[other] Les { $count } jugés probables :
}
files-going-all-new = { $count ->
    [one] Celui qui est nouveau, venu des services en ligne :
    [many] Les { $count } nouveaux, venus des services en ligne :
   *[other] Les { $count } nouveaux, venus des services en ligne :
}
files-going-all-nothing = { $count ->
    [one] Celui pour lequel rien n’a été trouvé :
    [many] Les { $count } pour lesquels rien n’a été trouvé :
   *[other] Les { $count } pour lesquels rien n’a été trouvé :
}
files-going-this-new = Nouvelle référence
files-going-show-all = Afficher les { $count }
files-going-what = Référence pour { $name }
files-going-this = Celle-ci
files-going-other = Une autre…
files-going-new = Nouvelle référence…
files-going-later = Plus tard
files-going-certain = certain
files-going-probable = probable
files-going-which = Référence proposée
# $origin is where the description comes from: a service, or the file.
files-going-lookup = Une nouvelle référence · d’après { $origin }
files-going-nothing = Rien trouvé
files-going-chosen = Choisie
files-going-made-here = Créée ici
files-going-none = Aucun des fichiers n’a pu être passé en revue.
# The files the going-through did not reach, as when it was stopped: they keep no reference, and the bar offers them again.
files-going-not-reached = { $count ->
    [one] Un fichier n’a pas été examiné. Il reste tel quel, pour une autre fois.
    [many] { $count } fichiers n’ont pas été examinés. Ils restent tels quels, pour une autre fois.
   *[other] { $count } fichiers n’ont pas été examinés. Ils restent tels quels, pour une autre fois.
}
files-going-counts = { $assign } à attribuer, { $later } plus tard
files-going-done = { $count ->
    [0] Rien à donner
    [one] Donner un fichier à sa référence
    [many] Donner { $count } fichiers à leurs références
   *[other] Donner { $count } fichiers à leurs références
}
files-going-applying = Attribution des fichiers à leurs références…
files-going-source = Les fichiers
files-going-assigned = { $count ->
    [0] Aucun fichier attribué
    [one] Un fichier attribué
    [many] { $count } fichiers attribués
   *[other] { $count } fichiers attribués
}
files-going-made = { $count ->
    [one] une nouvelle référence
    [many] { $count } nouvelles références
   *[other] { $count } nouvelles références
}
files-going-later-count = { $count ->
    [one] { $count } laissé pour plus tard
    [many] { $count } laissés pour plus tard
   *[other] { $count } laissés pour plus tard
}
files-going-undo = Annuler
files-going-undone = { $count ->
    [0] Aucun fichier repris
    [one] Un fichier repris
    [many] { $count } fichiers repris
   *[other] { $count } fichiers repris
}
files-going-undone-made = { $count ->
    [one] une nouvelle référence retirée
    [many] { $count } nouvelles références retirées
   *[other] { $count } nouvelles références retirées
}
# In the menu of the head of the files, while the last going-through can be undone.
files-undo-last = { $count ->
    [one] Annuler : un fichier donné à sa référence
    [many] Annuler : { $count } fichiers donnés à leurs références
   *[other] Annuler : { $count } fichiers donnés à leurs références
}

## Exporting.

files-export-folder-title = Choisir le dossier où exporter
files-export-title = { $count ->
    [one] Exporter un fichier
    [many] Exporter { $count } fichiers
   *[other] Exporter { $count } fichiers
}
files-export-all-what = Chaque fichier est écrit dans le dossier que vous choisirez ensuite, sous le nom de sa référence, Auteur Année - Titre, ou sous le sien quand il n’en a pas ; vos dossiers y deviennent des dossiers.
files-export-folder-what = Les fichiers du dossier sont écrits dans celui que vous choisirez ensuite, sous les noms de leurs références, ou sous le leur quand ils n’en ont pas ; les dossiers qu’il contient y deviennent des dossiers.
files-export-files-what = { $count ->
    [one] Le fichier est écrit dans le dossier que vous choisirez ensuite, sous le nom de sa référence, ou sous le sien quand il n’en a pas.
    [many] Les fichiers sont écrits dans le dossier que vous choisirez ensuite, sous les noms de leurs références, ou sous le leur quand ils n’en ont pas.
   *[other] Les fichiers sont écrits dans le dossier que vous choisirez ensuite, sous les noms de leurs références, ou sous le leur quand ils n’en ont pas.
}
files-export-bib = Avec un references.bib
files-export-bib-hint = Les œuvres auxquelles appartiennent les fichiers, chacune nommant ses fichiers là où ils sont écrits, pour que Zotero ou JabRef lise le dossier en entier.
files-export-go = Choisir le dossier…
files-exporting = { $count ->
    [one] Exportation d’un fichier…
    [many] Exportation de { $count } fichiers…
   *[other] Exportation de { $count } fichiers…
}
files-exporting-progress = Exportation de { $done } sur { $count } : { $name }
files-exported = { $count ->
    [0] Aucun fichier exporté
    [one] Un fichier exporté
    [many] { $count } fichiers exportés
   *[other] { $count } fichiers exportés
}
files-exported-folders = { $count ->
    [one] un dossier
    [many] { $count } dossiers
   *[other] { $count } dossiers
}
files-exported-bib = avec un references.bib
files-exported-stopped = arrêté alors qu’il en restait { $count }
files-exported-show = Afficher
files-export-failed = Les fichiers n’ont pas pu être exportés
files-reveal-failed = Le dossier n’a pas pu être affiché
files-export = Exporter…
files-export-chosen = Exporter ces { $count }…
files-export-all = Exporter tous les fichiers…

## A file shown in a side of the window (2026-10-26).

files-show = Ajouter aux onglets d’un document…
files-open-elsewhere = Ouvrir dans un autre logiciel

## The pane of a file in order (record 0161).

# Shows a PDF or an image on the side of the details.
files-view-file = Afficher
files-rename = Renommer
# The tooltip of the file's name at the head of its pane.
files-rename-hint = Appuyez deux fois, ou sur F2, pour renommer
# Where a program was chosen for files of the type: "Open in GIMP".
files-open-in = Ouvrir dans { $program }
files-open-with = Ouvrir avec…
# The title of the window in which the program is chosen as a file.
files-open-with-title = Ouvrir « { $name } » avec
# What the window offers to choose, on macOS.
files-open-with-programs = Applications
# Where a program was chosen for the type: another, or the one the system has.
files-open-with-other = Un autre programme…
files-open-with-system = Programme par défaut du système

# One place for files: images are files of the library (ADR 0070).
files-add-images = Ajouter des images…
# After images were taken in to stand in texts; $name is the first of them.
files-images-taken-in = { $count ->
    [one] « { $name } » est parmi les fichiers
    [many] { $count } images sont parmi les fichiers
   *[other] { $count } images sont parmi les fichiers
}

# One place for files, the view (ADR 0070).
files-view = Affichage
files-as-list = Liste
files-as-grid = Vignettes
files-size-small = Petites
files-size-medium = Moyennes
files-size-large = Grandes
files-include-subfolders = Inclure les sous-dossiers
files-sort-kind = Par type
# Where a file is used, where it belongs to no reference: as an image in a text.
files-column-used = Utilisé dans
files-used-figure = Une image dans { $project }
files-used-figures = Une image dans { $count } documents
files-used-font = Une police dans { $project }
files-used-fonts = Une police dans { $count } documents
# The profile of a printing press, a file a printer sent, carried by documents that are exported for that press.
files-used-profile = Un profil de presse dans { $project }
files-used-profiles = Un profil de presse dans { $count } documents
files-used-nowhere = Pas encore utilisé
files-pixels-label = Résolution
files-pixels = { $width } × { $height }
# Of an image, for those who cannot see it.
files-alt = Description
files-preview-none = Pas d’aperçu pour ce type de fichier
# Before the name of the file a copy was made from, to stand in a text, by editing or to be smaller; the name is a link.
files-made-from = Fait à partir de
# Said when a file that is an image in documents is to be removed.
files-remove-used = { $count ->
    [one] C’est une image dans un document, où rien ne s’affichera à sa place.
    [many] C’est une image dans { $count } documents, où rien ne s’affichera à sa place.
   *[other] C’est une image dans { $count } documents, où rien ne s’affichera à sa place.
}
# Said when a font that documents are set in is to be removed.
files-remove-used-font = { $count ->
    [one] Un document est composé avec elle, et aura un autre aspect là où la police n’est pas installée.
    [many] { $count } documents sont composés avec elle, et auront un autre aspect là où la police n’est pas installée.
   *[other] { $count } documents sont composés avec elle, et auront un autre aspect là où la police n’est pas installée.
}
# Said when the profile of a press is to be removed, which documents are exported for.
files-remove-used-profile = { $count ->
    [one] C’est le profil de la presse pour laquelle un document est exporté, ce qui ne peut pas se faire sans lui.
    [many] C’est le profil de la presse pour laquelle { $count } documents sont exportés, ce qui ne peut pas se faire sans lui.
   *[other] C’est le profil de la presse pour laquelle { $count } documents sont exportés, ce qui ne peut pas se faire sans lui.
}

# The same three, said where several files are to be removed.
files-remove-many-used = { $count ->
    [one] Parmi eux se trouvent des images d’un document, où rien ne s’affichera à leur place.
    [many] Parmi eux se trouvent des images de { $count } documents, où rien ne s’affichera à leur place.
   *[other] Parmi eux se trouvent des images de { $count } documents, où rien ne s’affichera à leur place.
}
files-remove-many-used-font = { $count ->
    [one] Un document est composé avec une police qui en fait partie, et aura un autre aspect là où la police n’est pas installée.
    [many] { $count } documents sont composés avec des polices qui en font partie, et auront un autre aspect là où les polices ne sont pas installées.
   *[other] { $count } documents sont composés avec des polices qui en font partie, et auront un autre aspect là où les polices ne sont pas installées.
}
files-remove-many-used-profile = { $count ->
    [one] Parmi eux se trouve le profil de la presse pour laquelle un document est exporté, ce qui ne peut pas se faire sans lui.
    [many] Parmi eux se trouvent des profils de presses pour lesquelles { $count } documents sont exportés, ce qui ne peut pas se faire sans eux.
   *[other] Parmi eux se trouvent des profils de presses pour lesquelles { $count } documents sont exportés, ce qui ne peut pas se faire sans eux.
}

# A simple image editor (docs/plans/a-simple-image-editor.md): the copies made from a file, as links.
files-copies = Copies faites à partir de ce fichier

# Files by their references, named on request, and a menu of documents for the tabs.
files-tabs-no-project = Aucun document où l’ajouter
files-added-to-tabs = Ajouté aux onglets de « { $project } »
files-already-in-tabs = Déjà dans les onglets de « { $project } »
files-show-tabs = Afficher
files-name-by-reference = Nommer d’après la référence
files-name-by-references = Nommer d’après leurs références
files-named = { $count ->
    [one] Un fichier nommé d’après sa référence
    [many] { $count } fichiers nommés d’après leurs références
   *[other] { $count } fichiers nommés d’après leurs références
}
files-named-kept = { $count ->
    [one] Un fichier sans référence a gardé son nom
    [many] { $count } fichiers sans référence ont gardé leur nom
   *[other] { $count } fichiers sans référence ont gardé leur nom
}
files-named-none = Les fichiers portaient déjà le nom de leur référence

## A file of the store taken out of Glaukopis from wherever it is seen (2026-11-26).

# On the clipboard as a file, which a file manager or another program pastes; a picture as a picture too.
files-copy = Copier
files-copy-chosen = Copier ces { $count }
# Of image snippets selected, their pictures.
files-copy-images = { $count ->
    [one] Copier l’image
    [many] Copier les { $count } images
   *[other] Copier les { $count } images
}
files-copied = { $count ->
    [one] Copié
    [many] { $count } fichiers copiés
   *[other] { $count } fichiers copiés
}
files-copy-failed = Le fichier n’a pas pu être copié

## A PDF made smaller by its images (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 2).

# In the menu of a PDF; a dialog follows.
files-make-smaller = Réduire la taille…
files-smaller-title = Réduire la taille de « { $name } »
# Under the title of the dialog.
files-smaller-beside = Un nouveau fichier est créé à côté.
files-smaller-resolution = Résolution (ppp)
# Of the resolution and of the colour: the images as they are.
files-smaller-as-it-is = Inchangée
# How good the JPEG of each image is made.
files-smaller-quality = Qualité
files-smaller-high = Haute
files-smaller-medium = Moyenne
files-smaller-low = Basse
files-smaller-colour = Couleur
files-smaller-grey = Gris
files-smaller-black-white = Noir et blanc
# What it will come to, found on a few of its images: the size now, and the size after.
files-smaller-about = Environ { $before } → { $after }
files-smaller-trying = Essai…
files-smaller-no-images = Il n’a pas d’images.
files-smaller-none = Rien ne deviendrait plus petit.
files-smaller-go = Réduire la taille
# In the line at the foot of the window, while it is made.
files-smaller-working = Réduction de la taille de « { $name } »…
files-smaller-progress = Réduction de la taille de « { $name } », image { $done } sur { $count }
# The message when it is made: the size before, and the size after.
files-smaller-made = Taille réduite : { $before } → { $after }
files-smaller-left = { $count ->
    [one] Une image a été laissée telle quelle
    [many] { $count } images ont été laissées telles quelles
   *[other] { $count } images ont été laissées telles quelles
}
files-smaller-nothing = Rien dans « { $name } » n’a pu être réduit
files-smaller-failed = La taille de « { $name } » n’a pas pu être réduite

## The reference of one file, and the services searched by title (record 0156).

files-find = Trouver sa référence…
files-find-title = La référence de « { $name } »
files-find-finding = Recherche de la référence…
files-find-read = Lu dans le fichier
files-find-read-title = Titre
files-find-read-people = Personnes
files-find-read-year = Année
files-find-read-number = Numéro
files-find-read-nothing = Rien n’a pu y être lu.
files-find-proposals = Propositions
files-find-words = Chercher
files-find-search = Rechercher
files-find-stop = Arrêter
files-find-this = Celle-ci
files-find-other = Une autre référence…
files-find-new = Nouvelle référence
files-find-given = Attribué à { $reference }
files-find-failed = La référence n’a pas pu être trouvée
files-find-give-failed = Le fichier n’a pas pu être attribué à la référence
files-proposed-searched = Une nouvelle référence · de { $source }, par son titre
files-proposed-words = Une nouvelle référence · de { $source }, par les mots cherchés
files-proposed-sent = Cherché : { $words }
files-going-search-titles = Chercher par le titre là où aucun numéro n’est trouvé
files-going-searching = Recherche par le titre…

## A copy of a PDF without what is chosen (record 0157; stage 2 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# In the menu of a PDF, beside Make smaller… (Unclutter file, record 0169); a window follows that lists what the file holds besides its pages.
files-unclutter = Nettoyer le fichier…
# The same, for several PDFs at once.
files-unclutter-many = Nettoyer les fichiers…
files-without-title = Une copie de « { $name } » sans…
# Under the title of the window.
files-without-beside = Un nouveau fichier est créé à côté.
files-without-reading = Lecture…
files-without-nothing = Il ne contient rien qui puisse être retiré.
# The kinds of things a PDF holds besides its pages, each with a box.
files-without-kind-comments = Commentaires et annotations
files-without-kind-repeated = Images répétées
files-without-kind-links = Liens
files-without-kind-bookmarks = Signets
files-without-kind-attached = Fichiers joints
files-without-kind-forms = Formulaires
files-without-kind-scripts = Scripts
files-without-kind-thumbnails = Vignettes
files-without-kind-about = Métadonnées
files-without-kind-programs = Données d’applications
files-without-kind-unseen = Couche de texte cachée
# How many of each kind there are.
files-without-count-comments = { $count ->
    [one] { $count } commentaire
    [many] { $count } commentaires
   *[other] { $count } commentaires
}
files-without-count-links = { $count ->
    [one] { $count } lien
    [many] { $count } liens
   *[other] { $count } liens
}
files-without-count-bookmarks = { $count ->
    [one] { $count } signet
    [many] { $count } signets
   *[other] { $count } signets
}
files-without-count-attached = { $count ->
    [one] { $count } fichier
    [many] { $count } fichiers
   *[other] { $count } fichiers
}
files-without-count-forms = { $count ->
    [one] { $count } champ
    [many] { $count } champs
   *[other] { $count } champs
}
files-without-count-scripts = { $count ->
    [one] { $count } script
    [many] { $count } scripts
   *[other] { $count } scripts
}
files-without-count-thumbnails = { $count ->
    [one] sur { $count } page
    [many] sur { $count } pages
   *[other] sur { $count } pages
}
files-without-count-programs = { $count ->
    [one] à { $count } endroit
    [many] à { $count } endroits
   *[other] à { $count } endroits
}
files-without-count-unseen = { $count ->
    [one] sur { $count } page
    [many] sur { $count } pages
   *[other] sur { $count } pages
}
# Of a picture repeated: on how many pages it is drawn.
files-without-on-pages = { $count ->
    [one] sur { $count } page
    [many] sur { $count } pages
   *[other] sur { $count } pages
}
# What stands for a picture repeated: its size in pixels.
files-without-picture-alt = Une image de { $width } × { $height }
files-without-signed = Le PDF est signé ; la copie ne l’est pas.
files-without-filled = Ce qui a été rempli est retiré avec les formulaires.
# What the copy comes to: the size now, and the size after.
files-without-comes-to = Environ { $before } → { $after }
files-without-go = Faire la copie
# In the line at the foot of the window, while it is made.
files-without-working = Création d’une copie de « { $name } »…
files-without-progress = Création d’une copie de « { $name } », page { $done } sur { $count }
# The message when it is made: the size before, and the size after.
files-without-made = Copie créée : { $before } → { $after }
files-without-failed = Aucune copie de « { $name } » n’a pu être faite

## Many PDFs made smaller or copied together (record 0158; stage 4 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# Under the title of both windows for many.
files-many-beside = Chaque nouveau fichier est créé à côté de son PDF. Aucun n’est retiré.
files-many-stop = Arrêter
# Said where the estimates or the reading were stopped before the end.
files-many-stopped = Arrêté après { $done } sur { $count }
# A fold of the list: the files that could not be read.
files-many-failed = { $count ->
    [one] { $count } fichier n’a pas pu être lu
    [many] { $count } fichiers n’ont pas pu être lus
   *[other] { $count } fichiers n’ont pas pu être lus
}
# After Undo: the files made of many removed again.
files-many-undone = { $count ->
    [one] Le fichier créé a été retiré
    [many] Les { $count } fichiers créés ont été retirés
   *[other] Les { $count } fichiers créés ont été retirés
}
files-many-undo-failed = Les fichiers créés n’ont pas pu être retirés
files-smaller-many-title = Réduire la taille de { $count } PDF
# While what each comes to is found, one file after another.
files-smaller-many-trying = Essai { $done } sur { $count } : { $name }
# What one file comes to: its size now, and about what it will be.
files-smaller-many-row = { $before } → environ { $after }
files-smaller-many-no-images = Aucune image
files-smaller-many-not-tried = Pas essayé
# A fold of the list: the files that would be less than a tenth smaller.
files-smaller-many-little = { $count ->
    [one] { $count } fichier avec peu à gagner
    [many] { $count } fichiers avec peu à gagner
   *[other] { $count } fichiers avec peu à gagner
}
# Under the list: the files ticked, what they are together, and about what they come to.
files-smaller-many-sum = { $count ->
    [one] { $count } fichier, { $before } → environ { $after }
    [many] { $count } fichiers, { $before } → environ { $after }
   *[other] { $count } fichiers, { $before } → environ { $after }
}
files-smaller-many-go = Réduire la taille ({ $count })
files-smaller-many-unread = Ce que deviendraient les fichiers n’a pas pu être trouvé
# In the line at the foot of the window, while they are made.
files-smaller-many-working = Réduction de la taille de { $count } PDF…
files-smaller-many-progress = Réduction de la taille, { $done } sur { $count } : { $name }
# The message when they are made: how many, and their sizes together before and after.
files-smaller-many-made = { $count ->
    [one] { $count } fichier réduit : { $before } → { $after }
    [many] { $count } fichiers réduits : { $before } → { $after }
   *[other] { $count } fichiers réduits : { $before } → { $after }
}
files-smaller-many-left = { $count ->
    [one] { $count } n’est pas devenu plus petit et n’a pas de nouveau fichier
    [many] { $count } ne sont pas devenus plus petits et n’ont pas de nouveau fichier
   *[other] { $count } ne sont pas devenus plus petits et n’ont pas de nouveau fichier
}
files-smaller-many-not-made = { $count ->
    [one] { $count } n’a pas pu être réduit
    [many] { $count } n’ont pas pu être réduits
   *[other] { $count } n’ont pas pu être réduits
}
files-smaller-many-nothing = Rien n’a pu être réduit
files-smaller-many-failed = La taille des fichiers n’a pas pu être réduite
files-without-many-title = Copies de { $count } PDF sans…
# While what each file holds is read, one file after another.
files-without-many-reading = Lecture { $done } sur { $count } : { $name }
# After how many of a kind there are, over many files: in how many files.
files-without-in-files = { $count ->
    [one] dans { $count } fichier
    [many] dans { $count } fichiers
   *[other] dans { $count } fichiers
}
# Under the pictures repeated, where more files have them than are shown.
files-without-many-more = { $count ->
    [one] { $count } fichier de plus
    [many] { $count } fichiers de plus
   *[other] { $count } fichiers de plus
}
files-without-many-signed = { $count ->
    [one] { $count } fichier est signé ; sa copie ne l’est pas.
    [many] { $count } fichiers sont signés ; leurs copies ne le sont pas.
   *[other] { $count } fichiers sont signés ; leurs copies ne le sont pas.
}
files-without-many-filled = { $count ->
    [one] Ce qui a été rempli disparaît avec le formulaire, dans { $count } fichier.
    [many] Ce qui a été rempli disparaît avec le formulaire, dans { $count } fichiers.
   *[other] Ce qui a été rempli disparaît avec le formulaire, dans { $count } fichiers.
}
# What the copies come to: how many files hold something chosen, their sizes now, and about what they will be.
files-without-many-comes-to = { $count ->
    [one] { $count } fichier, { $before } → environ { $after }
    [many] { $count } fichiers, { $before } → environ { $after }
   *[other] { $count } fichiers, { $before } → environ { $after }
}
files-without-many-go = Faire les copies ({ $count })
files-without-many-unread = Ce que contiennent les fichiers n’a pas pu être lu
# In the line at the foot of the window, while they are made.
files-without-many-working = Création de { $count } copies…
files-without-many-progress = Création d’une copie, { $done } sur { $count } : { $name }
# The message when they are made: how many, and their sizes together before and after.
files-without-many-made = { $count ->
    [one] { $count } copie créée : { $before } → { $after }
    [many] { $count } copies créées : { $before } → { $after }
   *[other] { $count } copies créées : { $before } → { $after }
}
files-without-many-not-made = { $count ->
    [one] { $count } copie n’a pas pu être faite
    [many] { $count } copies n’ont pas pu être faites
   *[other] { $count } copies n’ont pas pu être faites
}
files-without-many-nothing = Aucune copie n’a pu être faite
files-without-many-failed = Les copies n’ont pas pu être faites

# The columns of the list of files (record 0168): the headings, the menu that chooses them, and the sort by folder.
files-column-folder = Dossier
files-column-name = Nom du fichier
files-column-size = Taille
files-column-reference = Référence
files-column-added = Date d’ajout
files-column-kind = Type
files-columns = Colonnes
files-sort-folder = Par dossier

# Unclutter file (record 0169): a kind unfolded lists what it holds, thing by thing, and a thing on a page shows the page.
files-thing-show = Afficher le contenu
files-thing-hide = Masquer le contenu
files-thing-show-page = Montrer sur la page
files-thing-page = Page { $page }
files-thing-more = { $count ->
    [one] et { $count } autre
    [many] et { $count } autres
   *[other] et { $count } autres
}
files-thing-none = Rien n’a pu en être lu.
files-thing-untitled = Sans nom
files-thing-empty = Vide
# The kinds of comments and markings.
files-thing-note = Note
files-thing-highlight = Surlignage
files-thing-underline = Souligné
files-thing-struckOut = Barré
files-thing-text = Texte sur la page
files-thing-line = Ligne
files-thing-shape = Forme
files-thing-drawing = Dessin
files-thing-stamp = Tampon
files-thing-marking = Annotation
# Where a link leads.
files-thing-to-page = Vers la page { $page }
files-thing-to-named = Vers « { $name } » dans le fichier
files-thing-to-file = Vers le fichier { $name }
files-thing-to-nowhere = Destination inconnue
# Where a script runs.
files-thing-runs-opening = À l’ouverture du fichier
files-thing-runs-name = Sous le nom « { $name } »
files-thing-runs-field = Au champ « { $name } »
files-thing-runs-page = À l’ouverture ou à la fermeture de la page { $page }
files-thing-runs-marking = À une annotation de la page { $page }
files-thing-runs-document = À la fermeture, à l’enregistrement ou à l’impression du fichier
files-thing-runs-other = Ailleurs dans le fichier
