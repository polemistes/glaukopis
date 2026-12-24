# Et element som tekst: sin egen tekst først, uten navnet over, elementene
# under etter hverandre, hvert med overskrift og tekst.

text-name = Navnet på elementet
text-grip = Flytt eller endre dette elementet
text-drop-under = Under «{ $name }»
text-drop-after = Etter «{ $name }»
text-drop-before = Foran «{ $name }»
text-make-paragraph-element = Gjør avsnittet til et element
text-make-selection-element = Gjør det merkede til et element
text-show-on-page = Vis på siden
text-paragraph-holds = Avsnittet inneholder { $things } og ble ikke gjort til et element
text-selection-holds = Det merkede inneholder { $things } og ble ikke gjort til et element
text-holds-citation = en kildehenvisning
text-holds-footnote = en note
text-holds-math = en formel
text-holds-refmark = et tall i linjen
text-holds-crossref = en kryssreferanse
text-holds-field = et felt
text-holds-linemark = et tall eller ord i margen
text-holds-other = noe et navn ikke kan romme
text-join = Slå sammen med elementet over
text-open-as-map = Gå inn

## Assosiasjoner, i margen

text-associations = Assosiasjoner
text-outline = Disposisjon
text-outline-between = Mellom disposisjonen og teksten
text-go-to = Gå til «{ $name }»
text-add-label = Legg til en merkelapp …
text-change-label = Endre merkelappen …
text-remove-association = Fjern assosiasjonen
text-hint-linking = Klikk på navnet til elementet du vil knytte til · { $esc } for å avbryte

## Under teksten

text-notes = { $count ->
    [one] { $count } note
   *[other] { $count } noter
}
text-keys = { $alt }+{ $enter } nytt element · { $alt }+{ $shift }+{ $enter } ett under · { $at } kildehenvisning

## Fewer words, stage 2 (agent "chrome")

# A clone in the text: the original's name is shown in bold where the variable stands.
text-clone = Klon av { $name }
text-clone-go = Gå til originalen
text-unfold = Brett ut dette elementet
text-fold-this = Brett sammen dette elementet
text-unfold-all-under = Brett ut alle underelementer
text-fold-all-sub = Brett sammen alle underelementer
# The tooltips of the mark that folds an element in the text.
text-unfold-shift = Brett ut · med Shift: alle underelementer også
text-fold-this-shift = Brett sammen dette elementet · med Shift: brett ut alle underelementer
# The buttons of the outline.
text-outline-unfold = Brett ut underelementene
text-outline-fold-sub = Brett sammen underelementene
