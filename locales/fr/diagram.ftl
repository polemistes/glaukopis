# A document as a diagram: the elements on a canvas, their branches and associations.

diagram-map = Diagramme
diagram-idea = Nom
diagram-new-here = Nouvel élément ici
diagram-open-as-map = Entrer
diagram-show-all = Afficher tout le diagramme
diagram-tidy = Ranger tout le diagramme
# The keys are shown as keys, where the variables stand.
diagram-hint-empty = { $alt }+{ $enter } ajoute un élément après celui qui est sélectionné · { $alt }+{ $shift }+{ $enter } un sous-élément · double-cliquez pour écrire
diagram-hint-linking = Cliquez sur l’élément à associer, ou allez-y avec les flèches et appuyez sur { $enter } · { $esc } pour renoncer
diagram-link-handle = Glissez vers un autre élément pour les associer

## The view

diagram-view = Affichage
diagram-zoom-out = Réduire
diagram-zoom-in = Agrandir
diagram-actual-size = Taille réelle
# How large the diagram is shown, in hundredths of its size.
diagram-zoom = { $percent } %

## Copying and pasting elements.

diagram-copied = { $count ->
    [one] Un élément copié, avec tout ce qui est dessous
    [many] { $count } éléments copiés, avec tout ce qui est dessous
   *[other] { $count } éléments copiés, avec tout ce qui est dessous
}
diagram-cut = { $count ->
    [one] Un élément est coupé : il ira là où vous le collerez
    [many] { $count } éléments sont coupés : ils iront là où vous les collerez
   *[other] { $count } éléments sont coupés : ils iront là où vous les collerez
}
diagram-paste-here = Coller ici
diagram-nothing-copied = Rien n’est encore copié
diagram-pasted-elsewhere = Ce qui a été copié vient d’un autre document et ne peut pas être collé ici

## Fewer words, stage 2 (agent "chrome"): the words of the menus.

# The tooltips of the mark that folds an element in the diagram.
diagram-unfold-sub = Déplier les sous-éléments
diagram-fold-sub = Replier les sous-éléments

## The diagram as a picture (2026-10-26).

diagram-save-svg = Enregistrer le diagramme en SVG…
diagram-save-image = Enregistrer le diagramme comme image…
diagram-save-svg-title = Enregistrer le diagramme en SVG
diagram-save-image-title = Enregistrer le diagramme comme image
diagram-file-svg = SVG
diagram-file-png = Image PNG
# $name is the name of the file.
diagram-saved = Le diagramme a été enregistré sous le nom « { $name } »
diagram-saved-size = Le diagramme a été enregistré sous le nom « { $name } », { $width } × { $height } pixels
diagram-saved-no-fonts = Les polices n’ont pas pu être mises dans le fichier : il s’affiche dans les polices de qui l’ouvre.
diagram-save-failed = Le diagramme n’a pas pu être enregistré
diagram-too-large-for-image = Le diagramme est trop grand pour une image : enregistrez-le en SVG.
