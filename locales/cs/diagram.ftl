# A document as a diagram: the elements on a canvas, their branches and associations.

diagram-map = Diagram
diagram-idea = Název
diagram-new-here = Nový prvek zde
diagram-open-as-map = Vstoupit
diagram-show-all = Zobrazit celý diagram
diagram-tidy = Uspořádat celý diagram
# The keys are shown as keys, where the variables stand.
diagram-hint-empty = { $alt }+{ $enter } přidá prvek za vybraný · { $alt }+{ $shift }+{ $enter } pod něj · dvojklikem píšete
diagram-hint-linking = Klikněte na prvek, s nímž má být spojen, nebo k němu přejděte šipkami a stiskněte { $enter } · { $esc } to ukončí
diagram-link-handle = Přetažením na jiný prvek je spojíte

## The view

diagram-view = Zobrazení
diagram-zoom-out = Oddálit
diagram-zoom-in = Přiblížit
diagram-actual-size = Skutečná velikost
# How large the diagram is shown, in hundredths of its size.
diagram-zoom = { $percent } %

## Copying and pasting elements.

diagram-copied = { $count ->
    [one] Zkopírován jeden prvek se vším, co je pod ním
    [few] Zkopírovány { $count } prvky se vším, co je pod nimi
   *[other] Zkopírováno { $count } prvků se vším, co je pod nimi
}
diagram-cut = { $count ->
    [one] Jeden prvek je vyjmut: přesune se tam, kam ho vložíte
    [few] { $count } prvky jsou vyjmuty: přesunou se tam, kam je vložíte
   *[other] { $count } prvků je vyjmuto: přesunou se tam, kam je vložíte
}
diagram-paste-here = Vložit sem
diagram-nothing-copied = Zatím není nic zkopírováno
diagram-pasted-elsewhere = Zkopírovaný obsah je z jiného dokumentu a sem ho nelze vložit

## Fewer words, stage 2 (agent "chrome"): the words of the menus.

# The tooltips of the mark that folds an element in the diagram.
diagram-unfold-sub = Rozbalit podprvky
diagram-fold-sub = Sbalit podprvky

## The diagram as a picture (2026-10-26).

diagram-save-svg = Uložit diagram jako SVG…
diagram-save-image = Uložit diagram jako obrázek…
diagram-save-svg-title = Uložit diagram jako SVG
diagram-save-image-title = Uložit diagram jako obrázek
diagram-file-svg = SVG
diagram-file-png = Obrázek PNG
# $name is the name of the file.
diagram-saved = Diagram byl uložen jako „{ $name }“
diagram-saved-size = Diagram byl uložen jako „{ $name }“, { $width } × { $height } pixelů
diagram-saved-no-fonts = Písma nelze vložit do souboru: zobrazí se písmy toho, kdo ho otevře.
diagram-save-failed = Diagram nelze uložit
diagram-too-large-for-image = Diagram je na obrázek příliš velký: uložte ho jako SVG.
