# A document as a diagram: the elements on a canvas, their branches and associations.

diagram-map = Diagram
diagram-idea = Navn
diagram-new-here = Nytt element her
diagram-open-as-map = Gå inn
diagram-show-all = Vis hele diagrammet
diagram-tidy = Rydd i hele diagrammet
# The keys are shown as keys, where the variables stand.
diagram-hint-empty = { $alt }+{ $enter } legger til et element etter det som er valgt · { $alt }+{ $shift }+{ $enter } ett under det · dobbeltklikk for å skrive
diagram-hint-linking = Klikk på elementet du vil knytte til, eller gå til det med pilene og trykk { $enter } · { $esc } for å avbryte
diagram-link-handle = Dra til et annet element for å knytte dem sammen

## The view

diagram-view = Visning
diagram-zoom-out = Zoom ut
diagram-zoom-in = Zoom inn
diagram-actual-size = Faktisk størrelse
# How large the diagram is shown, in hundredths of its size.
diagram-zoom = { $percent }{" "}%

## Copying and pasting elements.

diagram-copied = { $count ->
    [one] Ett element kopiert, med alt under det
   *[other] { $count } elementer kopiert, med alt under dem
}
diagram-cut = { $count ->
    [one] Ett element er klippet ut: det flyttes dit du limer det inn
   *[other] { $count } elementer er klippet ut: de flyttes dit du limer dem inn
}
diagram-paste-here = Lim inn her
diagram-nothing-copied = Ingenting er kopiert ennå
diagram-pasted-elsewhere = Det som ble kopiert, er fra et annet dokument og kan ikke limes inn her

## Fewer words, stage 2 (agent "chrome"): the words of the menus.

# The tooltips of the mark that folds an element in the diagram.
diagram-unfold-sub = Brett ut underelementene
diagram-fold-sub = Brett sammen underelementene

## The diagram as a picture (2026-10-26).

diagram-save-svg = Lagre diagrammet som SVG …
diagram-save-image = Lagre diagrammet som bilde …
diagram-save-svg-title = Lagre diagrammet som SVG
diagram-save-image-title = Lagre diagrammet som bilde
diagram-file-svg = SVG
diagram-file-png = PNG-bilde
# $name is the name of the file.
diagram-saved = Diagrammet ble lagret som «{ $name }»
diagram-saved-size = Diagrammet ble lagret som «{ $name }», { $width } × { $height } piksler
diagram-saved-no-fonts = Skriftene kunne ikke legges i filen: den vises i skriftene til den som åpner den.
diagram-save-failed = Diagrammet kunne ikke lagres
diagram-too-large-for-image = Diagrammet er for stort til et bilde: lagre det som SVG.
