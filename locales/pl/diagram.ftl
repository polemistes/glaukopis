# A document as a diagram: the elements on a canvas, their branches and associations.

diagram-map = Diagram
diagram-idea = Nazwa
diagram-new-here = Nowy element tutaj
diagram-open-as-map = Wejdź
diagram-show-all = Pokaż cały diagram
diagram-tidy = Uporządkuj cały diagram
# The keys are shown as keys, where the variables stand.
diagram-hint-empty = { $alt }+{ $enter } dodaje element po zaznaczonym · { $alt }+{ $shift }+{ $enter } element pod nim · dwuklik, by pisać
diagram-hint-linking = Kliknij element, z którym chcesz powiązać, albo przejdź do niego strzałkami i naciśnij { $enter } · { $esc }, by zrezygnować
diagram-link-handle = Przeciągnij do innego elementu, by je powiązać

## The view

diagram-view = Widok
diagram-zoom-out = Pomniejsz
diagram-zoom-in = Powiększ
diagram-actual-size = Rzeczywisty rozmiar
# How large the diagram is shown, in hundredths of its size.
diagram-zoom = { $percent }%

## Copying and pasting elements.

diagram-copied = { $count ->
    [one] Skopiowano jeden element ze wszystkim, co pod nim
    [few] Skopiowano { $count } elementy ze wszystkim, co pod nimi
    [many] Skopiowano { $count } elementów ze wszystkim, co pod nimi
   *[other] Skopiowano { $count } elementów ze wszystkim, co pod nimi
}
diagram-cut = { $count ->
    [one] Wycięto jeden element: trafi tam, gdzie go wkleisz
    [few] Wycięto { $count } elementy: trafią tam, gdzie je wkleisz
    [many] Wycięto { $count } elementów: trafią tam, gdzie je wkleisz
   *[other] Wycięto { $count } elementów: trafią tam, gdzie je wkleisz
}
diagram-paste-here = Wklej tutaj
diagram-nothing-copied = Nic jeszcze nie skopiowano
diagram-pasted-elsewhere = To, co skopiowano, należy do innego dokumentu i nie da się tego tu wkleić

## Fewer words, stage 2 (agent "chrome"): the words of the menus.

# The tooltips of the mark that folds an element in the diagram.
diagram-unfold-sub = Rozwiń podelementy
diagram-fold-sub = Zwiń podelementy

## The diagram as a picture (2026-10-26).

diagram-save-svg = Zapisz diagram jako SVG…
diagram-save-image = Zapisz diagram jako obraz…
diagram-save-svg-title = Zapisz diagram jako SVG
diagram-save-image-title = Zapisz diagram jako obraz
diagram-file-svg = SVG
diagram-file-png = Obraz PNG
# $name is the name of the file.
diagram-saved = Diagram zapisano jako „{ $name }”
diagram-saved-size = Diagram zapisano jako „{ $name }”, { $width } × { $height } pikseli
diagram-saved-no-fonts = Czcionek nie udało się umieścić w pliku: jest pokazywany w czcionkach tego, kto go otworzy.
diagram-save-failed = Nie udało się zapisać diagramu
diagram-too-large-for-image = Diagram jest za duży na obraz: zapisz go jako SVG.
