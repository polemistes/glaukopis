# A document as a diagram: the elements on a canvas, their branches and associations.

diagram-map = Diagramă
diagram-idea = Nume
diagram-new-here = Element nou aici
diagram-open-as-map = Intră
diagram-show-all = Arată toată diagrama
diagram-tidy = Ordonează toată diagrama
# The keys are shown as keys, where the variables stand.
diagram-hint-empty = { $alt }+{ $enter } adaugă un element după cel selectat · { $alt }+{ $shift }+{ $enter } unul sub el · dublu clic ca să scrieți
diagram-hint-linking = Faceți clic pe elementul cu care să-l asociați, sau mergeți la el cu săgețile și apăsați { $enter } · { $esc } ca să renunțați
diagram-link-handle = Trageți spre alt element ca să le asociați

## The view

diagram-view = Vedere
diagram-zoom-out = Micșorează
diagram-zoom-in = Mărește
diagram-actual-size = Mărimea reală
# How large the diagram is shown, in hundredths of its size.
diagram-zoom = { $percent } %

## Copying and pasting elements.

diagram-copied = { $count ->
    [one] Un element copiat, cu tot ce este sub el
    [few] { $count } elemente copiate, cu tot ce este sub ele
   *[other] { $count } de elemente copiate, cu tot ce este sub ele
}
diagram-cut = { $count ->
    [one] Un element este decupat: se mută acolo unde îl lipiți
    [few] { $count } elemente sunt decupate: se mută acolo unde le lipiți
   *[other] { $count } de elemente sunt decupate: se mută acolo unde le lipiți
}
diagram-paste-here = Lipește aici
diagram-nothing-copied = Nu este nimic copiat încă
diagram-pasted-elsewhere = Ce s-a copiat este din alt document și nu se poate lipi aici

## Fewer words, stage 2 (agent "chrome"): the words of the menus.

# The tooltips of the mark that folds an element in the diagram.
diagram-unfold-sub = Desfă subelementele
diagram-fold-sub = Strânge subelementele

## The diagram as a picture (2026-10-26).

diagram-save-svg = Salvează diagrama ca SVG…
diagram-save-image = Salvează diagrama ca imagine…
diagram-save-svg-title = Salvează diagrama ca SVG
diagram-save-image-title = Salvează diagrama ca imagine
diagram-file-svg = SVG
diagram-file-png = Imagine PNG
# $name is the name of the file.
diagram-saved = Diagrama a fost salvată ca „{ $name }”
diagram-saved-size = Diagrama a fost salvată ca „{ $name }”, { $width } × { $height } pixeli
diagram-saved-no-fonts = Fonturile nu s-au putut pune în fișier: se vede cu fonturile celui care îl deschide.
diagram-save-failed = Diagrama nu s-a putut salva
diagram-too-large-for-image = Diagrama este prea mare pentru o imagine: salvați-o ca SVG.
