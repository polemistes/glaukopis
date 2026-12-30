# An element as text: its own text first, with no name over it, the elements
# under it one after another, each a heading and its text.

text-name = Navnet på elementet
text-grip = Flytt eller endre dette elementet
# Where elements dragged in the text would go, said by the line drawn there.
text-drop-under = Under «{ $name }»
text-drop-after = Etter «{ $name }»
text-drop-before = Foran «{ $name }»
text-make-paragraph-element = Gjør avsnittet til et element
text-make-selection-element = Gjør det merkede til et element
# In the menu of a paragraph: turns to the page it is printed on, in the view Pages.
text-show-on-page = Vis på siden
text-paragraph-holds = Avsnittet inneholder { $things } og ble ikke gjort til et element
text-selection-holds = Det merkede inneholder { $things } og ble ikke gjort til et element
# What stands in a paragraph or a selection that a name cannot hold, as the two messages above name it.
text-holds-citation = en kildehenvisning
text-holds-footnote = en note
text-holds-math = en formel
text-holds-number = et nummer
text-holds-crossref = en kryssreferanse
text-holds-field = et felt
text-holds-linemark = et nummer satt for hånd eller en merknad
text-holds-other = noe et navn ikke kan romme
text-join = Slå sammen med elementet over
text-open-as-map = Gå inn

## Associations, in the margin

text-associations = Assosiasjoner
text-outline = Disposisjon
text-outline-between = Mellom disposisjonen og teksten
text-go-to = Gå til «{ $name }»
text-add-label = Legg til en merkelapp …
text-change-label = Endre merkelappen …
text-remove-association = Fjern assosiasjonen
text-hint-linking = Klikk på navnet til elementet du vil knytte til · { $esc } for å avbryte

## Under the text

text-notes = { $count ->
    [one] { $count } note
   *[other] { $count } noter
}
# The keys are shown as keys, where the variables stand.
text-keys = { $alt }+{ $enter } nytt element · { $alt }+{ $shift }+{ $enter } ett under · { $at } kildehenvisning
# The same while the cursor is in a paragraph with words, and while words are selected: these are made the element.
text-keys-paragraph = { $alt }+{ $enter } gjør avsnittet til et element · { $alt }+{ $shift }+{ $enter } ett under · { $at } kildehenvisning
text-keys-selection = { $alt }+{ $enter } gjør det merkede til et element · { $alt }+{ $shift }+{ $enter } ett under · { $at } kildehenvisning

## Fewer words, stage 2 (agent "chrome")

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
