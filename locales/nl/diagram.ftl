# A document as a diagram: the elements on a canvas, their branches and associations.

diagram-map = Diagram
diagram-idea = Naam
diagram-new-here = Nieuw element hier
diagram-open-as-map = Binnengaan
diagram-show-all = Het hele diagram tonen
diagram-tidy = Het hele diagram opruimen
# The keys are shown as keys, where the variables stand.
diagram-hint-empty = { $alt }+{ $enter } voegt een element toe na het geselecteerde · { $alt }+{ $shift }+{ $enter } een eronder · dubbelklik om te schrijven
diagram-hint-linking = Klik op het element om mee te verbinden, of ga ernaartoe met de pijltjes en druk op { $enter } · { $esc } om het te laten
diagram-link-handle = Sleep naar een ander element om ze te verbinden

## The view

diagram-view = Weergave
diagram-zoom-out = Uitzoomen
diagram-zoom-in = Inzoomen
diagram-actual-size = Ware grootte
# How large the diagram is shown, in hundredths of its size.
diagram-zoom = { $percent }%

## Copying and pasting elements.

diagram-copied = { $count ->
    [one] Eén element gekopieerd, met alles eronder
   *[other] { $count } elementen gekopieerd, met alles eronder
}
diagram-cut = { $count ->
    [one] Eén element is geknipt: het gaat naar waar je het plakt
   *[other] { $count } elementen zijn geknipt: ze gaan naar waar je ze plakt
}
diagram-paste-here = Hier plakken
diagram-nothing-copied = Er is nog niets gekopieerd
diagram-pasted-elsewhere = Wat is gekopieerd, is van een ander document en kan hier niet worden geplakt

## Fewer words, stage 2 (agent "chrome"): the words of the menus.

# The tooltips of the mark that folds an element in the diagram.
diagram-unfold-sub = Subelementen uitvouwen
diagram-fold-sub = Subelementen invouwen

## The diagram as a picture (2026-10-26).

diagram-save-svg = Het diagram opslaan als SVG…
diagram-save-image = Het diagram opslaan als afbeelding…
diagram-save-svg-title = Het diagram opslaan als SVG
diagram-save-image-title = Het diagram opslaan als afbeelding
diagram-file-svg = SVG
diagram-file-png = PNG-afbeelding
# $name is the name of the file.
diagram-saved = Het diagram is opgeslagen als ‘{ $name }’
diagram-saved-size = Het diagram is opgeslagen als ‘{ $name }’, { $width } × { $height } pixels
diagram-saved-no-fonts = De lettertypen konden niet in het bestand worden gezet: het wordt getoond in de lettertypen van wie het opent.
diagram-save-failed = Het diagram kon niet worden opgeslagen
diagram-too-large-for-image = Het diagram is te groot voor een afbeelding: sla het op als SVG.
